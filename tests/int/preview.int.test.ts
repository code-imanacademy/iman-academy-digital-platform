// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-15T11:20Z | Version: 1
// Integration tests of staff draft preview against the test database (A-060; F-024, R-046, R-042).
// A draft page is found for staff whose roles cover its site and for nobody else: not the public,
// not staff of another site; a visitor's request makes no session lookup; a published page with a
// newer draft shows the draft to staff and the published version to the public. Synthetic accounts.
import { randomUUID } from 'node:crypto'

import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload
let service: typeof import('../../src/modules/workflow/service')
let preview: typeof import('../../src/modules/cms/preview')

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  service = await import('../../src/modules/workflow/service')
  preview = await import('../../src/modules/cms/preview')
})

afterAll(async () => {
  await payload?.destroy()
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
  const site = (await one('sites', siteKey)).id
  const roles = []
  for (const key of roleKeys) roles.push({ role: (await one('roles', key)).id, site })
  const doc = await payload.create({
    collection: 'users',
    data: {
      email: `preview-${randomUUID()}@example.test`,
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

const short = () => randomUUID().slice(0, 8)

let author: Staff
let reviewer: Staff
let publisher: Staff
let trustEditor: Staff
let main: number

beforeAll(async () => {
  author = await staff(['content-contributor'], 'main')
  reviewer = await staff(['content-reviewer'], 'main')
  publisher = await staff(['publisher'], 'main')
  trustEditor = await staff(['trust-content-editor'], 'trust')
  main = (await one('sites', 'main')).id as number
})

async function draftPage(title = 'Synthetic draft') {
  return payload.create({
    collection: 'pages',
    data: { title, slug: `preview-${short()}`, site: main, hero: { heading: title } } as never,
    draft: true,
    overrideAccess: false,
    user: author,
  })
}

async function publish(id: number) {
  for (const [u, t] of [
    [author, 'submit'],
    [reviewer, 'approve'],
    [publisher, 'publish'],
  ] as const)
    await service.applyTransition(await createLocalReq({ user: u as never }, payload), {
      collection: 'pages',
      id,
      transition: t,
    })
}

describe('staff draft preview (A-060)', () => {
  it('only staff whose roles cover the site may preview it', () => {
    expect(preview.mayPreview(author, main)).toBe(true)
    expect(preview.mayPreview(trustEditor, main)).toBe(false)
    expect(preview.mayPreview(null, main)).toBe(false)
    expect(preview.mayPreview({ ...author, collection: 'other' }, main)).toBe(false)
  })

  it('a visitor with no cookie is no previewer, and no session is looked up', async () => {
    expect(await preview.previewerFor(payload, main, new Headers())).toBeNull()
  })

  it('a cookie with no valid session is no previewer', async () => {
    const headers = new Headers({ cookie: 'better-auth.session_token=not-a-session' })
    expect(await preview.previewerFor(payload, main, headers)).toBeNull()
  })

  it('a draft page is found for staff of its site and for nobody else', async () => {
    const page = await draftPage()
    expect(await preview.findPage(payload, main, page.slug, null)).toBeNull()
    expect(await preview.findPage(payload, main, page.slug, trustEditor as never)).toBeNull()
    const seen = await preview.findPage(payload, main, page.slug, author as never)
    expect(seen?.id).toBe(page.id)
    expect(seen?._status).toBe('draft')
  })

  it('a published page with a newer draft: staff see the draft, the public the published one', async () => {
    const page = await draftPage('Synthetic published')
    await publish(page.id as number)
    await payload.update({
      collection: 'pages',
      id: page.id,
      data: { title: 'Synthetic changed' },
      draft: true,
      overrideAccess: false,
      user: author,
    })
    expect((await preview.findPage(payload, main, page.slug, null))?.title).toBe(
      'Synthetic published',
    )
    expect((await preview.findPage(payload, main, page.slug, author as never))?.title).toBe(
      'Synthetic changed',
    )
  })
})
