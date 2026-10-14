// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T11:45Z | Version: 2 (2026-10-01T06:30Z: shared old slugs, A-048)
// The addresses only the export shows (F-005 slice B, R-064, AC-006; D-070, D-084, D-085), on a
// made-up package. Tests src/modules/migration/legacy-addresses.ts.
import { describe, expect, it } from 'vitest'

import { formatCsv, records } from './csv'
import { appendAddressRows, legacyAddresses, missingMedia } from './legacy-addresses'
import { buildPackage } from './wordpress/package'

const post = (ID: number, post_type: string, post_name: string, extra = {}) => ({
  ID,
  post_type,
  post_status: 'publish',
  post_content: '',
  post_parent: 0,
  post_mime_type: '',
  post_title: '',
  post_name,
  post_excerpt: '',
  post_date_gmt: '',
  ...extra,
})

const pkg = buildPackage(
  {
    wp_posts: [
      // 11 has the higher id but is the older post: the shared old slug goes to it (A-048).
      post(10, 'post', 'e-learning', { post_date_gmt: '2021-09-29 05:32:00' }),
      post(11, 'post', 'igcse-2020', { post_date_gmt: '2020-04-24 01:19:03' }),
      post(12, 'post', 'new-name'),
      post(20, 'tribe_events', 'sports-meet-2020'),
      post(30, 'attachment', '', { post_mime_type: 'image/jpeg', post_parent: 10 }),
      post(31, 'attachment', '', { post_mime_type: 'application/pdf' }),
      post(40, 'slide', 'slide-2'),
    ],
    wp_postmeta: [
      { post_id: 10, meta_key: '_wp_old_slug', meta_value: '1078-2' },
      { post_id: 11, meta_key: '_wp_old_slug', meta_value: '1078-2' },
      { post_id: 12, meta_key: '_wp_old_slug', meta_value: 'old-name' },
      { post_id: 40, meta_key: '_wp_old_slug', meta_value: 'slide-cloned' },
      { post_id: 30, meta_key: '_wp_attached_file', meta_value: '2021/01/a.jpg' },
      { post_id: 31, meta_key: '_wp_attached_file', meta_value: '2025/05/form.pdf' },
    ],
  } as never,
  [],
)

const inventory = formatCsv([
  ['key', 'type', 'url', 'wp_id', 'notes', 'disposition', 'target_url', 'approval'],
  ['p1', 'page', 'https://iman.academy/en/explore/admissions-page/', '1', '', 'keep', '', 'D-084'],
  ['p2', 'page', 'https://iman.academy/en/explore/our-gallery/', '2', '', 'keep', '', 'D-084'],
  ['p3', 'page', 'https://iman.academy/en/student-life/our-gallery/', '3', '', 'keep', '', 'D-084'],
  ['p4', 'page', 'https://iman.academy/en/explore/extra/', '4', '', 'keep', '', 'D-084'],
  ['p5', 'page', 'https://iman.academy/extra/', '5', '', 'keep', '', 'D-084'],
  [
    'p6',
    'page',
    'https://iman.academy/en/explore/old-ideas/',
    '6',
    '',
    'merge',
    'https://iman.academy/en/explore/admissions-page/',
    'D-084',
  ],
])

describe('legacyAddresses', () => {
  const { rows, leftOut } = legacyAddresses(pkg, inventory)
  const find = (path: string) => rows.find((r) => r.path === path)

  it('redirects the flat slug of each /en/ page to it, as WordPress does today', () => {
    expect(find('/admissions-page/')).toMatchObject({
      type: 'legacy-slug',
      target: '/en/explore/admissions-page/',
      approval: 'D-084',
    })
  })

  it('sends the flat slug of a page that moves straight to where it goes (one hop)', () => {
    expect(find('/old-ideas/')?.target).toBe('/en/explore/admissions-page/')
  })

  it('leaves out a flat slug two pages share, or one that is already an address', () => {
    expect(find('/our-gallery/')).toBeUndefined()
    expect(find('/extra/')).toBeUndefined()
    expect(leftOut).toContain('/our-gallery/: 2 pages share this slug')
    expect(leftOut).toContain('/extra/: already an inventory address')
  })

  it("redirects a post's old slug to its story", () => {
    expect(find('/old-name/')).toMatchObject({
      type: 'old-slug',
      target: '/en/news-and-stories/stories/new-name',
      approval: 'D-085',
    })
    expect(find('/slide-cloned/')).toBeUndefined()
  })

  it('sends an old slug two posts share to the older post, as WordPress does (A-048)', () => {
    expect(find('/1078-2/')).toMatchObject({
      type: 'old-slug',
      wpId: 11,
      target: '/en/news-and-stories/stories/igcse-2020',
      approval: 'A-048',
    })
    expect(leftOut.some((l) => l.startsWith('/1078-2/'))).toBe(false)
  })

  it('redirects each old event address to its news item (D-070)', () => {
    expect(find('/event/sports-meet-2020/')).toMatchObject({
      type: 'event',
      target: '/en/news-and-stories/stories/sports-meet-2020',
      approval: 'D-070',
    })
  })

  it('adds nothing on a second run', () => {
    const once = appendAddressRows(inventory, rows)
    expect(legacyAddresses(pkg, once).rows).toEqual([])
    expect(records(once).rows.find((r) => r.key === 'old-slug-old-name')).toMatchObject({
      url: 'https://iman.academy/old-name/',
      disposition: 'redirect',
      target_url: 'https://iman.academy/en/news-and-stories/stories/new-name',
    })
  })
})

describe('missingMedia', () => {
  it('adds the attachments the media inventory lacks, kept, and nothing twice', () => {
    const media = formatCsv([
      [
        'wp_id',
        'source_url',
        'mime_type',
        'media_type',
        'attached_post_id',
        'disposition',
        'target_url',
        'approval',
      ],
      [
        '30',
        'https://iman.academy/wp-content/uploads/2021/01/a.jpg',
        'image/jpeg',
        'image',
        '10',
        'keep',
        '',
        'D-084',
      ],
    ])
    const next = missingMedia(pkg, media)
    expect(records(next).rows.slice(1)).toEqual([
      {
        wp_id: '31',
        source_url: 'https://iman.academy/wp-content/uploads/2025/05/form.pdf',
        mime_type: 'application/pdf',
        media_type: 'file',
        attached_post_id: '',
        disposition: 'keep',
        target_url: '',
        approval: 'D-084',
      },
    ])
    expect(missingMedia(pkg, next)).toBe(next)
  })
})
