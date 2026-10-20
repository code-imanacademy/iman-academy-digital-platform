// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-01T08:30Z | Version: 2 (2026-10-01T12:10Z: ready means alt text too; no publish refusal, D-089)
// The media library's rules and rendering (F-020, D-086, R-080, AC-024; U-083's recommendation):
// which images the public may see, which alternative text is real, and that
// a page renders only the images the public's read returned. Tests src/modules/cms/media.ts and
// src/components/site/media.tsx with the image and gallery blocks of blocks.tsx.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import {
  ASSUMED_ALT,
  ASSUMED_CONSENT,
  assumedConsentAllowed,
  isPublicMedia,
  mediaIdsOf,
  mediaIssue,
  publicMedia,
  realAltText,
} from '../../modules/cms/media'
import { Blocks } from './blocks'
import { visibleMedia } from './media'

const ready = {
  id: 1,
  alt: 'Pupils planting trees',
  showsStudent: 'yes',
  consentReference: 'Photo consent v2, 2026-09-01',
}

describe('which images the public may see (D-086, D-047)', () => {
  it('only checked ones with alternative text, a student image only with a consent reference', () => {
    expect(isPublicMedia({ id: 1, alt: 'A field', showsStudent: 'no' })).toBe(true)
    expect(isPublicMedia({ id: 1, decorative: true, showsStudent: 'no' })).toBe(true)
    // Checked but not described: not shown until it has alternative text (AC-024, D-089).
    expect(isPublicMedia({ id: 1, showsStudent: 'no' })).toBe(false)
    expect(isPublicMedia(ready)).toBe(true)
    expect(isPublicMedia({ id: 1, showsStudent: 'yes' })).toBe(false)
    expect(isPublicMedia({ id: 1, showsStudent: 'yes', consentReference: '  ' })).toBe(false)
    expect(isPublicMedia({ id: 1, showsStudent: 'unchecked' })).toBe(false)
    expect(isPublicMedia({ id: 1 })).toBe(false)
  })
})

describe('a consent assumed for development (A-062)', () => {
  const assumed = {
    id: 3,
    alt: 'Sports day',
    showsStudent: 'yes',
    consentReference: ASSUMED_CONSENT,
  }

  it('counts only where allowed, and fails closed when not said', () => {
    expect(mediaIssue(assumed)).toBe('no-consent')
    expect(isPublicMedia(assumed)).toBe(false)
    expect(mediaIssue(assumed, true)).toBeNull()
    expect(isPublicMedia({ ...assumed, consentReference: ` ${ASSUMED_CONSENT} ` })).toBe(false)
    // A real consent is unaffected either way.
    expect(isPublicMedia(ready, false)).toBe(true)
  })

  it('is allowed in local development, tests and staging, never in production', () => {
    expect(assumedConsentAllowed({ IADP_ENV: 'local' })).toBe(true)
    expect(assumedConsentAllowed({ IADP_ENV: 'test' })).toBe(true)
    expect(assumedConsentAllowed({ IADP_ENV: 'staging' })).toBe(true)
    expect(assumedConsentAllowed({ IADP_ENV: 'production' })).toBe(false)
    expect(assumedConsentAllowed({ IADP_ENV: 'restore-target' })).toBe(false)
  })

  it('is excluded from the public read in production by the query too', () => {
    const where = JSON.stringify(publicMedia(false))
    expect(where).toContain(JSON.stringify({ consentReference: { not_equals: ASSUMED_CONSENT } }))
    expect(JSON.stringify(publicMedia(true))).not.toContain('not_equals":"Assumed')
  })
})

describe('a description assumed for development (A-066)', () => {
  const described = { id: 4, alt: ASSUMED_ALT, showsStudent: 'no' }

  it('is alternative text only where allowed, and fails closed when not said', () => {
    expect(mediaIssue(described)).toBe('no-alt')
    expect(mediaIssue(described, true)).toBeNull()
    expect(mediaIssue({ ...described, decorative: true })).toBeNull()
  })

  it('is excluded from the public read in production by the query too', () => {
    expect(JSON.stringify(publicMedia(false))).toContain(
      JSON.stringify({ alt: { not_equals: ASSUMED_ALT } }),
    )
    expect(JSON.stringify(publicMedia(true))).not.toContain(ASSUMED_ALT)
  })
})

describe('realAltText', () => {
  it('drops what WordPress fills in for nothing: "Image", file names, camera numbers', () => {
    for (const junk of [
      '',
      '  ',
      'Image',
      'image 3',
      'IMG_2041.jpg',
      'IMG_2041',
      'DSC-0045',
      'WhatsApp Image 2024-03-01 at 10.15.22',
      'photo.png',
      '2024',
      null,
      7,
    ])
      expect(realAltText(junk)).toBeNull()
  })

  it('keeps a description, tidied and at most 200 characters', () => {
    expect(realAltText('  Pupils   at the science fair ')).toBe('Pupils at the science fair')
    expect(realAltText('Imagine Day poster')).toBe('Imagine Day poster')
    expect(realAltText('x'.repeat(300))).toHaveLength(200)
  })
})

describe('what keeps an image from the public (AC-024, D-089)', () => {
  it('names the first thing wrong with an image, or nothing when it is ready', () => {
    expect(mediaIssue(ready)).toBeNull()
    expect(mediaIssue({ id: 2, decorative: true, showsStudent: 'no' })).toBeNull()
    expect(mediaIssue(undefined)).toBe('missing')
    expect(mediaIssue({ id: 2, showsStudent: 'no' })).toBe('no-alt')
    expect(mediaIssue({ id: 2, alt: 'A', showsStudent: 'unchecked' })).toBe('not-checked')
    expect(mediaIssue({ id: 2, alt: 'A', showsStudent: 'yes' })).toBe('no-consent')
  })

  it('finds every image a page or story uses, once each', () => {
    expect(
      mediaIdsOf({
        layout: [
          { blockType: 'richText' },
          { blockType: 'image', image: 3 },
          { blockType: 'gallery', images: [4, { id: 3 }, 5] },
        ],
        featuredImage: { id: 6 },
      }),
    ).toEqual([3, 4, 5, 6])
    expect(mediaIdsOf({})).toEqual([])
  })
})

describe('rendering images (D-086)', () => {
  const shown = {
    id: 1,
    filename: 'tree day.jpg',
    alt: 'Pupils planting trees',
    width: 800,
    height: 600,
  }

  it('an image the public read did not return (a bare id) renders as nothing', () => {
    expect(visibleMedia(12)).toBeNull()
    expect(visibleMedia(null)).toBeNull()
    expect(
      renderToStaticMarkup(
        <Blocks
          blocks={[
            { blockType: 'image', image: 12, caption: 'Hidden' },
            { blockType: 'gallery', heading: 'Hidden too', images: [12, 13] },
          ]}
        />,
      ),
    ).toBe('')
  })

  it('renders the file from this site with its alternative text, and empty alt if decorative', () => {
    const html = renderToStaticMarkup(
      <Blocks
        blocks={[
          { blockType: 'image', image: shown, caption: 'Tree day' },
          {
            blockType: 'gallery',
            heading: 'Gallery',
            images: [7, { ...shown, id: 2, decorative: true }],
          },
        ]}
      />,
    )
    expect(html).toContain('src="/api/media/file/tree%20day.jpg"')
    expect(html).toContain('alt="Pupils planting trees"')
    expect(html).toContain('<figcaption')
    expect(html).toContain('alt=""')
    expect(html.match(/<img/g)).toHaveLength(2)
    expect(html.match(/<h2/g)).toHaveLength(1)
  })
})

describe('smaller copies by srcset (D-087)', () => {
  it('offers every copy with its width, and the largest copy as src', () => {
    const html = renderToStaticMarkup(
      <Blocks
        blocks={[
          {
            blockType: 'image',
            image: {
              id: 3,
              filename: 'field.png',
              alt: 'A field',
              width: 1000,
              height: 500,
              sizes: {
                card: { filename: 'field-800x400.webp', width: 800 },
                thumbnail: { filename: 'field-400x200.webp', width: 400 },
                medium: { filename: null, width: null },
              },
            },
          },
        ]}
      />,
    )
    expect(html).toContain(
      'srcSet="/api/media/file/field-400x200.webp 400w, /api/media/file/field-800x400.webp 800w"',
    )
    expect(html).toContain('src="/api/media/file/field-800x400.webp"')
    expect(html).toContain('sizes="')
  })

  it('an image too small for copies is served as it is, without srcset', () => {
    const html = renderToStaticMarkup(
      <Blocks
        blocks={[{ blockType: 'image', image: { id: 4, filename: 'icon.png', alt: 'Icon' } }]}
      />,
    )
    expect(html).toContain('src="/api/media/file/icon.png"')
    expect(html).not.toContain('srcSet')
  })
})
