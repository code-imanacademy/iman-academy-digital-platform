// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T10:00Z | Version: 1
// The allow-list HTML reader of the WordPress import (F-032 slice A, D-073; migration-plan.md
// section 7.5; AC-044). It reads the small HTML fragments the page builders store and keeps only
// text, headings, paragraphs, lists, quotes, links, emphasis, images and YouTube or Vimeo embeds.
// Everything else (classes, inline style, scripts, forms, unknown tags) is dropped. Its output is
// structured data, never HTML, so a parsing mistake can lose or garble text but cannot let markup
// through. No third-party parser is used, so the change adds no dependency (DEPENDENCY gate N/A).
import type { Block, ImageRef, Inline } from './types'
import { ReadContext } from './types'

type Token =
  | { type: 'open'; name: string; attrs: Record<string, string>; selfClosing: boolean }
  | { type: 'close'; name: string }
  | { type: 'text'; text: string }

const VOID = new Set(['br', 'img', 'hr', 'input', 'meta', 'link', 'source', 'wbr', 'area', 'col'])
/** Elements whose content is never read as text. */
const OPAQUE = new Set([
  'script',
  'style',
  'iframe',
  'noscript',
  'template',
  'svg',
  'object',
  'video',
  'audio',
  'textarea',
  'select',
])
const BREAKS = new Set([
  'p',
  'div',
  'section',
  'article',
  'aside',
  'header',
  'footer',
  'nav',
  'main',
  'figure',
  'figcaption',
  'table',
  'thead',
  'tbody',
  'tr',
  'td',
  'th',
  'center',
  'address',
  'pre',
  'dl',
  'dt',
  'dd',
  'hr',
  'form',
])

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  // Direction and joining marks: the Arabic text of the site uses them (2026-09-24 package).
  rlm: '‏',
  lrm: '‎',
  zwj: '‍',
  zwnj: '‌',
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  hellip: '…',
  copy: '©',
  reg: '®',
  trade: '™',
  bull: '•',
  middot: '·',
  laquo: '«',
  raquo: '»',
  times: '×',
}

export function decodeEntities(s: string): string {
  return s.replace(/&(#[xX][0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (whole, e: string) => {
    if (e.startsWith('#')) {
      const cp = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
      return Number.isFinite(cp) && cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : whole
    }
    return NAMED_ENTITIES[e.toLowerCase()] ?? whole
  })
}

const TAG =
  /<(\/?)([a-zA-Z][\w:-]*)((?:\s+[^\s"'>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*)\s*(\/?)>/y
const ATTR = /([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g

function parseAttrs(s: string): Record<string, string> {
  const attrs: Record<string, string> = {}
  for (const m of s.matchAll(ATTR))
    attrs[m[1]!.toLowerCase()] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? '')
  return attrs
}

export function tokenize(html: string): Token[] {
  const out: Token[] = []
  const lower = html.toLowerCase()
  let i = 0
  while (i < html.length) {
    const lt = html.indexOf('<', i)
    if (lt === -1) {
      out.push({ type: 'text', text: decodeEntities(html.slice(i)) })
      break
    }
    if (lt > i) out.push({ type: 'text', text: decodeEntities(html.slice(i, lt)) })
    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4)
      i = end === -1 ? html.length : end + 3
      continue
    }
    TAG.lastIndex = lt
    const m = TAG.exec(html)
    if (!m) {
      // A declaration, or a truncated or malformed tag: dropped, never kept as text.
      if (/[!?/a-zA-Z]/.test(html[lt + 1] ?? '')) {
        const end = html.indexOf('>', lt)
        i = end === -1 ? html.length : end + 1
      } else {
        out.push({ type: 'text', text: '<' })
        i = lt + 1
      }
      continue
    }
    const name = m[2]!.toLowerCase()
    i = lt + m[0].length
    if (m[1]) {
      out.push({ type: 'close', name })
      continue
    }
    const selfClosing = m[4] === '/' || VOID.has(name)
    out.push({ type: 'open', name, attrs: parseAttrs(m[3] ?? ''), selfClosing })
    if (OPAQUE.has(name) && !selfClosing) {
      // Skip the element's content whole, including any nested markup.
      const close = lower.indexOf(`</${name}`, i)
      const end = close === -1 ? -1 : html.indexOf('>', close)
      i = end === -1 ? html.length : end + 1
      out.push({ type: 'close', name })
    }
  }
  return out
}

export function safeHref(href: string | undefined): string | undefined {
  const h = href?.trim()
  if (!h) return undefined
  if (/^(https?:|mailto:|tel:)/i.test(h)) return h
  // Browsers read a backslash as a slash, so "/\host" is as protocol-relative as "//host".
  if (h.startsWith('/') && !h.startsWith('//') && !h.includes('\\')) return h
  return undefined
}

/** A YouTube or Vimeo video id from an embed or watch URL. */
export function videoFromUrl(
  url: string | undefined,
): { provider: 'youtube' | 'vimeo'; videoId: string } | undefined {
  if (!url) return undefined
  const yt =
    /(?:youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?(?:[^"'\s]*&)?v=|shorts\/)|youtu\.be\/)([\w-]{6,})/i.exec(
      url,
    )
  if (yt) return { provider: 'youtube', videoId: yt[1]! }
  const vimeo = /vimeo\.com\/(?:video\/)?(\d+)/i.exec(url)
  if (vimeo) return { provider: 'vimeo', videoId: vimeo[1]! }
  return undefined
}

/**
 * The address of an Instagram reel or post in an embed code or URL, rebuilt from its kind and id
 * alone, so no tracking query or other text of the source survives (D-096). Undefined if none.
 */
export function instagramFromEmbed(embed: string | undefined): string | undefined {
  const m = /https?:\/\/(?:www\.)?instagram\.com\/(reel|p|tv)\/([A-Za-z0-9_-]{5,40})/i.exec(
    embed ?? '',
  )
  return m ? `https://www.instagram.com/${m[1]!.toLowerCase()}/${m[2]!}/` : undefined
}

/** An image named by URL: only files under wp-content/uploads or the gallery folders count. */
export function imageRefFromUrl(url: string | undefined): ImageRef | undefined {
  const m = /\/wp-content\/((?:uploads|gallery|gallery-old)\/[^?#"'\s]+)/i.exec(url ?? '')
  if (!m) return undefined
  let path = m[1]!
  try {
    path = decodeURIComponent(path)
  } catch {
    // keep the raw path
  }
  return { path }
}

function imageRefFromImg(attrs: Record<string, string>): ImageRef | undefined {
  const id = /\bwp-image-(\d+)\b/.exec(attrs.class ?? '')
  if (id) return { attachmentId: Number(id[1]) }
  return imageRefFromUrl(attrs.src)
}

/**
 * Theme demo text and unfilled placeholders left on the live site (audit-2026-09-23 section 5.4,
 * and one placeholder title found by the slice A dry run). Matched, flagged, kept.
 */
const DEMO_TEXT = [
  /short and sweet headlines are best/i,
  /GDST Senior School/i,
  /students with agile minds/i,
  /TITLE WILL GO HERE/i,
]

/** Builder shortcodes that can survive inside stored HTML. They are removed, and each is flagged. */
const STRAY_SHORTCODE =
  /\[\/?((?:x_|cs_|fusion_|vc_|et_pb_)[\w-]*|rev_slider|layerslider|contact-form-7|caption|gallery|embed)\b[^\]]*\]/gi

const ARABIC = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/g
const LETTER = /\p{L}/gu

export function isMostlyArabic(text: string): boolean {
  const letters = text.match(LETTER)?.length ?? 0
  return letters > 0 && (text.match(ARABIC)?.length ?? 0) / letters > 0.5
}

export function inlineText(children: Inline[]): string {
  return children.map((c) => c.text).join('')
}

function sameMarks(a: Inline, b: Inline): boolean {
  return a.bold === b.bold && a.italic === b.italic && a.href === b.href
}

/** Trims the run, drops empty pieces and merges neighbours that carry the same marks. */
function normalise(run: Inline[]): Inline[] {
  const out: Inline[] = []
  for (const piece of run) {
    const prev = out[out.length - 1]
    if (prev && sameMarks(prev, piece)) prev.text += piece.text
    else out.push({ ...piece })
  }
  for (const piece of out) piece.text = piece.text.replace(/ *\n */g, '\n').replace(/ {2,}/g, ' ')
  // Collapse a space that straddles two pieces.
  for (let k = 1; k < out.length; k++) {
    if (out[k - 1]!.text.endsWith(' ') && out[k]!.text.startsWith(' '))
      out[k]!.text = out[k]!.text.slice(1)
  }
  if (out[0]) out[0].text = out[0].text.replace(/^\s+/, '')
  const last = out[out.length - 1]
  if (last) last.text = last.text.replace(/\s+$/, '')
  return out.filter((p) => p.text.length > 0)
}

function headingLevel(name: string): 2 | 3 | 4 {
  const n = Number(name.slice(1))
  return n <= 2 ? 2 : n === 3 ? 3 : 4
}

class BlockWriter {
  readonly blocks: Block[] = []
  private run: Inline[] = []
  private bold = 0
  private italic = 0
  private hrefs: (string | undefined)[] = []
  private heading: 2 | 3 | 4 | undefined
  private quote = 0
  private list: { ordered: boolean; items: Inline[][] } | undefined
  private listDepth = 0
  /** The inline marks in force when each open block began, so broken markup cannot leak past it. */
  private scopes: { name: string; bold: number; italic: number; hrefs: number }[] = []

  constructor(private readonly ctx: ReadContext) {}

  private isBlock(name: string): boolean {
    return /^h\d$/.test(name) || BREAKS.has(name) || ['ul', 'ol', 'li', 'blockquote'].includes(name)
  }

  text(raw: string): void {
    const text = raw.replace(/\s+/g, ' ')
    if (!text) return
    const piece: Inline = { text }
    if (this.bold > 0) piece.bold = true
    if (this.italic > 0) piece.italic = true
    for (let k = this.hrefs.length - 1; k >= 0; k--) {
      const href = this.hrefs[k]
      if (href) {
        piece.href = href
        break
      }
    }
    this.run.push(piece)
  }

  lineBreak(): void {
    this.run.push({ text: '\n' })
  }

  flush(): void {
    const children = normalise(this.run)
    this.run = []
    if (children.length === 0) return
    const text = inlineText(children)
    if (DEMO_TEXT.some((re) => re.test(text))) this.ctx.flag('demo-text')
    const lang = isMostlyArabic(text) ? { lang: 'ar' as const } : {}
    if (this.list) {
      if (this.list.items.length === 0) this.list.items.push([])
      const item = this.list.items[this.list.items.length - 1]!
      if (item.length > 0) item.push({ text: ' ' })
      item.push(...children)
    } else if (this.heading) {
      this.blocks.push({ kind: 'heading', level: this.heading, ...lang, children })
    } else if (this.quote > 0) {
      this.blocks.push({ kind: 'quote', children })
    } else {
      this.blocks.push({ kind: 'paragraph', ...lang, children })
    }
  }

  open(name: string, attrs: Record<string, string>): void {
    if (this.isBlock(name) && !VOID.has(name)) {
      this.scopes.push({ name, bold: this.bold, italic: this.italic, hrefs: this.hrefs.length })
    }
    if (/^h\d$/.test(name)) {
      this.flush()
      this.heading = headingLevel(name)
    } else if (name === 'ul' || name === 'ol') {
      this.flush()
      // The block model has flat lists only: a nested list joins its parent, and a person checks it.
      if (this.listDepth > 0) this.ctx.flag('flattened-list', 'nested')
      if (this.listDepth++ === 0) this.list = { ordered: name === 'ol', items: [] }
    } else if (name === 'li') {
      this.flush()
      this.list?.items.push([])
    } else if (name === 'blockquote') {
      this.flush()
      this.quote++
    } else if (name === 'a') {
      this.hrefs.push(safeHref(attrs.href))
    } else if (name === 'strong' || name === 'b') {
      this.bold++
    } else if (name === 'em' || name === 'i') {
      this.italic++
    } else if (name === 'br') {
      this.lineBreak()
    } else if (name === 'img') {
      this.flush()
      if (this.list) this.ctx.flag('flattened-list', 'image')
      const image = imageRefFromImg(attrs)
      if (!image) {
        this.ctx.flag('unresolved-image', 'img')
        return
      }
      const alt = attrs.alt?.trim()
      this.blocks.push(alt ? { kind: 'image', image, alt } : { kind: 'image', image })
    } else if (name === 'iframe') {
      this.flush()
      const video = videoFromUrl(attrs.src)
      const instagram = video ? undefined : instagramFromEmbed(attrs.src)
      if (video) this.blocks.push({ kind: 'video', ...video })
      else if (instagram) this.blocks.push({ kind: 'instagram', url: instagram })
      else this.ctx.flag('iframe-removed')
    } else if (name === 'script') {
      this.ctx.flag('script-removed')
    } else if (name === 'video' || name === 'object') {
      this.ctx.flag('unsupported-video', name)
    } else if (BREAKS.has(name)) {
      this.flush()
    }
  }

  close(name: string): void {
    this.closeBlock(name)
    const k = this.isBlock(name) ? this.scopes.map((s) => s.name).lastIndexOf(name) : -1
    if (k >= 0) {
      const scope = this.scopes[k]!
      this.bold = scope.bold
      this.italic = scope.italic
      this.hrefs.length = scope.hrefs
      this.scopes.length = k
    }
  }

  private closeBlock(name: string): void {
    if (/^h\d$/.test(name)) {
      this.flush()
      this.heading = undefined
    } else if (name === 'ul' || name === 'ol') {
      this.flush()
      if (this.listDepth > 0 && --this.listDepth === 0 && this.list) {
        const items = this.list.items.map(normalise).filter((it) => it.length > 0)
        if (items.length > 0) this.blocks.push({ kind: 'list', ordered: this.list.ordered, items })
        this.list = undefined
      }
    } else if (name === 'li') {
      this.flush()
    } else if (name === 'blockquote') {
      this.flush()
      this.quote = Math.max(0, this.quote - 1)
    } else if (name === 'a') {
      this.hrefs.pop()
    } else if (name === 'strong' || name === 'b') {
      this.bold = Math.max(0, this.bold - 1)
    } else if (name === 'em' || name === 'i') {
      this.italic = Math.max(0, this.italic - 1)
    } else if (BREAKS.has(name)) {
      this.flush()
    }
  }

  finish(): Block[] {
    this.flush()
    if (this.list) {
      this.listDepth = 1
      this.close('ul')
    }
    return this.blocks
  }
}

/** Removes stray builder shortcodes from stored HTML, flagging each by name. */
export function stripShortcodes(html: string, ctx: ReadContext): string {
  return html.replace(STRAY_SHORTCODE, (_whole, name: string) => {
    ctx.flag('unknown-shortcode', name.toLowerCase())
    return ''
  })
}

/**
 * Turns an HTML fragment into blocks. Plain text with blank lines but no paragraph tags (the
 * standard WordPress editor) is split into paragraphs first, as WordPress itself does on display.
 */
export function htmlToBlocks(html: string, ctx: ReadContext): Block[] {
  let source = stripShortcodes(html, ctx)
  if (!/<(p|div|h\d|ul|ol|table|blockquote)\b/i.test(source) && /\n\s*\n/.test(source)) {
    source = source
      .split(/\n\s*\n/)
      .map((para) => `<p>${para.replace(/\n/g, '<br>')}</p>`)
      .join('')
  }
  const writer = new BlockWriter(ctx)
  for (const token of tokenize(source)) {
    if (token.type === 'text') writer.text(token.text)
    else if (token.type === 'open') {
      writer.open(token.name, token.attrs)
      if (token.selfClosing && token.name !== 'br' && token.name !== 'img') writer.close(token.name)
    } else writer.close(token.name)
  }
  return writer.finish()
}

/** The plain text of an HTML fragment on one line, for titles, labels and headings. */
export function htmlToText(html: string, ctx: ReadContext): string {
  const parts: string[] = []
  for (const block of htmlToBlocks(html, ctx)) {
    if (block.kind === 'heading' || block.kind === 'paragraph' || block.kind === 'quote')
      parts.push(inlineText(block.children))
    else if (block.kind === 'list') parts.push(block.items.map(inlineText).join(' '))
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim()
}
