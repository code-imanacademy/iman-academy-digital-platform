// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T10:00Z | Version: 1
// Unit tests for the Cornerstone and Fusion readers (F-032 slice A, D-073; AC-044). The fixtures
// are synthetic trees and shortcodes shaped like the 2026-09-24 package, never its content.
import { describe, expect, it } from 'vitest'

import { readCornerstone } from './cornerstone'
import { parseShortcodes, readFusion } from './fusion'
import { ReadContext } from './types'

const cs = (tree: unknown) => {
  const ctx = new ReadContext()
  return { blocks: readCornerstone(JSON.stringify(tree), ctx), ctx }
}

describe('readCornerstone', () => {
  it('walks layout elements and reads text, headlines and images', () => {
    const { blocks, ctx } = cs([
      {
        _type: 'section',
        bg_lower_image: '7:full',
        _modules: [
          {
            _type: 'layout-row',
            _modules: [
              { _type: 'headline', text_tag: 'h1', text_content: 'Welcome', text_font_size: '3em' },
              { _type: 'text', text_content: '<p>Body text</p>' },
              { _type: 'image', image_src: '12:full' },
              { _type: 'line' },
            ],
          },
        ],
      },
    ])
    expect(blocks).toEqual([
      { kind: 'heading', level: 2, children: [{ text: 'Welcome' }] },
      { kind: 'paragraph', children: [{ text: 'Body text' }] },
      { kind: 'image', image: { attachmentId: 12 } },
    ])
    expect(ctx.backgroundImages).toEqual([{ attachmentId: 7 }])
    expect(ctx.flags).toEqual([])
  })

  it('skips elements hidden at every screen size, and copies shown only at other sizes', () => {
    const { blocks, ctx } = cs([
      { _type: 'text', text_content: 'hidden links', hide_bp: 'xs sm md lg xl' },
      { _type: 'text', text_content: 'Same words', hide_bp: 'xs sm' },
      { _type: 'text', text_content: 'Same words', hide_bp: 'md lg xl' },
      { _type: 'text', text_content: 'Same words' },
    ])
    expect(blocks).toEqual([
      { kind: 'paragraph', children: [{ text: 'Same words' }] },
      { kind: 'paragraph', children: [{ text: 'Same words' }] },
    ])
    expect(ctx.hiddenElements).toBe(1)
    expect(ctx.responsiveDuplicates).toBe(1)
  })

  it('turns accordions and modals into accordion blocks', () => {
    const { blocks } = cs([
      {
        _type: 'accordion',
        _modules: [
          {
            _type: 'accordion-item-elements',
            accordion_item_header_content: 'Q1',
            _modules: [{ _type: 'text', text_content: 'A1' }],
          },
        ],
      },
      {
        _type: 'layout-modal',
        toggle_anchor_text_primary_content: 'Read more',
        _modules: [{ _type: 'text', text_content: 'Inside' }],
      },
    ])
    expect(blocks).toEqual([
      {
        kind: 'accordion',
        items: [{ title: 'Q1', body: [{ kind: 'paragraph', children: [{ text: 'A1' }] }] }],
      },
      {
        kind: 'accordion',
        items: [
          { title: 'Read more', body: [{ kind: 'paragraph', children: [{ text: 'Inside' }] }] },
        ],
      },
    ])
  })

  it('flags what a person must restructure', () => {
    const { ctx } = cs([
      { _type: 'raw-content', raw_content: '<p>raw</p>' },
      { _type: 'map', map_embed_code: '<iframe></iframe>' },
      { _type: 'image', image_src: '{{dc:post:featured_image}}' },
      {
        _type: 'video',
        video_embed_code: '<iframe src="https://www.instagram.com/reel/x/embed"></iframe>',
      },
      { _type: 'mystery-widget' },
    ])
    expect(ctx.flags).toEqual([
      { code: 'raw-content' },
      { code: 'map-embed' },
      { code: 'dynamic-content', detail: 'image' },
      { code: 'unsupported-video', detail: 'instagram' },
      { code: 'unknown-element', detail: 'mystery-widget' },
    ])
  })

  it('turns an embedded Instagram reel into a link card, never an embed (D-096)', () => {
    const { blocks, ctx } = cs([
      {
        _type: 'video',
        video_embed_code:
          '<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/reel/Cx1Ab2Cd3E/?utm_source=ig_embed&amp;utm_campaign=loading"></blockquote><script async src="//www.instagram.com/embed.js"></script>',
      },
    ])
    expect(blocks).toEqual([
      { kind: 'instagram', url: 'https://www.instagram.com/reel/Cx1Ab2Cd3E/' },
    ])
    expect(ctx.flags).toEqual([])
  })

  it('throws on data that is not JSON, so the caller can flag the item', () => {
    expect(() => readCornerstone('{not json', new ReadContext())).toThrow()
  })
})

describe('parseShortcodes', () => {
  it('nests matching shortcodes, keeps self-closing ones and leaves ordinary brackets as text', () => {
    expect(
      parseShortcodes(
        'a [fusion_text x="1"]in [fusion_text]deep[/fusion_text][/fusion_text] [fusion_separator /] [the end]',
      ),
    ).toEqual([
      'a ',
      { name: 'fusion_text', attrs: { x: '1' }, inner: 'in [fusion_text]deep[/fusion_text]' },
      ' ',
      { name: 'fusion_separator', attrs: {} },
      ' [the end]',
    ])
  })
})

describe('readFusion', () => {
  it('reads text, titles, image frames, galleries, checklists and buttons', () => {
    const ctx = new ReadContext()
    const blocks = readFusion(
      '[fusion_builder_container][fusion_builder_row][fusion_builder_column type="1_1"]' +
        '[fusion_title size="1"]About us[/fusion_title]' +
        '[fusion_text]<p>Hello</p>[/fusion_text]' +
        '[fusion_imageframe image_id="31|full" alt="Front gate"]https://example.org/wp-content/uploads/2020/05/g.jpg[/fusion_imageframe]' +
        '[fusion_gallery][fusion_gallery_image image_id="40|full" /][fusion_gallery_image image="https://example.org/wp-content/uploads/2020/05/h.jpg" /][/fusion_gallery]' +
        '[fusion_checklist][fusion_li_item]One[/fusion_li_item][fusion_li_item]Two[/fusion_li_item][/fusion_checklist]' +
        '[fusion_button link="/en/contact/"]Contact[/fusion_button]' +
        '[fusion_separator style_type="none" /]' +
        '[/fusion_builder_column][/fusion_builder_row][/fusion_builder_container]',
      ctx,
    )
    expect(blocks).toEqual([
      { kind: 'heading', level: 2, children: [{ text: 'About us' }] },
      { kind: 'paragraph', children: [{ text: 'Hello' }] },
      { kind: 'image', image: { attachmentId: 31 }, alt: 'Front gate' },
      { kind: 'gallery', images: [{ attachmentId: 40 }, { path: 'uploads/2020/05/h.jpg' }] },
      { kind: 'list', ordered: false, items: [[{ text: 'One' }], [{ text: 'Two' }]] },
      { kind: 'button', label: 'Contact', href: '/en/contact/' },
    ])
    expect(ctx.flags).toEqual([])
  })

  it('flags a shortcode it does not know and still reads what is inside', () => {
    const ctx = new ReadContext()
    const blocks = readFusion('[fusion_tabs][fusion_text]Inner[/fusion_text][/fusion_tabs]', ctx)
    expect(blocks).toEqual([{ kind: 'paragraph', children: [{ text: 'Inner' }] }])
    expect(ctx.flags).toEqual([{ code: 'unknown-shortcode', detail: 'fusion_tabs' }])
  })

  it('reads a YouTube shortcode by id', () => {
    expect(readFusion('[fusion_youtube id="abcDEF12345" /]', new ReadContext())).toEqual([
      { kind: 'video', provider: 'youtube', videoId: 'abcDEF12345' },
    ])
  })

  it('decodes entities in shortcode attributes', () => {
    expect(
      readFusion(
        '[fusion_button link="https://example.org/p?a=1&amp;b=2"]Go[/fusion_button]',
        new ReadContext(),
      ),
    ).toEqual([{ kind: 'button', label: 'Go', href: 'https://example.org/p?a=1&b=2' }])
  })
})

describe('review fixes (slice A review)', () => {
  it('keeps a trailing slash that ends an unquoted attribute, and still reads spaced self-closing tags', () => {
    expect(parseShortcodes('[fusion_button link=http://example.org/]Go[/fusion_button]')).toEqual([
      { name: 'fusion_button', attrs: { link: 'http://example.org/' }, inner: 'Go' },
    ])
    expect(parseShortcodes('[fusion_separator style="x" /]')).toEqual([
      { name: 'fusion_separator', attrs: { style: 'x' } },
    ])
  })

  it('reports an element name that is not builder-shaped as "other"', () => {
    const { ctx } = cs([{ _type: 'Some Free Text <b>' }])
    expect(ctx.flags).toEqual([{ code: 'unknown-element', detail: 'other' }])
  })
})
