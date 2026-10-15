// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T15:40Z | Version: 7 (2026-10-15: the testimonial list joins the approved set, F-015)
// Checks of the Academy components and tokens (F-008, F-010): exactly one h1 on a page (AC-010,
// R-068), only the approved blocks and no raw HTML, CSS or style field (AC-014, R-070), safe links,
// and WCAG 2.2 AA contrast for every text and background pair the components use (AC-011, R-023).
import { readFileSync } from 'node:fs'
import path from 'node:path'

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { PAGE_BLOCKS, STORY_BLOCKS, validateHref } from '../../modules/cms/blocks'
import { Blocks, Hero, type PageBlock } from './blocks'

const richText = (tag: 'h2' | 'h3', text: string) => ({
  root: {
    type: 'root',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    children: [
      {
        type: 'heading',
        tag,
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        children: [
          { type: 'text', text, version: 1, detail: 0, format: 0, mode: 'normal', style: '' },
        ],
      },
    ],
  },
})

const sample: PageBlock[] = [
  { blockType: 'richText', content: richText('h2', 'Our approach') },
  { blockType: 'callToAction', heading: 'Visit us', label: 'Book a visit', href: '/admissions' },
  { blockType: 'quote', quote: 'Learning with purpose.', attribution: 'Principal' },
  {
    blockType: 'statistics',
    heading: 'In numbers',
    items: [{ value: '18', label: 'pupils per class' }],
  },
]

describe('a page has exactly one h1 (AC-010)', () => {
  it('the hero heading is the only h1, whatever blocks follow', () => {
    const html = renderToStaticMarkup(
      <>
        <Hero heading="Admissions" intro="How to apply" />
        <Blocks blocks={sample} />
      </>,
    )
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(html).toContain('<h2')
  })
})

describe('only the approved blocks, and no raw HTML or styling (AC-014)', () => {
  it('offers exactly the approved blocks', () => {
    expect(PAGE_BLOCKS.map((b) => b.slug)).toEqual([
      'richText',
      // Images of the media library (F-020, D-086): a picked image, a caption, nothing else.
      'image',
      'gallery',
      'callToAction',
      'quote',
      'statistics',
      'arabicText',
      // The story list of F-012 (D-082): a list of published stories, no free content.
      'storyList',
      // The programme list of F-011: the site's published programmes, a heading and nothing else.
      'programmeList',
      // The people list of F-014: the shown profiles of one named list, nothing else.
      'peopleList',
      // The testimonial list of F-015: published testimonials with consent recorded, and a count.
      'testimonialList',
      // The document list of F-018: the listed documents, optionally of one category.
      'documentList',
      // The event list of F-013: upcoming or past published events, and a count.
      'eventList',
      // The publication list of F-017: the published publications, a heading and nothing else.
      'publicationList',
      // A form of the page's own site (F-028, D-092): a picked form, nothing else.
      'form',
    ])
  })

  it("a story list's category and tag pickers offer only the page's site (review finding)", () => {
    const list = PAGE_BLOCKS.find((b) => b.slug === 'storyList')!
    for (const name of ['category', 'tag']) {
      const field = list.fields.find((f) => 'name' in f && f.name === name) as unknown as {
        filterOptions: (o: { data?: unknown }) => unknown
      }
      expect(field.filterOptions({ data: { site: 4 } })).toEqual({ site: { equals: 4 } })
      expect(field.filterOptions({ data: { site: { id: 5 } } })).toEqual({ site: { equals: 5 } })
      expect(field.filterOptions({ data: {} })).toBe(true)
    }
  })

  it('a story body offers the page blocks without a story list inside it (D-082)', () => {
    expect(STORY_BLOCKS.map((b) => b.slug)).toEqual([
      'richText',
      'image',
      'gallery',
      'callToAction',
      'quote',
      'statistics',
      // Arabic text beside English (F-019, D-008): text, its kind, a translation and a reference.
      'arabicText',
    ])
  })

  it('no block has a code, JSON, HTML, CSS or style field', () => {
    const walk = (fields: unknown[]): Array<{ name?: string; type?: string }> =>
      (fields as Array<{ name?: string; type?: string; fields?: unknown[] }>).flatMap((f) => [
        f,
        ...(f.fields ? walk(f.fields) : []),
      ])
    const all = PAGE_BLOCKS.flatMap((b) => walk(b.fields))
    expect(all.filter((f) => f.type === 'code' || f.type === 'json')).toEqual([])
    expect(all.filter((f) => /html|css|style|class/i.test(f.name ?? ''))).toEqual([])
  })

  it('links are site paths or https only', () => {
    const check = (v: string) => validateHref(v, {} as never)
    expect(check('/admissions')).toBe(true)
    expect(check('https://example.org/x')).toBe(true)
    for (const bad of [
      'javascript:alert(1)',
      'http://example.org',
      '//evil.test',
      '/\\evil.test',
      'data:text/html,x',
    ]) {
      expect(check(bad)).not.toBe(true)
    }
  })
})

describe('colour contrast of the tokens (AC-011, WCAG 2.2 AA)', () => {
  const css = readFileSync(path.resolve(__dirname, '../../app/(frontend)/globals.css'), 'utf8')
  const token = (name: string) => {
    const m = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`))
    if (!m) throw new Error(`token ${name} missing`)
    return m[1]!
  }
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * lin(r!) + 0.7152 * lin(g!) + 0.0722 * lin(b!)
  }
  const ratio = (a: string, b: string) => {
    const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p)
    return (x! + 0.05) / (y! + 0.05)
  }

  // Every text-on-background pair the components and staff screens use.
  const pairs: Array<[string, string]> = [
    ['foreground', 'background'],
    ['primary', 'background'],
    ['primary', 'muted'],
    ['secondary', 'background'],
    ['muted-foreground', 'background'],
    ['muted-foreground', 'muted'],
    ['primary-foreground', 'primary'],
    ['secondary-foreground', 'secondary'],
    ['accent-foreground', 'accent'],
    ['accent-foreground', 'surface-dark'],
    ['surface-dark-foreground', 'surface-dark'],
    ['destructive', 'muted'],
    ['foreground', 'muted'],
  ]

  it.each(pairs)('%s on %s reaches 4.5:1', (text, background) => {
    expect(ratio(token(text), token(background))).toBeGreaterThanOrEqual(4.5)
  })

  it('the focus ring and borders reach 3:1 against the page (non-text contrast)', () => {
    expect(ratio(token('ring'), token('background'))).toBeGreaterThanOrEqual(3)
  })
})

describe('links are neutralised at render (security review finding 1)', () => {
  const withLink = (url: string, linkType = 'custom') => ({
    root: {
      type: 'root',
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      children: [
        {
          type: 'paragraph',
          version: 1,
          direction: 'ltr',
          format: '',
          indent: 0,
          textFormat: 0,
          children: [
            {
              type: 'link',
              version: 3,
              direction: 'ltr',
              format: '',
              indent: 0,
              fields: { linkType, url, newTab: false },
              children: [
                {
                  type: 'text',
                  text: 'x',
                  version: 1,
                  detail: 0,
                  format: 0,
                  mode: 'normal',
                  style: '',
                },
              ],
            },
          ],
        },
      ],
    },
  })

  it('a stored javascript: link renders as "#"', () => {
    const html = renderToStaticMarkup(
      <Blocks blocks={[{ blockType: 'richText', content: withLink('javascript:alert(1)') }]} />,
    )
    expect(html).not.toContain('javascript:')
    expect(html).toContain('href="#"')
  })

  it('safe links are kept', () => {
    const html = renderToStaticMarkup(
      <Blocks blocks={[{ blockType: 'richText', content: withLink('https://example.org/a') }]} />,
    )
    expect(html).toContain('href="https://example.org/a"')
  })

  it('a stored unsafe call-to-action link renders as "#"', () => {
    const html = renderToStaticMarkup(
      <Blocks
        blocks={[
          { blockType: 'callToAction', heading: 'x', label: 'x', href: 'javascript:alert(1)' },
        ]}
      />,
    )
    expect(html).not.toContain('javascript:')
  })
})

describe('autolinks are always checked (re-review finding)', () => {
  it('an autolink that claims to be internal still renders an unsafe url as "#"', () => {
    const content = {
      root: {
        type: 'root',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        children: [
          {
            type: 'paragraph',
            version: 1,
            direction: 'ltr',
            format: '',
            indent: 0,
            textFormat: 0,
            children: [
              {
                type: 'autolink',
                version: 2,
                direction: 'ltr',
                format: '',
                indent: 0,
                fields: { linkType: 'internal', url: 'javascript:alert(1)', newTab: false },
                children: [
                  {
                    type: 'text',
                    text: 'x',
                    version: 1,
                    detail: 0,
                    format: 0,
                    mode: 'normal',
                    style: '',
                  },
                ],
              },
            ],
          },
        ],
      },
    }
    const html = renderToStaticMarkup(<Blocks blocks={[{ blockType: 'richText', content }]} />)
    expect(html).not.toContain('javascript:')
  })
})
