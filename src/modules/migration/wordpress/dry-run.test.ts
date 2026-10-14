// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T10:00Z | Version: 1
// Tests for the package loader, the item reader and the dry-run report (F-032 slice A, D-073;
// D-071; migration-plan.md 7.1 and 7.9). The package here is synthetic and built in memory.
import { describe, expect, it } from 'vitest'

import { dryRun, formatSummary } from './dry-run'
import { buildPackage, ImageResolver } from './package'
import { readItem } from './read'

const post = (ID: number, post_type: string, post_content = '', post_status = 'publish') => ({
  ID,
  post_type,
  post_status,
  post_content,
  post_title: `Synthetic title ${ID}`,
  post_parent: 0,
  post_mime_type: '',
})
const meta = (post_id: number, meta_key: string, meta_value: string) => ({
  post_id,
  meta_key,
  meta_value,
})

const pkg = buildPackage(
  {
    wp_posts: [
      post(1, 'page', '[cs_content]generated[/cs_content]'),
      post(
        2,
        'post',
        '[fusion_text]<p>News body</p><img src="https://example.org/wp-content/uploads/2019/01/loose-300x300.jpg">[/fusion_text]',
      ),
      post(3, 'page', ''),
      post(4, 'tribe_events', 'Old event text'),
      post(5, 'page', 'Draft text', 'draft'),
      post(6, 'revision', 'Old text', 'inherit'),
      post(3705, 'page', '<iframe src="https://maps.example.com/x"></iframe><p>Programme</p>'),
      post(10, 'attachment', '', 'inherit'),
      post(11, 'attachment', '', 'inherit'),
    ],
    wp_postmeta: [
      meta(
        1,
        '_cornerstone_data',
        JSON.stringify([
          { _type: 'text', text_content: 'Hello' },
          { _type: 'image', image_src: '10:full' },
        ]),
      ),
      meta(2, '_thumbnail_id', '11'),
      meta(10, '_wp_attached_file', '2020/01/a.jpg'),
      meta(11, '_wp_attached_file', '2020/01/b.jpg'),
    ],
  },
  [
    'uploads/2020/01/a.jpg',
    'uploads\\2019\\01\\loose.jpg',
    'gallery/set/g.jpg',
    'uploads/revslider/s.png',
  ],
)

describe('ImageResolver', () => {
  const resolver = new ImageResolver(pkg)

  it('resolves attachments with and without their file', () => {
    expect(resolver.resolve({ attachmentId: 10 })).toEqual({
      status: 'attachment',
      attachmentId: 10,
      file: 'uploads/2020/01/a.jpg',
    })
    expect(resolver.resolve({ attachmentId: 11 })).toEqual({
      status: 'attachment-without-file',
      attachmentId: 11,
    })
    expect(resolver.resolve({ attachmentId: 1 })).toEqual({ status: 'missing' })
  })

  it('maps a resized copy to its registered original, and finds unregistered files (D-071)', () => {
    expect(resolver.resolve({ path: 'uploads/2020/01/a-1024x768.jpg' })).toMatchObject({
      status: 'attachment',
      attachmentId: 10,
    })
    expect(resolver.resolve({ path: 'uploads/2019/01/loose-300x300.jpg' })).toEqual({
      status: 'unregistered',
      file: 'uploads/2019/01/loose.jpg',
    })
    expect(resolver.resolve({ path: 'uploads/2018/nothing.jpg' })).toEqual({ status: 'missing' })
  })
})

describe('readItem', () => {
  const resolver = new ImageResolver(pkg)

  it('reads Cornerstone data rather than the generated page body', () => {
    const r = readItem(pkg, resolver, pkg.posts.get(1)!)
    expect(r).toMatchObject({ builder: 'cornerstone', target: 'page', outcome: 'clean' })
    expect(r.blocks).toEqual([
      { kind: 'paragraph', children: [{ text: 'Hello' }] },
      { kind: 'image', image: { attachmentId: 10 } },
    ])
  })

  it('sends posts and old events to stories, and marks pages of unbuilt types (D-070, D-073)', () => {
    expect(readItem(pkg, resolver, pkg.posts.get(2)!)).toMatchObject({
      builder: 'fusion',
      target: 'story',
    })
    expect(readItem(pkg, resolver, pkg.posts.get(4)!)).toMatchObject({
      builder: 'editor',
      target: 'story',
      outcome: 'clean',
    })
    const programme = readItem(pkg, resolver, pkg.posts.get(3705)!)
    expect(programme).toMatchObject({
      target: 'page',
      intendedType: 'programme',
      outcome: 'needs-restructuring',
    })
  })

  it('reports an empty page as empty', () => {
    const r = readItem(pkg, resolver, pkg.posts.get(3)!)
    expect(r).toMatchObject({ builder: 'none', outcome: 'empty', flags: [{ code: 'empty-body' }] })
  })
})

describe('dryRun', () => {
  const report = dryRun(pkg, new Date('2026-09-26T00:00:00Z'))

  it('reads published pages, posts and events only, with denominators', () => {
    expect(report.items.byType).toEqual({
      page: { read: 3, expected: 72 },
      post: { read: 1, expected: 28 },
      tribe_events: { read: 1, expected: 9 },
    })
    expect(report.rows.map((r) => r.wpId)).toEqual([1, 2, 3, 4, 3705])
    expect(report.items.byOutcome).toEqual({ clean: 3, 'needs-restructuring': 1, empty: 1 })
  })

  it('counts images, the unregistered files pages use, and the gallery and slider files', () => {
    expect(report.images).toMatchObject({
      attachmentsRegistered: 2,
      attachmentsWithFile: 1,
      attachmentsUsed: 2,
      unregisteredUsed: ['uploads/2019/01/loose.jpg'],
      missingRefs: [],
      galleryFiles: 1,
      sliderFiles: 1,
    })
  })

  it('carries ids and codes only: no titles or page text (migration-plan.md 7.1)', () => {
    const text = JSON.stringify(report) + formatSummary(report)
    expect(text).not.toMatch(/Synthetic title|News body|Hello|Programme|Old event text/)
  })
})

describe('dryRun, review fixes (slice A review)', () => {
  it('does not copy a missing image path from page markup into the report', () => {
    const one = buildPackage(
      {
        wp_posts: [
          post(
            1,
            'page',
            '<p>x</p><img src="https://example.org/wp-content/uploads/secret-name.jpg">',
          ),
        ],
        wp_postmeta: [],
      },
      [],
    )
    const report = dryRun(one)
    expect(report.images.missingRefs).toEqual([{ wpId: 1, ref: 'path' }])
    expect(JSON.stringify(report)).not.toContain('secret-name')
  })
})
