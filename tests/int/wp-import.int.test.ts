// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T10:50Z | Version: 1
// Integration tests of the WordPress loader against the test database (F-032 slice B: R-092,
// D-050, D-070, D-073, D-084, D-085). A made-up package, never the real export (R-041): pages keep
// their inventory address, a merged page is not imported, a post and an old event become stories
// with their category and tags, everything lands as a draft the public cannot see, links to the
// old site point at the new addresses, a second run adds nothing, a published item is never
// changed, and an address a person's page already uses is not taken over.
// Tests src/modules/migration/wordpress/load.ts and src/modules/migration/wordpress/load-plan.ts.
import { randomInt, randomUUID } from 'node:crypto'

import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { Page, Story } from '../../src/payload-types'
import { formatCsv } from '../../src/modules/migration/csv'
import { buildLoadPlan } from '../../src/modules/migration/wordpress/load-plan'
import { runLoad } from '../../src/modules/migration/wordpress/load'
import { buildPackage } from '../../src/modules/migration/wordpress/package'
import { WORKFLOW_CONTEXT } from '../../src/modules/workflow/service'

let payload: Payload
let siteId: number

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  siteId = (
    await payload.find({
      collection: 'sites',
      where: { key: { equals: 'main' } },
      limit: 1,
      overrideAccess: true,
    })
  ).docs[0]!.id
})

afterAll(async () => {
  await payload?.destroy()
})

/** A synthetic package and inventory, with ids and addresses unique to this run. */
function fixture() {
  const n = randomInt(100_000, 900_000)
  const tag = randomUUID().slice(0, 6)
  const id = { page: n, merged: n + 1, post: n + 2, event: n + 3 }
  const tt = { cat: n, tag: n + 1, empty: n + 2, unused: n + 3 }
  const post = (
    ID: number,
    post_type: string,
    post_name: string,
    post_content: string,
    extra = {},
  ) => ({
    ID,
    post_type,
    post_status: 'publish',
    post_content,
    post_parent: 0,
    post_mime_type: '',
    post_title: `Synthetic ${post_type} ${ID}`,
    post_name,
    post_excerpt: '',
    post_date_gmt: '2021-05-04 10:00:00',
    ...extra,
  })
  const raw = {
    wp_posts: [
      post(
        id.page,
        'page',
        `about-${tag}`,
        `<h2>About</h2><p>See <a href="https://iman.academy/old-news-${tag}/">the news</a>.</p>`,
      ),
      post(id.merged, 'page', `about-${tag}-2`, '<p>Duplicate.</p>'),
      post(
        id.post,
        'post',
        `sports-day-${tag}`,
        '<p>A synthetic story about a sports day, long enough to summarise.</p>',
      ),
      post(id.event, 'tribe_events', `graduation-${tag}`, '<p>A synthetic old event.</p>'),
    ],
    wp_postmeta: [
      {
        meta_id: 1,
        post_id: id.event,
        meta_key: '_EventStartDateUTC',
        meta_value: '2020-02-01 09:00:00',
      },
    ],
    wp_terms: [
      { term_id: tt.cat, name: 'Synthetic news', slug: `news-${tag}` },
      { term_id: tt.tag, name: 'Synthetic sports', slug: `sports-${tag}` },
      { term_id: tt.empty, name: 'Avada', slug: 'avada' },
      { term_id: tt.unused, name: 'Synthetic unused', slug: `unused-${tag}` },
    ],
    wp_term_taxonomy: [
      { term_taxonomy_id: tt.cat, term_id: tt.cat, taxonomy: 'category', description: '' },
      { term_taxonomy_id: tt.tag, term_id: tt.tag, taxonomy: 'post_tag', description: '' },
      { term_taxonomy_id: tt.empty, term_id: tt.empty, taxonomy: 'post_tag', description: '' },
      { term_taxonomy_id: tt.unused, term_id: tt.unused, taxonomy: 'category', description: '' },
    ],
    wp_term_relationships: [
      { object_id: id.post, term_taxonomy_id: tt.cat },
      { object_id: id.post, term_taxonomy_id: tt.tag },
      { object_id: id.post, term_taxonomy_id: tt.empty },
    ],
  }
  const inventory = formatCsv([
    ['key', 'type', 'url', 'wp_id', 'disposition', 'target_url', 'approval'],
    [
      `page-${id.page}`,
      'page',
      `https://iman.academy/en/about-${tag}/`,
      String(id.page),
      'keep',
      '',
      'D-084',
    ],
    [
      `page-${id.merged}`,
      'page',
      `https://iman.academy/about-${tag}-2/`,
      String(id.merged),
      'merge',
      `https://iman.academy/en/about-${tag}/`,
      'D-084',
    ],
    [
      `post-${id.post}`,
      'post',
      `https://iman.academy/old-news-${tag}/`,
      String(id.post),
      'redirect',
      `https://iman.academy/en/news-and-stories/stories/sports-day-${tag}`,
      'D-085',
    ],
    // A flat slug leading to the page carries the page's WordPress id too (F-005 slice B).
    [
      `legacy-slug-about-${tag}`,
      'legacy-slug',
      `https://iman.academy/about-${tag}/`,
      String(id.page),
      'redirect',
      `https://iman.academy/en/about-${tag}/`,
      'D-084',
    ],
  ])
  return { pkg: buildPackage(raw as never, []), inventory, id, tag }
}

const byKey = async <C extends 'pages' | 'stories'>(collection: C, key: string) =>
  (
    await payload.find({
      collection,
      where: { legacySourceKey: { equals: key } },
      draft: true,
      depth: 1,
      overrideAccess: true,
    })
  ).docs as (C extends 'stories' ? Story : Page)[]

describe('the WordPress loader (F-032 slice B)', () => {
  it('imports pages at their inventory address and stories with their category and tags, as drafts', async () => {
    const { pkg, inventory, id, tag } = fixture()
    const plan = buildLoadPlan(pkg, inventory)
    expect(plan.skipped).toEqual([
      { wpId: id.merged, reason: 'disposition merge: its address leads elsewhere' },
    ])
    const result = await runLoad(payload, plan, siteId)
    expect(result.items.pages).toMatchObject({ created: 1, failed: 0 })
    expect(result.items.stories).toMatchObject({ created: 2, failed: 0 })

    const [page] = await byKey('pages', `wordpress:page:${id.page}`)
    expect(page).toMatchObject({
      slug: `en/about-${tag}`,
      _status: 'draft',
      workflowState: 'draft',
    })
    // The link to the old news address points at its new address (migration-plan.md 7.4).
    expect(JSON.stringify(page!.layout)).toContain(
      `"url":"/en/news-and-stories/stories/sports-day-${tag}"`,
    )

    const [story] = await byKey('stories', `wordpress:post:${id.post}`)
    expect(story).toMatchObject({
      slug: `sports-day-${tag}`,
      _status: 'draft',
      date: '2021-05-04T10:00:00.000Z',
    })
    expect((story!.category as { slug: string }).slug).toBe(`news-${tag}`)
    expect((story!.tags as { slug: string }[]).map((t) => t.slug)).toEqual([`sports-${tag}`])
    expect(story!.summary).toMatch(/^A synthetic story about a sports day/)

    const [event] = await byKey('stories', `wordpress:event:${id.event}`)
    expect(event).toMatchObject({ date: '2020-02-01T09:00:00.000Z' })
    expect((event!.category as { slug: string }).slug).toBe('events-archive')

    // Drafts: the public sees none of it.
    const publicRead = await payload.find({
      collection: 'stories',
      where: { slug: { equals: `sports-day-${tag}` } },
      overrideAccess: false,
    })
    expect(publicRead.docs).toHaveLength(0)
  })

  it('creates every category, even one no post uses, since its listing address exists', async () => {
    const { pkg, inventory, tag } = fixture()
    await runLoad(payload, buildLoadPlan(pkg, inventory), siteId)
    const found = await payload.find({
      collection: 'story-categories',
      where: { slug: { equals: `unused-${tag}` } },
      overrideAccess: true,
    })
    expect(found.docs).toHaveLength(1)
  })

  it('a second run with the same source writes nothing and adds nothing', async () => {
    const { pkg, inventory, id } = fixture()
    const plan = buildLoadPlan(pkg, inventory)
    await runLoad(payload, plan, siteId)
    const again = await runLoad(payload, plan, siteId)
    expect(again.items.pages).toMatchObject({ created: 0, updated: 0, unchanged: 1 })
    expect(again.items.stories).toMatchObject({ created: 0, updated: 0, unchanged: 2 })
    expect(again.terms).toMatchObject({ created: 0, existing: 4 })
    expect(await byKey('stories', `wordpress:post:${id.post}`)).toHaveLength(1)
  })

  it('a changed source updates an item nobody edited, and leaves one a person edited', async () => {
    const { pkg, inventory, id } = fixture()
    await runLoad(payload, buildLoadPlan(pkg, inventory), siteId)
    // A person edits the page; the story stays as the import left it.
    const [page] = await byKey('pages', `wordpress:page:${id.page}`)
    await payload.update({
      collection: 'pages',
      id: page!.id,
      data: { title: 'Edited by staff' },
      draft: true,
      overrideAccess: true,
    })
    // The source changes for both (as at the content freeze).
    pkg.posts.get(id.page)!.title = 'Changed at the source'
    pkg.posts.get(id.post)!.title = 'Changed at the source'
    const rerun = await runLoad(payload, buildLoadPlan(pkg, inventory), siteId)
    expect(rerun.items.pages['edited-left']).toBe(1)
    expect(rerun.items.stories.updated).toBe(1)
    const [pageAfter] = await byKey('pages', `wordpress:page:${id.page}`)
    const [storyAfter] = await byKey('stories', `wordpress:post:${id.post}`)
    expect(pageAfter!.title).toBe('Edited by staff')
    expect(storyAfter!.title).toBe('Changed at the source')
  })

  it('leaves an unmarked import as edited, unless told to adopt it', async () => {
    const { pkg, inventory, id } = fixture()
    await runLoad(payload, buildLoadPlan(pkg, inventory), siteId)
    const [story] = await byKey('stories', `wordpress:post:${id.post}`)
    // As written by an import before fingerprints existed.
    await payload.update({
      collection: 'stories',
      id: story!.id,
      data: { legacySourceHash: null } as never,
      draft: true,
      overrideAccess: true,
    })
    pkg.posts.get(id.post)!.title = 'Changed at the source'
    const plan = buildLoadPlan(pkg, inventory)
    expect((await runLoad(payload, plan, siteId)).items.stories['edited-left']).toBe(1)
    expect(
      (await runLoad(payload, plan, siteId, { adoptUnmarked: true })).items.stories.updated,
    ).toBe(1)
    const [after] = await byKey('stories', `wordpress:post:${id.post}`)
    expect(after!.title).toBe('Changed at the source')
    expect((await runLoad(payload, plan, siteId)).items.stories.unchanged).toBe(2)
  })

  it('leaves an item in review, and fails a story whose category did not load', async () => {
    const { pkg, inventory, id } = fixture()
    await runLoad(payload, buildLoadPlan(pkg, inventory), siteId)
    const [page] = await byKey('pages', `wordpress:page:${id.page}`)
    await payload.update({
      collection: 'pages',
      id: page!.id,
      data: { workflowState: 'review' } as never,
      draft: true,
      overrideAccess: true,
      context: { [WORKFLOW_CONTEXT]: true },
    })
    pkg.posts.get(id.page)!.title = 'Changed again'
    expect(
      (await runLoad(payload, buildLoadPlan(pkg, inventory), siteId)).items.pages['in-review-left'],
    ).toBe(1)

    const fresh = fixture()
    const plan = buildLoadPlan(fresh.pkg, fresh.inventory)
    // A category that cannot be saved (too long a name): its stories are not written without it.
    plan.terms.find((t) => t.collection === 'story-categories')!.data.name = 'x'.repeat(200)
    const result = await runLoad(payload, plan, siteId)
    expect(result.terms.failed).toBe(1)
    expect(result.items.stories.failed).toBe(1)
    expect(await byKey('stories', `wordpress:post:${fresh.id.post}`)).toHaveLength(0)
    // The report names fields and kinds, never the rejected text.
    expect(JSON.stringify(result.attention)).not.toContain('xxxxxxxxxx')
  })

  it('never changes a published item, and never takes an address a person already uses', async () => {
    const { pkg, inventory, id, tag } = fixture()
    const plan = buildLoadPlan(pkg, inventory)
    await runLoad(payload, plan, siteId)
    const [story] = await byKey('stories', `wordpress:post:${id.post}`)
    await payload.update({
      collection: 'stories',
      id: story!.id,
      data: { _status: 'published', workflowState: 'published' },
      overrideAccess: true,
      context: { [WORKFLOW_CONTEXT]: true },
    })
    // Someone else's page appears at the address a new import item wants.
    const other = fixture()
    await payload.create({
      collection: 'pages',
      data: {
        title: 'Staff page',
        slug: `en/about-${other.tag}`,
        site: siteId,
        hero: { heading: 'Staff page' },
      } as never,
      draft: true,
      overrideAccess: true,
    })
    const result = await runLoad(payload, plan, siteId)
    expect(result.items.stories['published-left']).toBe(1)
    const otherResult = await runLoad(payload, buildLoadPlan(other.pkg, other.inventory), siteId)
    expect(otherResult.items.pages['address-taken']).toBe(1)
    expect(otherResult.attention.find((a) => a.outcome === 'address-taken')?.wpId).toBe(
      other.id.page,
    )
    expect(tag).not.toBe(other.tag)
  })

  it('staff cannot set or change the imported-from key', async () => {
    const { pkg, inventory, id } = fixture()
    await runLoad(payload, buildLoadPlan(pkg, inventory), siteId)
    const [page] = await byKey('pages', `wordpress:page:${id.page}`)
    const role = (
      await payload.find({
        collection: 'roles',
        where: { key: { equals: 'content-contributor' } },
        limit: 1,
        overrideAccess: true,
      })
    ).docs[0]!
    const made = await payload.create({
      collection: 'users',
      data: {
        email: `wp-import-${randomUUID()}@example.test`,
        name: 'Synthetic Staff',
        signInMethod: 'google',
        status: 'active',
        roles: [{ role: role.id, site: siteId }],
      },
      overrideAccess: true,
    })
    const contributor = {
      ...(await payload.findByID({
        collection: 'users',
        id: made.id,
        depth: 1,
        overrideAccess: true,
      })),
      collection: 'users' as const,
    }
    // Through the contributor's own access, so field access applies.
    const updated = await payload.update({
      collection: 'pages',
      id: page!.id,
      data: { legacySourceKey: 'wordpress:page:1', title: 'Edited by staff' } as never,
      draft: true,
      overrideAccess: false,
      user: contributor,
    })
    expect(updated.title).toBe('Edited by staff')
    const [after] = await byKey('pages', `wordpress:page:${id.page}`)
    expect(after!.legacySourceKey).toBe(`wordpress:page:${id.page}`)
  })
})
