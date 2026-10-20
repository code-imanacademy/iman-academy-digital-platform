// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T08:20Z | Version: 1
// Integration tests of the Trust site separation against the test database (F-037, R-097, A-064).
// AC-050: a page published in the Trust site tree is served on the Trust host with the Trust's own
// menu, and the same address on the main host does not serve it. AC-051: a user whose only role is
// Trust content editor cannot list or edit pages of the Iman Academy site tree. Synthetic accounts.
import { randomUUID } from 'node:crypto'

import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload
let service: typeof import('../../src/modules/workflow/service')
let preview: typeof import('../../src/modules/cms/preview')
let site: typeof import('../../src/modules/cms/site')
let settings: typeof import('../../src/modules/cms/site-settings')

const TRUST_HOST = `trust-${randomUUID().slice(0, 6)}.test`

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  service = await import('../../src/modules/workflow/service')
  preview = await import('../../src/modules/cms/preview')
  site = await import('../../src/modules/cms/site')
  settings = await import('../../src/modules/cms/site-settings')
})

afterAll(async () => {
  // The test database is shared by the test files: leave the Trust host unset again.
  if (payload) {
    const trust = await one('sites', 'trust')
    await payload.update({ collection: 'sites', id: trust.id, data: { domain: null } })
    await payload.destroy()
  }
})

const one = async (collection: 'roles' | 'sites', key: string) =>
  (
    await payload.find({
      collection,
      where: { key: { equals: key } },
      limit: 1,
      overrideAccess: true,
    })
  ).docs[0]!

async function staff(roleKeys: string[], siteKey: string) {
  const siteId = (await one('sites', siteKey)).id
  const roles = []
  for (const key of roleKeys) roles.push({ role: (await one('roles', key)).id, site: siteId })
  const doc = await payload.create({
    collection: 'users',
    data: {
      email: `trust-${randomUUID()}@example.test`,
      name: 'Synthetic Staff',
      signInMethod: 'google',
      status: 'active',
      roles,
    },
    overrideAccess: true,
  })
  const user = await payload.findByID({
    collection: 'users',
    id: doc.id,
    depth: 1,
    overrideAccess: true,
  })
  return { ...user, collection: 'users' as const }
}

type Staff = Awaited<ReturnType<typeof staff>>

let trustEditor: Staff
let trustReviewer: Staff
let trustPublisher: Staff
let mainAuthor: Staff
let main: number
let trust: number

beforeAll(async () => {
  trustEditor = await staff(['trust-content-editor'], 'trust')
  trustReviewer = await staff(['content-reviewer'], 'trust')
  trustPublisher = await staff(['publisher'], 'trust')
  mainAuthor = await staff(['content-contributor'], 'main')
  main = (await one('sites', 'main')).id as number
  trust = (await one('sites', 'trust')).id as number
  await payload.update({ collection: 'sites', id: trust, data: { domain: TRUST_HOST } })
})

async function publishedTrustPage(slug: string) {
  const page = await payload.create({
    collection: 'pages',
    data: { title: 'Synthetic Trust page', slug, site: trust, hero: { heading: 'Trust' } } as never,
    draft: true,
    overrideAccess: false,
    user: trustEditor,
  })
  for (const [u, t] of [
    [trustEditor, 'submit'],
    [trustReviewer, 'approve'],
    [trustPublisher, 'publish'],
  ] as const)
    await service.applyTransition(await createLocalReq({ user: u as never }, payload), {
      collection: 'pages',
      id: page.id,
      transition: t,
    })
  return page
}

describe('the Trust host serves the Trust site tree (AC-050)', () => {
  it('the host picks the site; any other host gets the main site', async () => {
    expect((await site.siteForHost(payload, TRUST_HOST))?.key).toBe('trust')
    expect((await site.siteForHost(payload, `${TRUST_HOST.toUpperCase()}:3100`))?.key).toBe('trust')
    expect((await site.siteForHost(payload, 'localhost:3100'))?.key).toBe('main')
    expect((await site.siteForHost(payload, null))?.key).toBe('main')
  })

  it('a published Trust page is found on the Trust site and not at the same address on the main site', async () => {
    const slug = `trust-${randomUUID().slice(0, 8)}`
    const page = await publishedTrustPage(slug)
    expect((await preview.findPage(payload, trust, slug, null))?.id).toBe(page.id)
    expect(await preview.findPage(payload, main, slug, null)).toBeNull()
  })

  it('the Trust site has its own published menu, not the Academy one', async () => {
    const own = await settings.publishedSettings(payload, trust)
    const academy = await settings.publishedSettings(payload, main)
    expect(own?.seo?.titleSuffix).toBe('Iman Academy Trust')
    expect(own?.sections.map((s) => s.label)).toEqual(['The Trust'])
    expect(academy?.sections.map((s) => s.label)).not.toEqual(own?.sections.map((s) => s.label))
  })
})

describe('a Trust-only editor is refused the Academy site tree (AC-051)', () => {
  // Published Academy pages are public, so the Trust editor reads them as any visitor does; what is
  // refused is everything a visitor cannot see: drafts, unpublished pages and their history.
  it('lists no main-site page a visitor could not see, so no draft', async () => {
    const draft = await payload.create({
      collection: 'pages',
      data: {
        title: 'Synthetic Academy draft',
        slug: `main-${randomUUID().slice(0, 8)}`,
        site: main,
        hero: { heading: 'A' },
      } as never,
      draft: true,
      overrideAccess: false,
      user: mainAuthor,
    })
    const listed = await payload.find({
      collection: 'pages',
      where: { site: { equals: main } },
      draft: true,
      pagination: false,
      overrideAccess: false,
      user: trustEditor,
    })
    const publicList = await payload.find({
      collection: 'pages',
      where: { site: { equals: main } },
      pagination: false,
      overrideAccess: false,
    })
    expect(listed.docs.map((d) => d.id)).not.toContain(draft.id)
    expect(listed.docs.every((d) => d._status === 'published')).toBe(true)
    // Nothing beyond what the public reads (an Academy page with a newer draft is left out of the
    // drafts view altogether, so the list can be shorter, never longer).
    const visible = new Set(publicList.docs.map((d) => d.id))
    expect(listed.docs.every((d) => visible.has(d.id))).toBe(true)
  })

  it('cannot edit a main-site page', async () => {
    const page = await payload.create({
      collection: 'pages',
      data: {
        title: 'Synthetic Academy page',
        slug: `main-${randomUUID().slice(0, 8)}`,
        site: main,
        hero: { heading: 'A' },
      } as never,
      draft: true,
      overrideAccess: false,
      user: mainAuthor,
    })
    await expect(
      payload.update({
        collection: 'pages',
        id: page.id,
        data: { title: 'Changed by the Trust' },
        draft: true,
        overrideAccess: false,
        user: trustEditor,
      }),
    ).rejects.toThrow()
    const after = await payload.findByID({
      collection: 'pages',
      id: page.id,
      draft: true,
      overrideAccess: true,
    })
    expect(after.title).toBe('Synthetic Academy page')
  })

  it('cannot move a Trust page into the main site', async () => {
    const page = await publishedTrustPage(`trust-${randomUUID().slice(0, 8)}`)
    await expect(
      payload.update({
        collection: 'pages',
        id: page.id,
        data: { site: main },
        draft: true,
        overrideAccess: false,
        user: trustEditor,
      }),
    ).rejects.toThrow()
  })
})
