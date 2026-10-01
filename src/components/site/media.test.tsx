// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-01T08:30Z | Version: 1
// The media library's rules and rendering (F-020, D-086, R-080, AC-024; U-083's recommendation):
// which images the public may see, which alternative text is real, the publish refusal, and that
// a page renders only the images the public's read returned. Tests src/modules/cms/media.ts and
// src/components/site/media.tsx with the image and gallery blocks of blocks.tsx.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import {
  isPublicMedia,
  mediaIdsOf,
  mediaIssue,
  publishRefusal,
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
  it('only checked ones, and a student image only with a consent reference', () => {
    expect(isPublicMedia({ id: 1, showsStudent: 'no' })).toBe(true)
    expect(isPublicMedia(ready)).toBe(true)
    expect(isPublicMedia({ id: 1, showsStudent: 'yes' })).toBe(false)
    expect(isPublicMedia({ id: 1, showsStudent: 'yes', consentReference: '  ' })).toBe(false)
    expect(isPublicMedia({ id: 1, showsStudent: 'unchecked' })).toBe(false)
    expect(isPublicMedia({ id: 1 })).toBe(false)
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

describe('publishing with images (AC-024, U-083)', () => {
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

  it('refuses with what is wrong and which images, and says nothing when all are ready', () => {
    expect(publishRefusal([])).toBeNull()
    expect(
      publishRefusal([
        { id: 4, issue: 'no-alt' },
        { id: 5, issue: 'no-alt' },
        { id: 7, issue: 'not-checked' },
      ]),
    ).toBe(
      'This cannot be published yet: images 4, 5 have no alternative text (or the decorative mark); image 7 is not yet checked for whether it shows a student. Fix them in the media library.',
    )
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
