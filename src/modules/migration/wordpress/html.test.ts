// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T10:00Z | Version: 1
// Unit tests for the allow-list HTML reader (F-032 slice A, D-073; AC-044; migration-plan.md 7.5).
// Every fixture is synthetic markup shaped like the builders' output, never real site content.
import { describe, expect, it } from 'vitest'

import {
  decodeEntities,
  htmlToBlocks,
  htmlToText,
  imageRefFromUrl,
  instagramFromEmbed,
  safeHref,
  tokenize,
  videoFromUrl,
} from './html'
import { ReadContext } from './types'

const read = (html: string) => {
  const ctx = new ReadContext()
  return { blocks: htmlToBlocks(html, ctx), ctx }
}

describe('htmlToBlocks', () => {
  it('keeps text and structure and drops classes, inline style and wrappers', () => {
    const { blocks } = read(
      '<div class="x-text" style="color:red"><h3 style="font-size:9px">Our <span class="a">School</span></h3>' +
        '<p>First <strong>bold</strong> and <em>soft</em>.</p></div>',
    )
    expect(blocks).toEqual([
      { kind: 'heading', level: 3, children: [{ text: 'Our School' }] },
      {
        kind: 'paragraph',
        children: [
          { text: 'First ' },
          { text: 'bold', bold: true },
          { text: ' and ' },
          { text: 'soft', italic: true },
          { text: '.' },
        ],
      },
    ])
    expect(JSON.stringify(blocks)).not.toMatch(/style|class|x-text/)
  })

  it('re-levels headings so the page title stays the only h1 (AC-010)', () => {
    const { blocks } = read('<h1>A</h1><h2>B</h2><h5>C</h5>')
    expect(blocks.map((b) => (b.kind === 'heading' ? b.level : 0))).toEqual([2, 2, 4])
  })

  it('reads lists, quotes and line breaks', () => {
    const { blocks } = read(
      '<ul><li>One</li><li>Two <b>x</b></li></ul><blockquote>Said</blockquote><p>a<br>b</p>',
    )
    expect(blocks).toEqual([
      {
        kind: 'list',
        ordered: false,
        items: [[{ text: 'One' }], [{ text: 'Two ' }, { text: 'x', bold: true }]],
      },
      { kind: 'quote', children: [{ text: 'Said' }] },
      { kind: 'paragraph', children: [{ text: 'a\nb' }] },
    ])
  })

  it('keeps safe links only', () => {
    const { blocks } = read(
      '<p><a href="https://example.org/x">ok</a> <a href="javascript:alert(1)">bad</a> <a href="/en/about/">rel</a> <a href="#top">anchor</a></p>',
    )
    const [p] = blocks
    expect(p).toEqual({
      kind: 'paragraph',
      children: [
        { text: 'ok', href: 'https://example.org/x' },
        { text: ' bad ' },
        { text: 'rel', href: '/en/about/' },
        { text: ' anchor' },
      ],
    })
  })

  it('removes scripts, styles and foreign iframes, flagging them, and keeps YouTube as a video', () => {
    const { blocks, ctx } = read(
      '<p>Before</p><script>var x = "<p>not text</p>"</script><style>p{}</style>' +
        '<iframe src="https://maps.example.com/embed"></iframe><iframe src="https://www.youtube.com/embed/abcDEF12345"></iframe><p>After</p>',
    )
    expect(blocks).toEqual([
      { kind: 'paragraph', children: [{ text: 'Before' }] },
      { kind: 'video', provider: 'youtube', videoId: 'abcDEF12345' },
      { kind: 'paragraph', children: [{ text: 'After' }] },
    ])
    expect(ctx.flags.map((f) => f.code).sort()).toEqual(['iframe-removed', 'script-removed'])
  })

  it('removes stray builder shortcodes and flags each by name', () => {
    const { blocks, ctx } = read('<p>[x_button href="/"]Go[/x_button] and [the rest]</p>')
    expect(blocks).toEqual([{ kind: 'paragraph', children: [{ text: 'Go and [the rest]' }] }])
    expect(ctx.flags).toEqual([{ code: 'unknown-shortcode', detail: 'x_button' }])
  })

  it('marks mostly Arabic text as right-to-left Arabic (D-024, AC-023)', () => {
    const { blocks } = read('<p>بسم الله الرحمن الرحيم</p><p>Iman means faith, إيمان</p>')
    expect(blocks[0]).toMatchObject({ kind: 'paragraph', lang: 'ar' })
    expect(blocks[1]).not.toHaveProperty('lang')
  })

  it('reads images by attachment class first, then by uploads path', () => {
    const { blocks } = read(
      '<img class="alignnone wp-image-42" src="https://example.org/wp-content/uploads/2020/01/a-300x200.jpg" alt=" A cat ">' +
        '<img src="https://example.org/wp-content/uploads/2021/02/b%20c.png">' +
        '<img src="https://cdn.example.net/other.png">',
    )
    expect(blocks).toEqual([
      { kind: 'image', image: { attachmentId: 42 }, alt: 'A cat' },
      { kind: 'image', image: { path: 'uploads/2021/02/b c.png' } },
    ])
  })

  it('flags theme demo text without removing it', () => {
    const { blocks, ctx } = read('<h1>Short and Sweet Headlines are Best!</h1>')
    expect(blocks).toHaveLength(1)
    expect(ctx.flags).toEqual([{ code: 'demo-text' }])
  })

  it('flags an unfilled placeholder title, even when it arrives escaped', () => {
    const { ctx } = read('<p>&lt;TITLE WILL GO HERE&gt;</p>')
    expect(ctx.flags).toEqual([{ code: 'demo-text' }])
  })

  it('splits plain editor text on blank lines, as WordPress does', () => {
    const { blocks } = read('First line\nsame para\n\nSecond para')
    expect(blocks).toEqual([
      { kind: 'paragraph', children: [{ text: 'First line\nsame para' }] },
      { kind: 'paragraph', children: [{ text: 'Second para' }] },
    ])
  })

  it('survives broken markup without letting tags through as text', () => {
    const { blocks } = read('<p>Open <b>bold <i>both</p><div>next < 5 and > 3</div><p')
    const text = JSON.stringify(blocks)
    expect(text).not.toMatch(/<p|<b|<i/)
    // Bold and italic left open in the first paragraph end with it.
    expect(blocks[1]).toEqual({ kind: 'paragraph', children: [{ text: 'next < 5 and > 3' }] })
    expect(blocks).toHaveLength(2)
  })
})

describe('helpers', () => {
  it('decodes the direction marks the Arabic text uses', () => {
    expect(decodeEntities('&rlm;&lrm;')).toBe('‏‎')
  })

  it('decodes named and numeric entities and leaves unknown ones', () => {
    expect(decodeEntities('&amp;&#8217;&#x2014;&nbsp;&bogus;')).toBe('&’— &bogus;')
  })

  it('tokenizes attributes in all three quoting styles', () => {
    expect(tokenize(`<a href="x" title='y' data-z=w>`)).toEqual([
      {
        type: 'open',
        name: 'a',
        attrs: { href: 'x', title: 'y', 'data-z': 'w' },
        selfClosing: false,
      },
    ])
  })

  it('reads YouTube and Vimeo ids and rejects other hosts', () => {
    expect(videoFromUrl('https://youtu.be/abcDEF12345')).toEqual({
      provider: 'youtube',
      videoId: 'abcDEF12345',
    })
    expect(videoFromUrl('https://www.youtube.com/watch?v=abcDEF12345&t=1')).toEqual({
      provider: 'youtube',
      videoId: 'abcDEF12345',
    })
    expect(videoFromUrl('https://player.vimeo.com/video/123456')).toEqual({
      provider: 'vimeo',
      videoId: '123456',
    })
    expect(videoFromUrl('https://www.instagram.com/reel/abc/')).toBeUndefined()
  })

  it('finds an Instagram reel or post and rebuilds its address from the id alone (D-096)', () => {
    expect(
      instagramFromEmbed(
        '<blockquote data-instgrm-permalink="https://instagram.com/reel/Cx1Ab2Cd3E/?igsh=x">',
      ),
    ).toBe('https://www.instagram.com/reel/Cx1Ab2Cd3E/')
    expect(instagramFromEmbed('https://www.instagram.com/P/AbCdE12345/embed')).toBe(
      'https://www.instagram.com/p/AbCdE12345/',
    )
    // Not Instagram, a profile rather than a post, or an id too short to be one: nothing.
    expect(
      instagramFromEmbed('https://evil.example/instagram.com/reel/Cx1Ab2Cd3E/'),
    ).toBeUndefined()
    expect(instagramFromEmbed('https://www.instagram.com/imanacademy/')).toBeUndefined()
    expect(instagramFromEmbed('https://www.instagram.com/reel/x/embed')).toBeUndefined()
    expect(instagramFromEmbed(undefined)).toBeUndefined()
  })

  it('turns an Instagram iframe into a link card, not a removed iframe (D-096)', () => {
    const ctx = new ReadContext()
    expect(
      htmlToBlocks('<iframe src="https://www.instagram.com/reel/Cx1Ab2Cd3E/embed"></iframe>', ctx),
    ).toEqual([{ kind: 'instagram', url: 'https://www.instagram.com/reel/Cx1Ab2Cd3E/' }])
    expect(ctx.flags).toEqual([])
  })

  it('accepts only http(s), mailto, tel and site-relative links', () => {
    expect(safeHref('mailto:a@example.org')).toBe('mailto:a@example.org')
    expect(safeHref('//evil.example')).toBeUndefined()
    expect(safeHref('data:text/html,x')).toBeUndefined()
  })

  it('names gallery folders as well as uploads', () => {
    expect(imageRefFromUrl('https://example.org/wp-content/gallery/sports/x.jpg')).toEqual({
      path: 'gallery/sports/x.jpg',
    })
    expect(imageRefFromUrl('https://example.org/wp-content/themes/pro/x.jpg')).toBeUndefined()
  })

  it('gives one line of text for titles', () => {
    expect(htmlToText('<p>Hello</p><p><b>world</b></p>', new ReadContext())).toBe('Hello world')
  })
})

describe('review fixes (slice A review)', () => {
  it('flags a nested list and an image inside a list instead of reshaping them silently', () => {
    const nested = read('<ul><li>A<ul><li>B</li></ul></li></ul>')
    expect(nested.ctx.flags).toEqual([{ code: 'flattened-list', detail: 'nested' }])
    const withImage = read('<ul><li>Before <img class="wp-image-3"> after</li></ul>')
    expect(withImage.ctx.flags).toEqual([{ code: 'flattened-list', detail: 'image' }])
  })

  it('rejects backslash variants of protocol-relative links', () => {
    const backslash = String.fromCharCode(92)
    expect(safeHref(`/${backslash}evil.example`)).toBeUndefined()
    expect(safeHref(`/${backslash}/evil.example`)).toBeUndefined()
    expect(safeHref('/en/about/')).toBe('/en/about/')
  })
})
