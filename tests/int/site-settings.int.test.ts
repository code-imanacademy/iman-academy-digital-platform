// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-27T13:30Z | Version: 1
// Integration tests of the site settings against the test database (F-009: R-069, the service half
// of AC-012; D-057; R-087). The public sees only published settings; holders of
// cms.navigation.manage for the site edit and publish them without a deployment; nobody else can;
// every published change is audited. Synthetic accounts (R-041).
import { randomUUID } from 'node:crypto'

import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload
let settings: typeof import('../../src/modules/cms/site-settings')

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  settings = await import('../../src/modules/cms/site-settings')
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

async function staff(roleKey: string, siteKey?: string) {
  const site = siteKey ? (await one('sites', siteKey)).id : null
  const doc = await payload.create({
    collection: 'users',
    data: {
      email: `settings-${randomUUID()}@example.test`,
      name: 'Synthetic Staff',
      signInMethod: 'google',
      status: 'active',
      roles: [{ role: (await one('roles', roleKey)).id, site }],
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

const mainSettings = async () =>
  (
    await payload.find({
      collection: 'site-settings',
      where: { site: { equals: (await one('sites', 'main')).id } },
      limit: 1,
      draft: true,
      overrideAccess: true,
    })
  ).docs[0]!

describe('defaults (D-057)', () => {
  it('the main site starts with the four-section menu, published', async () => {
    const main = await one('sites', 'main')
    const live = await settings.publishedSettings(payload, main.id)
    expect(live?.sections.map((s) => s.label)).toEqual([
      'Explore',
      'Student Life',
      'News & Stories',
      'Support Us',
    ])
    expect(live?.callToAction.label).toBe('Admissions')
  })
})

describe('editing and publishing (R-069, AC-012 service half)', () => {
  it('a publisher adds a menu item as a draft: the public sees it only once it is published', async () => {
    const publisher = await staff('publisher')
    const main = await one('sites', 'main')
    const current = await mainSettings()
    const label = `Open Day ${randomUUID().slice(0, 6)}`
    const sections = current.sections.map((s, i) =>
      i === 0 ? { ...s, links: [...s.links, { label, href: '/en/open-day', style: 'link' }] } : s,
    )
    await payload.update({
      collection: 'site-settings',
      id: current.id,
      data: { sections } as never,
      draft: true,
      overrideAccess: false,
      user: publisher,
    })
    const labels = async () =>
      (await settings.publishedSettings(payload, main.id))!.sections[0]!.links.map((l) => l.label)
    expect(await labels()).not.toContain(label)

    await payload.update({
      collection: 'site-settings',
      id: current.id,
      data: { sections, _status: 'published' } as never,
      overrideAccess: false,
      user: publisher,
    })
    expect(await labels()).toContain(label)

    const audit = await payload.find({
      collection: 'audit-events',
      where: { action: { equals: 'site-settings.publish' } },
      sort: '-occurredAt',
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    expect(audit.docs[0]).toMatchObject({ actor: publisher.id, subjectId: String(current.id) })
    expect(JSON.stringify(audit.docs[0]!.after)).toContain(label)
  })

  it('a content contributor cannot change the settings', async () => {
    const contributor = await staff('content-contributor')
    const current = await mainSettings()
    await expect(
      payload.update({
        collection: 'site-settings',
        id: current.id,
        data: { callToAction: { label: 'Apply', href: '/apply' } },
        overrideAccess: false,
        user: contributor,
      }),
    ).rejects.toThrow()
  })

  it("a navigation manager for the Trust site cannot change the main site's settings", async () => {
    const trustPublisher = await staff('publisher', 'trust')
    const current = await mainSettings()
    await expect(
      payload.update({
        collection: 'site-settings',
        id: current.id,
        data: { callToAction: { label: 'Apply', href: '/apply' } },
        overrideAccess: false,
        user: trustPublisher,
      }),
    ).rejects.toThrow()
  })

  it("a navigation manager for the Trust site cannot read the main site's drafts or history", async () => {
    const trustPublisher = await staff('publisher', 'trust')
    const versions = await payload.findVersions({
      collection: 'site-settings',
      overrideAccess: false,
      user: trustPublisher,
    })
    const main = await one('sites', 'main')
    const mainRecord = await mainSettings()
    expect(versions.docs.filter((v) => String(v.parent) === String(mainRecord.id))).toHaveLength(0)
    expect(main.id).toBeDefined()
  })

  it('a link that is not a site path or https is refused', async () => {
    const publisher = await staff('publisher')
    const current = await mainSettings()
    await expect(
      payload.update({
        collection: 'site-settings',
        id: current.id,
        data: { callToAction: { label: 'Apply', href: 'javascript:alert(1)' } },
        overrideAccess: false,
        user: publisher,
      }),
    ).rejects.toThrow()
  })

  it('the settings cannot be deleted, and a site has only one record', async () => {
    const current = await mainSettings()
    await expect(
      payload.delete({ collection: 'site-settings', id: current.id, overrideAccess: false }),
    ).rejects.toThrow()
    await expect(
      payload.create({
        collection: 'site-settings',
        data: {
          ...settings.DEFAULT_MAIN_SETTINGS,
          site: (await one('sites', 'main')).id,
        } as never,
        overrideAccess: true,
      }),
    ).rejects.toThrow()
  })
})
