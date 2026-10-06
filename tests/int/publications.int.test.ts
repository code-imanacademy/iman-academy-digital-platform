// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T18:20Z | Version: 1
// Integration tests of the publications catalogue against the test database (F-017: R-077, AC-021;
// A-056). A publication follows the editorial workflow (R-046); the public reads published ones
// only, in the list, at their address and in the sitemap; an ISBN is checked and stored without
// hyphens, also on draft saves; the cover is an image of the same site; a page cannot take a
// publication address. Synthetic accounts (R-041).
import { randomUUID } from 'node:crypto'

import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload
let service: typeof import('../../src/modules/workflow/service')
let publications: typeof import('../../src/modules/cms/publications')
let sitemap: typeof import('../../src/modules/cms/sitemap')

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  service = await import('../../src/modules/workflow/service')
  publications = await import('../../src/modules/cms/publications')
  sitemap = await import('../../src/modules/cms/sitemap')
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
      email: `publications-${randomUUID()}@example.test`,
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

// A 1 by 1 transparent PNG.
const PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='

let author: Staff
let reviewer: Staff
let publisher: Staff
let main: number

beforeAll(async () => {
  author = await staff(['content-contributor'], 'main')
  reviewer = await staff(['content-reviewer'], 'main')
  publisher = await staff(['publisher'], 'main')
  main = (await one('sites', 'main')).id as number
})

async function newPublication(data: Record<string, unknown> = {}) {
  return payload.create({
    collection: 'publications',
    data: {
      title: `Synthetic book ${short()}`,
      slug: `p-${short()}`,
      site: main,
      authors: 'Synthetic Author',
      ...data,
    } as never,
    draft: true,
    overrideAccess: false,
    user: author,
  })
}

async function publish(id: number) {
  for (const [user, transition] of [
    [author, 'submit'],
    [reviewer, 'approve'],
    [publisher, 'publish'],
  ] as const) {
    const req = await createLocalReq({ user: user as never }, payload)
    await service.applyTransition(req, { collection: 'publications', id, transition })
  }
}

describe('publications (F-017, AC-021)', () => {
  it('a published publication is listed, at its address and in the sitemap; a draft is not', async () => {
    const book = await newPublication({ isbn: '978-0-306-40615-7', edition: 'First edition' })
    const draft = await newPublication()
    await publish(book.id)
    const listed = (await publications.listPublications(payload, main)).map((p) => p.id)
    expect(listed).toContain(book.id)
    expect(listed).not.toContain(draft.id)
    const found = await publications.findPublication(payload, main, book.slug)
    expect(found).toMatchObject({ isbn: '9780306406157', edition: 'First edition' })
    expect(await publications.findPublication(payload, main, draft.slug)).toBeNull()
    const entries = JSON.stringify(
      await sitemap.sitemapEntries(payload, main, 'https://example.test'),
    )
    expect(entries).toContain(`/en/news-and-stories/publications/${book.slug}`)
    expect(entries).not.toContain(draft.slug)
  })

  it('checks the ISBN on every save, drafts included, and stores it without hyphens', async () => {
    await expect(newPublication({ isbn: '978-0-306-40615-8' })).rejects.toThrow(/not a valid ISBN/)
    const none = await newPublication({ isbn: '   ' })
    expect(none.isbn ?? null).toBeNull()
  })

  it('publishing outside the workflow is refused, and nothing is deleted', async () => {
    const book = await newPublication()
    await expect(
      payload.update({
        collection: 'publications',
        id: book.id,
        data: { _status: 'published' },
        overrideAccess: false,
        user: author,
      }),
    ).rejects.toThrow(/workflow panel/)
    await expect(
      payload.delete({
        collection: 'publications',
        id: book.id,
        overrideAccess: false,
        user: publisher,
      }),
    ).rejects.toThrow()
  })

  it('refuses a cover of another site (D-023)', async () => {
    const trust = (await one('sites', 'trust')).id
    const image = await payload.create({
      collection: 'media',
      data: { alt: 'Synthetic cover', site: trust } as never,
      file: {
        data: Buffer.from(PNG, 'base64'),
        mimetype: 'image/png',
        name: `c-${short()}.png`,
        size: 68,
      },
      overrideAccess: false,
      user: await staff(['trust-content-editor'], 'trust'),
    })
    await expect(newPublication({ cover: image.id })).rejects.toThrow(/images of this site only/)
  })

  it("a page's publication list gets the publications", async () => {
    const [block] = await publications.withPublicationLists(payload, main, [
      { blockType: 'publicationList' },
    ])
    expect(Array.isArray((block as { publications?: unknown[] }).publications)).toBe(true)
  })

  it('a page cannot take a publication address', async () => {
    await expect(
      payload.create({
        collection: 'pages',
        data: {
          title: 'Clash',
          slug: `en/news-and-stories/publications/${short()}`,
          site: main,
          hero: { heading: 'Clash' },
        },
        draft: true,
        overrideAccess: false,
        user: author,
      }),
    ).rejects.toThrow(/publication or document pages/)
  })
})
