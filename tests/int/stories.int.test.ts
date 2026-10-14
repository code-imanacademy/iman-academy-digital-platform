// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-28T05:50Z | Version: 1
// Integration tests of news and stories against the test database (F-012: R-072; D-082; R-046;
// D-023; F-025). Stories follow the editorial workflow and only it publishes; the public reads
// published stories only, newest first, by category and tag; categories and tags are managed by
// publishers of their site and audited; a story's category, tags and related stories are of its
// own site; a page's story list shows the newest published stories. Synthetic accounts (R-041).
import { randomUUID } from 'node:crypto'

import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload
let service: typeof import('../../src/modules/workflow/service')
let schedule: typeof import('../../src/modules/workflow/schedule')
let stories: typeof import('../../src/modules/cms/stories')

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  service = await import('../../src/modules/workflow/service')
  schedule = await import('../../src/modules/workflow/schedule')
  stories = await import('../../src/modules/cms/stories')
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

async function staff(roleKeys: string[], siteKey?: string) {
  const site = siteKey ? (await one('sites', siteKey)).id : null
  const roles = []
  for (const key of roleKeys) roles.push({ role: (await one('roles', key)).id, site })
  const doc = await payload.create({
    collection: 'users',
    data: {
      email: `stories-${randomUUID()}@example.test`,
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
let trustPublisher: Staff
let main: number
let trust: number

beforeAll(async () => {
  author = await staff(['content-contributor'], 'main')
  reviewer = await staff(['content-reviewer'], 'main')
  publisher = await staff(['publisher'], 'main')
  trustPublisher = await staff(['publisher'], 'trust')
  main = (await one('sites', 'main')).id as number
  trust = (await one('sites', 'trust')).id as number
})

async function term(
  collection: 'story-categories' | 'story-tags',
  user: Staff = publisher,
  site = main,
) {
  const slug = `t-${short()}`
  return payload.create({
    collection,
    data: { name: `Term ${slug}`, slug, site },
    overrideAccess: false,
    user,
  })
}

async function newStory(data: Record<string, unknown> = {}, user: Staff = author) {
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
    user,
  })
}

async function step(user: Staff, id: number, transition: string) {
  const req = await createLocalReq({ user: user as never }, payload)
  return service.applyTransition(req, { collection: 'stories', id, transition })
}

async function publish(id: number) {
  await step(author, id, 'submit')
  await step(reviewer, id, 'approve')
  await step(publisher, id, 'publish')
}

describe('stories follow the editorial workflow (R-046, D-082)', () => {
  it('a new story is a draft the public cannot read', async () => {
    const story = await newStory()
    expect(story.workflowState).toBe('draft')
    expect(await stories.findStory(payload, main, story.slug)).toBeNull()
  })

  it('publishing outside the workflow is refused, even by someone who may edit it', async () => {
    const story = await newStory()
    await expect(
      payload.update({
        collection: 'stories',
        id: story.id,
        data: { _status: 'published' },
        overrideAccess: false,
        user: author,
      }),
    ).rejects.toThrow(/workflow panel/)
  })

  it('submit, approve and publish make it public, with its history', async () => {
    const story = await newStory()
    await publish(story.id)
    const found = await stories.findStory(payload, main, story.slug)
    expect(found?.story.title).toBe('Sports day')
    const req = await createLocalReq({ user: author as never }, payload)
    const status = await service.workflowStatus(req, 'stories', story.id)
    expect(status.history.map((h) => h.transition)).toEqual(['submit', 'approve', 'publish'])
  })

  it('a contributor of another site cannot create a story on this one', async () => {
    const trustEditor = await staff(['trust-content-editor'], 'trust')
    await expect(newStory({}, trustEditor)).rejects.toThrow()
  })

  it('one address per site', async () => {
    const story = await newStory()
    await expect(newStory({ slug: story.slug })).rejects.toThrow(/Another story/)
  })

  it('an approved story can be scheduled to publish (F-025)', async () => {
    const story = await newStory()
    await step(author, story.id, 'submit')
    await step(reviewer, story.id, 'approve')
    const req = await createLocalReq({ user: publisher as never }, payload)
    const runAt = new Date(Date.now() + 60 * 60 * 1000).toISOString()
    const set = await schedule.scheduleStep(req, {
      collection: 'stories',
      id: story.id,
      direction: 'publish',
      runAt,
    })
    expect(set.runAt).toBe(runAt)
    const listed = await schedule.schedulesOf(req, 'stories', story.id)
    expect(listed.schedules.map((s: { direction: string }) => s.direction)).toEqual(['publish'])
  })

  it('stories cannot be deleted', async () => {
    const story = await newStory()
    await expect(
      payload.delete({
        collection: 'stories',
        id: story.id,
        overrideAccess: false,
        user: publisher,
      }),
    ).rejects.toThrow()
  })
})

describe('the story routes own their addresses (D-082, review finding)', () => {
  it('a page cannot take an address the story routes serve', async () => {
    for (const slug of [
      'en/news-and-stories/stories',
      'en/news-and-stories/category',
      'en/news-and-stories/tag/igcse',
    ]) {
      await expect(
        payload.create({
          collection: 'pages',
          data: { title: 'Clash', slug, site: main, hero: { heading: 'Clash' } },
          draft: true,
          overrideAccess: false,
          user: author,
        }),
      ).rejects.toThrow(/belongs to the story, event, publication or document pages/)
    }
  })

  it('the index and story collections stay ordinary page addresses', async () => {
    const slug = `en/news-and-stories/categories-${short()}`
    const page = await payload.create({
      collection: 'pages',
      data: { title: 'Collection', slug, site: main, hero: { heading: 'Collection' } },
      draft: true,
      overrideAccess: false,
      user: author,
    })
    expect(page.slug).toBe(slug)
  })
})

describe('categories and tags (R-072, D-082)', () => {
  it('a publisher of the site creates them, and the change is audited', async () => {
    const category = await term('story-categories')
    const audit = await payload.find({
      collection: 'audit-events',
      where: {
        and: [
          { action: { equals: 'story-categories.create' } },
          { subjectId: { equals: String(category.id) } },
        ],
      },
      overrideAccess: true,
    })
    expect(audit.docs).toHaveLength(1)
  })

  it('a contributor cannot create one', async () => {
    await expect(term('story-tags', author)).rejects.toThrow()
  })

  it('a publisher of another site cannot create one here', async () => {
    await expect(term('story-categories', trustPublisher, main)).rejects.toThrow(
      /roles do not cover/,
    )
  })

  it('they cannot be deleted', async () => {
    const tag = await term('story-tags')
    await expect(
      payload.delete({
        collection: 'story-tags',
        id: tag.id,
        overrideAccess: false,
        user: publisher,
      }),
    ).rejects.toThrow()
  })

  it("a story's category, tags and related stories must be of its site", async () => {
    const trustCategory = await term('story-categories', trustPublisher, trust)
    await expect(newStory({ category: trustCategory.id })).rejects.toThrow(/same site/)
    const trustTag = await term('story-tags', trustPublisher, trust)
    await expect(newStory({ tags: [trustTag.id] })).rejects.toThrow(/same site/)
  })

  it('a story cannot be related to itself', async () => {
    const story = await newStory()
    await expect(
      payload.update({
        collection: 'stories',
        id: story.id,
        data: { related: [story.id] },
        draft: true,
        overrideAccess: false,
        user: author,
      }),
    ).rejects.toThrow(/itself/)
  })
})

describe('the public listings (R-072, SCR-009, SCR-010, SCR-011)', () => {
  it('list only published stories of the category or tag, newest first', async () => {
    const category = await term('story-categories')
    const tag = await term('story-tags')
    const older = await newStory({
      category: category.id,
      tags: [tag.id],
      date: '2025-01-10T00:00:00.000Z',
    })
    const newer = await newStory({
      category: category.id,
      tags: [tag.id],
      date: '2026-02-10T00:00:00.000Z',
    })
    const draft = await newStory({ category: category.id, tags: [tag.id] })
    await publish(older.id)
    await publish(newer.id)

    const byCategory = await stories.listStories(payload, { site: main, category: category.id })
    expect(byCategory.stories.map((s) => s.id)).toEqual([newer.id, older.id])
    expect(byCategory.stories[0]!.category?.slug).toBe(category.slug)
    const byTag = await stories.listStories(payload, { site: main, tag: tag.id })
    expect(byTag.stories.map((s) => s.id)).toEqual([newer.id, older.id])
    expect(byTag.stories.map((s) => s.id)).not.toContain(draft.id)
  })

  it('an edited published story stays public as published until the edit is published', async () => {
    const story = await newStory({ title: 'First title' })
    await publish(story.id)
    await payload.update({
      collection: 'stories',
      id: story.id,
      data: { title: 'Changed title' },
      draft: true,
      overrideAccess: false,
      user: author,
    })
    const found = await stories.findStory(payload, main, story.slug)
    expect(found?.story.title).toBe('First title')
  })

  it('an article shows only published related stories and its tags', async () => {
    const tag = await term('story-tags')
    const related = await newStory()
    const hidden = await newStory()
    await publish(related.id)
    const story = await newStory({ related: [related.id, hidden.id], tags: [tag.id] })
    await publish(story.id)
    const found = await stories.findStory(payload, main, story.slug)
    expect(found?.related.map((r) => r.id)).toEqual([related.id])
    expect(found?.tags.map((t) => t.slug)).toEqual([tag.slug])
  })

  it("a page's story list gets the newest published stories of its category, within 3 to 12", async () => {
    const category = await term('story-categories')
    const ids: number[] = []
    for (let i = 0; i < 4; i++) {
      const s = await newStory({ category: category.id, date: `2026-01-0${i + 1}T00:00:00.000Z` })
      await publish(s.id)
      ids.push(s.id)
    }
    const [list] = await stories.withStoryLists(payload, main, [
      { blockType: 'storyList', category: category.id, count: 1 },
    ])
    // A count below 3 is read as 3.
    expect(list!.stories!.map((s) => s.id)).toEqual([ids[3], ids[2], ids[1]])
  })
})
