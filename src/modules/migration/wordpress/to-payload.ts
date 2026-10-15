// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T09:50Z | Version: 2 (2026-10-01T08:00Z: images and galleries become Image and Gallery blocks, F-020, D-086)
// The neutral blocks of the reader (slice A) as the site's own blocks (F-032 slice B, D-073,
// migration-plan.md section 7.5): Text blocks of structured rich text, with headings h2 to h4,
// paragraphs, lists and quotes only (R-070, AC-014), split where the old page had an image or a
// gallery, which become Image and Gallery blocks (F-020, D-086). An image is named here by its
// media key; the loader turns the key into the record it made. Links follow the rule publishing
// enforces (a path on this site or an https address, src/modules/cms/href.ts): a link to the old
// site becomes its path, sent through the redirect map so it points at the new address directly
// (migration-plan.md 7.4); any other link is dropped and its text kept. Pure.
import { normalizePath } from '../../cms/redirect-rules'
import { realAltText } from '../../cms/media'
import type { Block, ImageRef, Inline } from './types'

/** Why an item's converted body differs from its source. Codes only, like the reader's flags. */
export type ConvertNote =
  | 'image-placed' // an image placed as an Image block, or inside a Gallery block
  | 'image-missing' // an image the package does not hold, or of a refused type (SVG, HEIC)
  | 'link-dropped' // a link that is not a site path or https (http:, mailto:, tel:): text kept
  | 'video-as-link' // a YouTube or Vimeo video, shown as a link until a video block exists
  | 'instagram-as-card' // an Instagram reel or post, a "Watch on Instagram" card (D-096)
  | 'button-as-link'
  | 'accordion-flattened' // accordion items became headings and paragraphs
  | 'date-missing' // no event date and no post date: dated 1 January 1970 until someone sets it
  | 'author-not-imported' // the package holds no author names (D-068): the byline is left empty

export interface ConvertContext {
  /** The old site's host names, whose links become site paths. */
  oldHosts: ReadonlySet<string>
  /** Old path to new path, from the inventory's redirect and merge rows. */
  redirects: ReadonlyMap<string, string>
  notes: Map<ConvertNote, number>
  /** The media key of an image, or null if the import has no file for it (load-plan.ts). */
  mediaKey: (ref: ImageRef) => string | null
  /** Alternative text found beside an image in the old pages, by media key, first one kept. */
  alts: Map<string, string>
}

export function convertContext(
  oldHosts: Iterable<string>,
  redirects: ReadonlyMap<string, string>,
  mediaKey: (ref: ImageRef) => string | null = () => null,
  alts: Map<string, string> = new Map(),
): ConvertContext {
  return { oldHosts: new Set(oldHosts), redirects, notes: new Map(), mediaKey, alts }
}

/** A planned Image or Gallery block: media keys, turned into records by the loader. */
export type PlannedMediaBlock =
  { blockType: 'image'; mediaKey: string } | { blockType: 'gallery'; mediaKeys: string[] }

/** A link card to an Instagram reel or post: a Call to action block, no embed (D-096). */
export type PlannedLinkCard = {
  blockType: 'callToAction'
  heading: string
  label: string
  href: string
}

/** The words of an Instagram card. Staff may change them, and add the reel's image beside it. */
export const INSTAGRAM_CARD = { heading: 'Video on Instagram', label: 'Watch on Instagram' }

const note = (ctx: ConvertContext, code: ConvertNote) =>
  ctx.notes.set(code, (ctx.notes.get(code) ?? 0) + 1)

/** A link as the new site stores it, or null to keep only its text. */
export function rewriteHref(href: string, ctx: ConvertContext): string | null {
  let path: string | null = null
  if (href.startsWith('/') && !href.startsWith('//')) path = href
  else {
    const url = URL.parse(href)
    if (!url) return null
    if (ctx.oldHosts.has(url.hostname.toLowerCase())) path = url.pathname + url.search + url.hash
    else return url.protocol === 'https:' && !url.username && !url.password ? url.toString() : null
  }
  const cut = path.search(/[?#]/)
  const pathOnly = cut === -1 ? path : path.slice(0, cut)
  const rest = cut === -1 ? '' : path.slice(cut)
  const normal = normalizePath(pathOnly)
  if (!normal) return null
  const moved = ctx.redirects.get(normal)
  return (moved ?? normal) + (moved ? '' : rest)
}

type Node = Record<string, unknown>

const base = (direction: 'ltr' | 'rtl' = 'ltr') => ({
  version: 1,
  direction,
  format: '',
  indent: 0,
})

function textNodes(children: Inline[], ctx: ConvertContext): Node[] {
  const out: Node[] = []
  for (const c of children) {
    if (!c.text) continue
    const t: Node = {
      type: 'text',
      text: c.text,
      version: 1,
      detail: 0,
      format: (c.bold ? 1 : 0) | (c.italic ? 2 : 0),
      mode: 'normal',
      style: '',
    }
    if (!c.href) {
      out.push(t)
      continue
    }
    const url = rewriteHref(c.href, ctx)
    if (!url) {
      note(ctx, 'link-dropped')
      out.push(t)
      continue
    }
    out.push({
      type: 'link',
      ...base(),
      version: 3,
      fields: { linkType: 'custom', url, newTab: false },
      children: [t],
    })
  }
  return out
}

const paragraph = (children: Node[], direction: 'ltr' | 'rtl' = 'ltr'): Node => ({
  type: 'paragraph',
  ...base(direction),
  textFormat: 0,
  children,
})

/** The body in order: rich-text nodes, and the image blocks that break them. */
type Piece = { node: Node } | { block: PlannedMediaBlock | PlannedLinkCard }

function keysOf(refs: ImageRef[], ctx: ConvertContext, alt?: string): string[] {
  const keys: string[] = []
  for (const ref of refs) {
    const key = ctx.mediaKey(ref)
    if (!key) {
      note(ctx, 'image-missing')
      continue
    }
    note(ctx, 'image-placed')
    const real = realAltText(alt)
    if (real && !ctx.alts.has(key)) ctx.alts.set(key, real)
    if (!keys.includes(key)) keys.push(key)
  }
  return keys
}

function convert(blocks: Block[], ctx: ConvertContext, pieces: Piece[]): void {
  const out = { push: (node: Node) => pieces.push({ node }) }
  for (const b of blocks) {
    switch (b.kind) {
      case 'heading': {
        const children = textNodes(b.children, ctx)
        if (children.length)
          out.push({
            type: 'heading',
            tag: `h${b.level}`,
            ...base(b.lang === 'ar' ? 'rtl' : 'ltr'),
            children,
          })
        break
      }
      case 'paragraph': {
        const children = textNodes(b.children, ctx)
        if (children.length) out.push(paragraph(children, b.lang === 'ar' ? 'rtl' : 'ltr'))
        break
      }
      case 'quote': {
        const children = textNodes(b.children, ctx)
        if (children.length) out.push({ type: 'quote', ...base(), children })
        break
      }
      case 'list': {
        const items = b.items
          .map((item) => textNodes(item, ctx))
          .filter((children) => children.length)
        if (items.length)
          out.push({
            type: 'list',
            ...base(),
            listType: b.ordered ? 'number' : 'bullet',
            tag: b.ordered ? 'ol' : 'ul',
            start: 1,
            children: items.map((children, i) => ({
              type: 'listitem',
              ...base(),
              value: i + 1,
              children,
            })),
          })
        break
      }
      case 'button': {
        note(ctx, 'button-as-link')
        const children = textNodes([{ text: b.label, ...(b.href ? { href: b.href } : {}) }], ctx)
        if (children.length) out.push(paragraph(children))
        break
      }
      case 'video': {
        note(ctx, 'video-as-link')
        const url =
          b.provider === 'youtube'
            ? `https://www.youtube.com/watch?v=${encodeURIComponent(b.videoId)}`
            : `https://vimeo.com/${encodeURIComponent(b.videoId)}`
        out.push(paragraph(textNodes([{ text: 'Watch the video', href: url }], ctx)))
        break
      }
      case 'instagram':
        note(ctx, 'instagram-as-card')
        pieces.push({ block: { blockType: 'callToAction', ...INSTAGRAM_CARD, href: b.url } })
        break
      case 'accordion':
        note(ctx, 'accordion-flattened')
        for (const item of b.items) {
          if (item.title)
            out.push({
              type: 'heading',
              tag: 'h3',
              ...base(),
              children: textNodes([{ text: item.title }], ctx),
            })
          convert(item.body, ctx, pieces)
        }
        break
      case 'image': {
        const [key] = keysOf([b.image], ctx, b.alt)
        if (key) pieces.push({ block: { blockType: 'image', mediaKey: key } })
        break
      }
      case 'gallery': {
        const keys = keysOf(b.images, ctx)
        if (keys.length) pieces.push({ block: { blockType: 'gallery', mediaKeys: keys } })
        break
      }
    }
  }
}

/**
 * The body as the layout field of a page or story: Text blocks of the text between images, and an
 * Image or Gallery block for each image or gallery, in the old page's order. Empty if nothing.
 */
export function toLayout(blocks: Block[], ctx: ConvertContext): Record<string, unknown>[] {
  const pieces: Piece[] = []
  convert(blocks, ctx, pieces)
  const layout: Record<string, unknown>[] = []
  let children: Node[] = []
  const flush = () => {
    if (children.length)
      layout.push({
        blockType: 'richText',
        content: { root: { type: 'root', ...base(), children } },
      })
    children = []
  }
  for (const piece of pieces) {
    if ('node' in piece) children.push(piece.node)
    else {
      flush()
      layout.push(piece.block)
    }
  }
  flush()
  return layout
}

/** The plain text of the first paragraphs, for a story's required summary (at most 300). */
export function summaryFrom(excerpt: string, blocks: Block[], fallback: string): string {
  const clean = (s: string) => s.replace(/\s+/g, ' ').trim()
  let text = clean(excerpt)
  if (!text) {
    for (const b of blocks) {
      if (b.kind !== 'paragraph') continue
      text = clean(`${text} ${b.children.map((c) => c.text).join('')}`)
      if (text.length >= 120) break
    }
  }
  if (!text) text = clean(fallback)
  if (text.length <= 300) return text
  const cut = text.slice(0, 299)
  return `${cut.slice(0, cut.lastIndexOf(' ') > 200 ? cut.lastIndexOf(' ') : 299)}…`
}
