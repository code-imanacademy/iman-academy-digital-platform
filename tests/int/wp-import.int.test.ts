// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T10:50Z | Version: 3 (2026-10-04T10:00Z: the old search title and description, F-030, D-090)
// Integration tests of the WordPress loader against the test database (F-032 slice B: R-092,
// D-050, D-070, D-073, D-084, D-085). A made-up package, never the real export (R-041): pages keep
// their inventory address, a merged page is not imported, a post and an old event become stories
// with their category and tags, everything lands as a draft the public cannot see, links to the
// old site point at the new addresses, a second run adds nothing, a published item is never
// changed, and an address a person's page already uses is not taken over.
// Tests src/modules/migration/wordpress/load.ts and src/modules/migration/wordpress/load-plan.ts.
import { randomInt, randomUUID } from 'node:crypto'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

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

  it("brings the old site's search title and description into drafts imported without them, and keeps a person's own (D-090)", async () => {
    const { pkg, inventory, id } = fixture()
    // As on staging: imported before the search text was carried.
    await runLoad(payload, buildLoadPlan(pkg, inventory), siteId)
    const yoast = (postId: number, entries: Record<string, string>) =>
      pkg.meta.set(
        postId,
        new Map([
          ...(pkg.meta.get(postId) ?? new Map()),
          ...Object.entries(entries).map(([k, v]) => [k, [v]] as [string, string[]]),
        ]),
      )
    yoast(id.page, { _yoast_wpseo_metadesc: 'A synthetic page description.' })
    yoast(id.post, {
      _yoast_wpseo_metadesc: 'A synthetic story description.',
      _yoast_wpseo_title: 'Synthetic sports day',
    })
    const plan = buildLoadPlan(pkg, inventory)
    expect(plan.items.find((i) => i.wpId === id.page)!.notes).toMatchObject({
      'seo-description-carried': 1,
    })
    const rerun = await runLoad(payload, plan, siteId)
    expect(rerun.items.pages).toMatchObject({ updated: 1, 'edited-left': 0 })
    expect(rerun.items.stories).toMatchObject({ updated: 1, unchanged: 1 })
    const [page] = await byKey('pages', `wordpress:page:${id.page}`)
    const [story] = await byKey('stories', `wordpress:post:${id.post}`)
    expect(page!.seo).toMatchObject({ metaDescription: 'A synthetic page description.' })
    expect(story!.seo).toEqual({
      metaTitle: 'Synthetic sports day',
      metaDescription: 'A synthetic story description.',
    })
    expect((await runLoad(payload, plan, siteId)).items.pages.unchanged).toBe(1)

    // A person rewrites the page's description; a later source change leaves it.
    await payload.update({
      collection: 'pages',
      id: page!.id,
      data: { seo: { metaDescription: 'Written by staff.' } },
      draft: true,
      overrideAccess: true,
    })
    yoast(id.page, { _yoast_wpseo_metadesc: 'Changed at the source.' })
    const later = await runLoad(payload, buildLoadPlan(pkg, inventory), siteId)
    expect(later.items.pages['edited-left']).toBe(1)
    const [kept] = await byKey('pages', `wordpress:page:${id.page}`)
    expect(kept!.seo?.metaDescription).toBe('Written by staff.')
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

describe('the images of the import (F-020, D-071, D-086)', () => {
  // A one-pixel PNG, written as the package's files.
  const PNG = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64',
  )

  async function imageFixture() {
    const n = randomInt(100_000, 900_000)
    const tag = randomUUID().slice(0, 6)
    const id = { post: n, attachment: n + 1, logo: n + 2 }
    const dir = await mkdtemp(path.join(os.tmpdir(), 'iadp-wp-images-'))
    const files = {
      attachment: `uploads/2021/05/tree-${tag}.png`,
      gallery: `gallery/sports/run-${tag}.png`,
      logo: `uploads/2021/05/logo-${tag}.svg`,
    }
    for (const f of Object.values(files)) {
      await mkdir(path.join(dir, path.dirname(f)), { recursive: true })
      await writeFile(path.join(dir, f), PNG)
    }
    const post = (ID: number, post_type: string, post_name: string, post_content: string) => ({
      ID,
      post_type,
      post_status: post_type === 'attachment' ? 'inherit' : 'publish',
      post_content,
      post_parent: 0,
      post_mime_type: post_type === 'attachment' ? 'image/png' : '',
      post_title: `Synthetic ${post_type} ${ID}`,
      post_name,
      post_excerpt: '',
      post_date_gmt: '2021-05-04 10:00:00',
    })
    const raw = {
      wp_posts: [
        post(
          id.post,
          'post',
          `tree-day-${tag}`,
          `<p>Before the picture.</p><img class="wp-image-${id.attachment}" alt="Pupils planting a tree" src="https://iman.academy/wp-content/${files.attachment}"><p>After it.</p><img src="https://iman.academy/wp-content/${files.gallery}" alt="Image">`,
        ),
        post(id.attachment, 'attachment', `tree-${tag}`, ''),
        post(id.logo, 'attachment', `logo-${tag}`, ''),
      ],
      wp_postmeta: [
        {
          post_id: id.attachment,
          meta_key: '_wp_attached_file',
          meta_value: files.attachment.slice('uploads/'.length),
        },
        { post_id: id.attachment, meta_key: '_wp_attachment_image_alt', meta_value: 'Image' },
        {
          post_id: id.logo,
          meta_key: '_wp_attached_file',
          meta_value: files.logo.slice('uploads/'.length),
        },
        { post_id: id.post, meta_key: '_thumbnail_id', meta_value: String(id.attachment) },
      ],
    }
    const inventory = formatCsv([['key', 'type', 'url', 'wp_id', 'disposition']])
    const pkg = buildPackage(raw as never, Object.values(files))
    return { pkg, inventory, id, dir, files }
  }

  it('makes one record per image file, not public, and places them in the story', async () => {
    const { pkg, inventory, id, dir } = await imageFixture()
    const plan = buildLoadPlan(pkg, inventory)
    const keys = plan.media.map((m) => m.key)
    expect(keys).toContain(`wordpress:attachment:${id.attachment}`)
    expect(keys.some((k) => k.startsWith('wordpress:file:gallery/sports/run-'))).toBe(true)
    // The SVG is refused: an SVG can carry script (D-086).
    expect(keys).not.toContain(`wordpress:attachment:${id.logo}`)
    expect(plan.mediaSkipped['svg-refused']).toBe(1)

    const result = await runLoad(payload, plan, siteId, { imagesDir: dir })
    expect(result.media).toEqual({ created: 2, existing: 0, failed: 0 })

    const attachment = (
      await payload.find({
        collection: 'media',
        where: { legacySourceKey: { equals: `wordpress:attachment:${id.attachment}` } },
        overrideAccess: true,
      })
    ).docs[0]!
    // WordPress said "Image"; the text beside the image in the page is kept instead.
    expect(attachment).toMatchObject({ alt: 'Pupils planting a tree', showsStudent: 'unchecked' })
    const publicRead = await payload.find({
      collection: 'media',
      where: { id: { equals: attachment.id } },
      overrideAccess: false,
    })
    expect(publicRead.docs).toHaveLength(0)

    const [story] = await byKey('stories', `wordpress:post:${id.post}`)
    expect(story!.layout!.map((b) => b.blockType)).toEqual([
      'richText',
      'image',
      'richText',
      'image',
    ])
    const image = story!.layout![1] as { image: { id: number } }
    expect(image.image.id).toBe(attachment.id)
    expect((story!.featuredImage as { id: number }).id).toBe(attachment.id)
  })

  it('a second run creates no image again; a run without images first is completed later', async () => {
    const { pkg, inventory, id, dir } = await imageFixture()
    const plan = buildLoadPlan(pkg, inventory)
    // As staging was before F-020: no images folder, so no image and no image blocks.
    const before = await runLoad(payload, plan, siteId)
    expect(before.media.created).toBe(0)
    const [bare] = await byKey('stories', `wordpress:post:${id.post}`)
    expect(bare!.layout!.map((b) => b.blockType)).toEqual(['richText', 'richText'])
    // With the images: created, and the untouched story updated to use them.
    const withImages = await runLoad(payload, plan, siteId, { imagesDir: dir })
    expect(withImages.media.created).toBe(2)
    expect(withImages.items.stories.updated).toBe(1)
    const again = await runLoad(payload, plan, siteId, { imagesDir: dir })
    expect(again.media).toEqual({ created: 0, existing: 2, failed: 0 })
    expect(again.items.stories.unchanged).toBe(1)
  })
})
