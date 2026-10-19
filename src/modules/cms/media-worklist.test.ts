// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-16T09:00Z | Version: 2 (2026-10-19: the site scope of the admin screen, SCR-108)
// The image-check worklist (F-020, F-032; D-086, D-089): each used image that is not public yet
// appears once, ranked by the most important item using it; ready and unused images are only
// counted; testimonials are named by id, never by the contributor. Synthetic records only.
import { describe, expect, it } from 'vitest'

import { buildWorklist, itemRank, worklistCsv, type WorklistItem } from './media-worklist'

const page = (id: number, slug: string, layout: unknown[] = [], kind = 'standard') =>
  ({
    collection: 'pages',
    id,
    label: `Page ${id}`,
    slug,
    layout,
    kind,
    programme: {},
  }) as WorklistItem
const img = (image: number) => ({ blockType: 'image', image })

describe('itemRank', () => {
  it('puts the home page first, then named pages, programmes, other pages and the rest', () => {
    const first = ['admissions', 'about']
    const ranks = [
      itemRank(page(1, 'home'), first),
      itemRank(page(2, 'admissions'), first),
      itemRank(page(3, 'about'), first),
      itemRank(page(4, 'quran', [], 'programme'), first),
      itemRank(page(5, 'gallery'), first),
      itemRank({ collection: 'stories', id: 6, label: 'S' }, first),
      itemRank({ collection: 'testimonials', id: 7, label: 'T' }, first),
    ]
    expect([...ranks].sort((a, b) => a - b)).toEqual(ranks)
  })
})

describe('buildWorklist', () => {
  const media = [
    { id: 1, filename: 'a.jpg', showsStudent: 'unchecked', alt: 'A' },
    { id: 2, filename: 'b.jpg', showsStudent: 'no', alt: 'B' },
    { id: 3, filename: 'c.jpg', showsStudent: 'unchecked' },
    { id: 4, filename: 'd.jpg', showsStudent: 'yes', alt: 'D' },
    { id: 5, filename: 'e.jpg', showsStudent: 'unchecked', alt: 'E' },
  ]

  it('lists each used, unready image once, ranked by its most important use', () => {
    const items: WorklistItem[] = [
      { collection: 'stories', id: 10, label: 'Sports day', featuredImage: 3 },
      page(11, 'contact', [img(1)]),
      page(12, 'home', [img(3), { blockType: 'gallery', images: [1, 2, 4] }]),
    ]
    const { rows, counts } = buildWorklist(items, media)
    expect(rows.map((r) => r.mediaId)).toEqual([3, 1, 4])
    expect(rows.map((r) => r.order)).toEqual([1, 2, 3])
    expect(rows[0]).toMatchObject({
      issue: 'no-alt',
      usedBy: 2,
      firstUse: 'pages/12 Page 12',
      allUses: 'pages/12 Page 12; stories/10 Sports day',
    })
    expect(rows[1]!.issue).toBe('not-checked')
    expect(rows[2]!.issue).toBe('no-consent')
    expect(counts).toEqual({
      media: 5,
      used: 4,
      usedReady: 1,
      usedNotReady: { missing: 0, 'no-alt': 1, 'not-checked': 1, 'no-consent': 1 },
      unused: 1,
      unusedNotReady: 1,
    })
  })

  it('reports a use of an image that does not exist', () => {
    const { rows, counts } = buildWorklist([page(1, 'home', [img(99)])], media)
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ mediaId: '99', issue: 'missing' })
    expect(counts.used).toBe(0)
    expect(counts.usedNotReady.missing).toBe(1)
  })

  it('limits rows and counts to the sites in scope; a missing image takes the site of its use', () => {
    const sited = [
      { id: 1, filename: 'a.jpg', showsStudent: 'unchecked', alt: 'A', site: 'main' },
      { id: 2, filename: 'b.jpg', showsStudent: 'unchecked', site: 'trust' },
      { id: 3, filename: 'c.jpg', showsStudent: 'no', alt: 'C', site: 'main' },
      { id: 4, filename: 'd.jpg', showsStudent: 'unchecked', site: 'trust' },
    ]
    const items: WorklistItem[] = [
      { ...page(1, 'home', [img(1), img(2), img(3)]), site: 'main' },
      { ...page(2, 'trust-home', [img(98)]), site: 'trust' },
      { ...page(3, 'about', [img(99)]), site: 'main' },
    ]
    const mainOnly = (site: string | null) => site === 'main'
    const { rows, counts } = buildWorklist(items, sited, [], mainOnly)
    expect(rows.map((r) => r.mediaId)).toEqual([1, '99'])
    expect(rows.map((r) => r.site)).toEqual(['main', 'main'])
    expect(counts).toEqual({
      media: 2,
      used: 2,
      usedReady: 1,
      usedNotReady: { missing: 1, 'no-alt': 0, 'not-checked': 1, 'no-consent': 0 },
      unused: 0,
      unusedNotReady: 0,
    })
    // Items of two sites pointing at the same missing image: only the in-scope use is named.
    const shared = buildWorklist(
      [
        { ...page(4, 'other', [img(97)]), site: 'trust', label: 'Trust draft' },
        { ...page(5, 'home', [img(97)]), site: 'main' },
      ],
      sited,
      [],
      mainOnly,
    ).rows
    expect(shared).toHaveLength(1)
    expect(shared[0]).toMatchObject({ mediaId: '97', usedBy: 1, site: 'main' })
    expect(shared[0]!.allUses).not.toContain('Trust draft')
    // No site in scope: nothing, not everything.
    expect(buildWorklist(items, sited, [], () => false).rows).toEqual([])
  })

  it('names a testimonial by its id only, never by the contributor', () => {
    const items: WorklistItem[] = [
      { collection: 'testimonials', id: 7, label: 'A Real Name', image: 1 },
    ]
    const { rows } = buildWorklist(items, media)
    expect(rows[0]!.allUses).toBe('testimonials/7')
    expect(worklistCsv(rows)).not.toContain('A Real Name')
  })
})

describe('worklistCsv', () => {
  it('quotes cells with commas and quotes, and links each image in the admin', () => {
    const { rows } = buildWorklist(
      [{ collection: 'pages', id: 1, label: 'Fees, "2026"', slug: 'home', layout: [img(1)] }],
      [{ id: 1, filename: 'a.jpg', alt: 'A', showsStudent: 'unchecked' }],
    )
    const csv = worklistCsv(rows)
    expect(csv.split('\r\n')[0]).toMatch(/^order,media id,open in admin,/)
    expect(csv).toContain('/admin/collections/media/1')
    expect(csv).toContain('"pages/1 Fees, ""2026"""')
  })
})
