// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T11:00Z | Version: 1
// The conversion of the reader's blocks into the site's Text block (F-032 slice B, AC-014, AC-044,
// migration-plan.md 7.4 and 7.5). Tests src/modules/migration/wordpress/to-payload.ts.
import { describe, expect, it } from 'vitest'

import { isSafeHref } from '../../cms/href'
import { convertContext, rewriteHref, summaryFrom, toLayout } from './to-payload'

const ctx = () =>
  convertContext(
    ['iman.academy', 'www.iman.academy'],
    new Map([['/old-news', '/en/news-and-stories/stories/news']]),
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
  it('makes one Text block of headings, paragraphs, lists and quotes, with only safe links', () => {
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
    expect(layout).toHaveLength(1)
    const root = (layout[0] as { content: { root: { children: Record<string, unknown>[] } } })
      .content.root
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
      'image-deferred': 1,
      'video-as-link': 1,
      'accordion-flattened': 1,
    })
  })

  it('gives nothing for a body with no text', () => {
    expect(toLayout([{ kind: 'image', image: { path: 'uploads/a.jpg' } }], ctx())).toEqual([])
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
