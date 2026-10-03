// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-03T12:25Z | Version: 1
// Integration tests of the sitemap against the test database (F-030: R-090, AC-041; R-046; D-023).
// It lists every published page and story of the site and every category and tag with a published
// story; never a draft, never another site's content, never an empty category. Synthetic accounts
// (R-041).
import { randomUUID } from 'node:crypto'

import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload
let service: typeof import('../../src/modules/workflow/service')
let sitemap: typeof import('../../src/modules/cms/sitemap')

const ORIGIN = 'https://iman.academy'

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  service = await import('../../src/modules/workflow/service')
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
      email: `sitemap-${randomUUID()}@example.test`,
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
let trustReviewer: Staff
let trustPublisher: Staff
let main: number
let trust: number

beforeAll(async () => {
  author = await staff(['content-contributor'], 'main')
  reviewer = await staff(['content-reviewer'], 'main')
  publisher = await staff(['publisher'], 'main')
  trustEditor = await staff(['trust-content-editor'], 'trust')
  trustReviewer = await staff(['content-reviewer'], 'trust')
  trustPublisher = await staff(['publisher'], 'trust')
  main = (await one('sites', 'main')).id as number
  trust = (await one('sites', 'trust')).id as number
})

async function step(user: Staff, collection: 'pages' | 'stories', id: number, transition: string) {
  const req = await createLocalReq({ user: user as never }, payload)
  return service.applyTransition(req, { collection, id, transition })
}

async function publish(collection: 'pages' | 'stories', id: number, onTrust = false) {
  await step(onTrust ? trustEditor : author, collection, id, 'submit')
  await step(onTrust ? trustReviewer : reviewer, collection, id, 'approve')
  await step(onTrust ? trustPublisher : publisher, collection, id, 'publish')
}

async function newPage(onTrust = false) {
  const slug = `p-${short()}`
  return payload.create({
    collection: 'pages',
    data: {
      title: `Page ${slug}`,
      slug,
      site: onTrust ? trust : main,
      hero: { heading: 'A page' },
    },
    draft: true,
    overrideAccess: false,
    user: onTrust ? trustEditor : author,
  })
}

async function term(collection: 'story-categories' | 'story-tags') {
  const slug = `t-${short()}`
  return payload.create({
    collection,
    data: { name: `Term ${slug}`, slug, site: main },
    overrideAccess: false,
    user: publisher,
  })
}

async function newStory(data: Record<string, unknown> = {}) {
  return payload.create({
    collection: 'stories',
    data: {
      title: 'Sports day',
      slug: `s-${short()}`,
      site: main,
      summary: 'The whole school on the field.',
      date: '2026-03-01T00:00:00.000Z',
      layout: [{ blockType: 'quote', quote: 'We ran together.' }],
      ...data,
    },
    draft: true,
    overrideAccess: false,
    user: author,
  })
}

const urls = async (site: number) =>
  new Set((await sitemap.sitemapEntries(payload, site, ORIGIN)).map((e) => e.url))

describe('the sitemap lists published content only (AC-041, R-046)', () => {
  it('a published page is listed, with its last change; a draft is not', async () => {
    const published = await newPage()
    await publish('pages', published.id)
    const draft = await newPage()
    const entries = await sitemap.sitemapEntries(payload, main, ORIGIN)
    const entry = entries.find((e) => e.url === `${ORIGIN}/${published.slug}`)
    expect(entry?.lastModified).toBeTruthy()
    expect(entries.some((e) => e.url === `${ORIGIN}/${draft.slug}`)).toBe(false)
  })

  it('a published story is listed under the story address; a draft is not', async () => {
    const published = await newStory()
    await publish('stories', published.id)
    const draft = await newStory()
    const listed = await urls(main)
    expect(listed.has(`${ORIGIN}/en/news-and-stories/stories/${published.slug}`)).toBe(true)
    expect(listed.has(`${ORIGIN}/en/news-and-stories/stories/${draft.slug}`)).toBe(false)
  })

  it('a category or tag is listed only while it has a published story', async () => {
    const category = await term('story-categories')
    const tag = await term('story-tags')
    const empty = await term('story-categories')
    const onlyDraft = await term('story-tags')
    const story = await newStory({ category: category.id, tags: [tag.id] })
    await publish('stories', story.id)
    await newStory({ tags: [onlyDraft.id] })
    const listed = await urls(main)
    expect(listed.has(`${ORIGIN}/en/news-and-stories/category/${category.slug}`)).toBe(true)
    expect(listed.has(`${ORIGIN}/en/news-and-stories/tag/${tag.slug}`)).toBe(true)
    expect(listed.has(`${ORIGIN}/en/news-and-stories/category/${empty.slug}`)).toBe(false)
    expect(listed.has(`${ORIGIN}/en/news-and-stories/tag/${onlyDraft.slug}`)).toBe(false)
  })

  it('another site’s published page is never in this site’s sitemap (D-023)', async () => {
    const trustPage = await newPage(true)
    await publish('pages', trustPage.id, true)
    expect([...(await urls(main))].some((u) => u.endsWith(`/${trustPage.slug}`))).toBe(false)
    expect((await urls(trust)).has(`${ORIGIN}/${trustPage.slug}`)).toBe(true)
  })

  it('an archived page leaves the sitemap', async () => {
    const page = await newPage()
    await publish('pages', page.id)
    expect((await urls(main)).has(`${ORIGIN}/${page.slug}`)).toBe(true)
    await step(publisher, 'pages', page.id, 'archive')
    expect((await urls(main)).has(`${ORIGIN}/${page.slug}`)).toBe(false)
  })
})
