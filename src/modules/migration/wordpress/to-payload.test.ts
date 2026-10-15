// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T11:00Z | Version: 2 (2026-10-01T08:00Z: Image and Gallery blocks, F-020)
// The conversion of the reader's blocks into the site's Text block (F-032 slice B, AC-014, AC-044,
// migration-plan.md 7.4 and 7.5). Tests src/modules/migration/wordpress/to-payload.ts.
import { describe, expect, it } from 'vitest'

import { isSafeHref } from '../../cms/href'
import { INSTAGRAM_CARD, convertContext, rewriteHref, summaryFrom, toLayout } from './to-payload'

// Attachment 1 and uploads/a.jpg are in the package; attachment 9 is not.
const keyOf = (ref: { attachmentId: number } | { path: string }) =>
  'attachmentId' in ref
    ? ref.attachmentId === 9
      ? null
      : `wordpress:attachment:${ref.attachmentId}`
    : `wordpress:file:${ref.path}`

const ctx = () =>
  convertContext(
    ['iman.academy', 'www.iman.academy'],
    new Map([['/old-news', '/en/news-and-stories/stories/news']]),
    keyOf,
  )

describe('rewriteHref', () => {
  it('turns links to the old site into paths, through the redirect map', () => {
    expect(rewriteHref('https://iman.academy/old-news/', ctx())).toBe(
      '/en/news-and-stories/stories/news',
    )
    expect(rewriteHref('http://www.iman.academy/en/explore/?x=1#y', ctx())).toBe(
      '/en/explore?x=1#y',
    )
    expect(rewriteHref('/old-news', ctx())).toBe('/en/news-and-stories/stories/news')
  })

  it('keeps https elsewhere and drops what publishing would refuse', () => {
    expect(rewriteHref('https://example.org/a', ctx())).toBe('https://example.org/a')
    for (const bad of [
      'http://example.org/',
      'mailto:office@example.test',
      'tel:0110000000',
      'javascript:x',
      '//evil.example/',
    ])
      expect(rewriteHref(bad, ctx())).toBeNull()
  })
})

describe('toLayout', () => {
  it('makes Text blocks of headings, paragraphs, lists and quotes, with only safe links', () => {
    const c = ctx()
    const layout = toLayout(
      [
        { kind: 'heading', level: 2, children: [{ text: 'Title' }] },
        {
          kind: 'paragraph',
          children: [
            { text: 'Bold', bold: true },
            { text: ' mail', href: 'mailto:a@example.test' },
          ],
        },
        {
          kind: 'list',
          ordered: true,
          items: [[{ text: 'one' }], [{ text: 'two', href: 'https://iman.academy/old-news/' }]],
        },
        { kind: 'quote', children: [{ text: 'Said' }] },
        { kind: 'paragraph', lang: 'ar', children: [{ text: 'مرحبا' }] },
        { kind: 'image', image: { attachmentId: 1 } },
        { kind: 'video', provider: 'youtube', videoId: 'abc' },
        {
          kind: 'accordion',
          items: [{ title: 'Q', body: [{ kind: 'paragraph', children: [{ text: 'A' }] }] }],
        },
      ],
      c,
    )
    expect(layout.map((b) => b.blockType)).toEqual(['richText', 'image', 'richText'])
    expect(layout[1]).toEqual({ blockType: 'image', mediaKey: 'wordpress:attachment:1' })
    const children = (b: unknown) =>
      (b as { content: { root: { children: Record<string, unknown>[] } } }).content.root.children
    const root = { children: [...children(layout[0]), ...children(layout[2])] }
    expect(root.children.map((n) => `${n.type}${n.tag ?? ''}`)).toEqual([
      'headingh2',
      'paragraph',
      'listol',
      'quote',
      'paragraph',
      'paragraph',
      'headingh3',
      'paragraph',
    ])
    expect(root.children[4]!.direction).toBe('rtl')
    const urls: string[] = []
    const walk = (n: unknown): void => {
      if (Array.isArray(n)) n.forEach(walk)
      else if (n && typeof n === 'object') {
        const o = n as Record<string, unknown>
        if (o.type === 'link') urls.push((o.fields as { url: string }).url)
        Object.values(o).forEach(walk)
      }
    }
    walk(layout)
    expect(urls).toEqual([
      '/en/news-and-stories/stories/news',
      'https://www.youtube.com/watch?v=abc',
    ])
    expect(urls.every(isSafeHref)).toBe(true)
    expect(Object.fromEntries(c.notes)).toEqual({
      'link-dropped': 1,
      'image-placed': 1,
      'video-as-link': 1,
      'accordion-flattened': 1,
    })
  })

  it('makes a "Watch on Instagram" call to action of an Instagram reel (D-096)', () => {
    const c = ctx()
    const layout = toLayout(
      [
        { kind: 'paragraph', children: [{ text: 'Before' }] },
        { kind: 'instagram', url: 'https://www.instagram.com/reel/Cx1Ab2Cd3E/' },
      ],
      c,
    )
    expect(layout.map((b) => b.blockType)).toEqual(['richText', 'callToAction'])
    expect(layout[1]).toEqual({
      blockType: 'callToAction',
      heading: 'Video on Instagram',
      label: 'Watch on Instagram',
      href: 'https://www.instagram.com/reel/Cx1Ab2Cd3E/',
    })
    // The card's link passes the rule publishing enforces, and its words fit the block's limits.
    expect(isSafeHref(String(layout[1]!.href))).toBe(true)
    expect(INSTAGRAM_CARD.heading.length).toBeLessThanOrEqual(80)
    expect(INSTAGRAM_CARD.label.length).toBeLessThanOrEqual(40)
    expect(Object.fromEntries(c.notes)).toEqual({ 'instagram-as-card': 1 })
  })

  it('gives nothing for a body with nothing in it', () => {
    expect(toLayout([], ctx())).toEqual([])
    expect(toLayout([{ kind: 'image', image: { attachmentId: 9 } }], ctx())).toEqual([])
  })

  it('makes a Gallery block of the images the package holds, and counts the rest', () => {
    const c = ctx()
    const layout = toLayout(
      [
        {
          kind: 'gallery',
          images: [{ attachmentId: 1 }, { attachmentId: 9 }, { path: 'uploads/a.jpg' }],
        },
      ],
      c,
    )
    expect(layout).toEqual([
      {
        blockType: 'gallery',
        mediaKeys: ['wordpress:attachment:1', 'wordpress:file:uploads/a.jpg'],
      },
    ])
    expect(Object.fromEntries(c.notes)).toEqual({ 'image-placed': 2, 'image-missing': 1 })
  })

  it('keeps alternative text found beside an image only when it is real text', () => {
    const c = ctx()
    toLayout(
      [
        { kind: 'image', image: { attachmentId: 1 }, alt: 'Image' },
        { kind: 'image', image: { attachmentId: 2 }, alt: 'Students at the science fair' },
        { kind: 'image', image: { attachmentId: 3 }, alt: 'IMG_2041.jpg' },
      ],
      c,
    )
    expect(Object.fromEntries(c.alts)).toEqual({
      'wordpress:attachment:2': 'Students at the science fair',
    })
  })
})

describe('summaryFrom', () => {
  it('uses the excerpt, else the first paragraphs, else the title, at most 300 characters', () => {
    expect(summaryFrom('  An   excerpt ', [], 'T')).toBe('An excerpt')
    expect(summaryFrom('', [{ kind: 'paragraph', children: [{ text: 'First.' }] }], 'T')).toBe(
      'First.',
    )
    expect(summaryFrom('', [], 'The title')).toBe('The title')
    const long = summaryFrom('word '.repeat(100), [], 'T')
    expect(long.length).toBeLessThanOrEqual(300)
    expect(long.endsWith('…')).toBe(true)
  })
})
