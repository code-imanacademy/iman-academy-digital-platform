// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T10:00Z | Version: 1
// Reads a page built with the Avada Fusion builder, whose content is shortcodes in the page body
// (29 of the 100 published pages and posts, audit-wordpress-export-2026-09-24 section 2). The
// shortcodes are parsed into a tree; layout shortcodes are walked through and only content
// shortcodes produce blocks. Any shortcode not named here is flagged, never ported (F-032 slice A,
// D-073; migration-plan.md section 7.5; wordpress-migration.md).
import {
  decodeEntities,
  htmlToBlocks,
  htmlToText,
  imageRefFromUrl,
  isMostlyArabic,
  safeHref,
  videoFromUrl,
} from './html'
import type { Block, ImageRef } from './types'
import { ReadContext } from './types'

export interface Shortcode {
  name: string
  attrs: Record<string, string>
  inner?: string
}

export type ShortcodePart = string | Shortcode

const TAG = /\[(\/?)([a-zA-Z_][\w-]*)((?:[^\]"']|"[^"]*"|'[^']*')*?)(\/?)\]/g
const ATTR = /([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"']+))/g

/** Only these names are shortcodes; other bracketed text, such as "[the", stays text. */
const isShortcodeName = (name: string): boolean =>
  /^(fusion_|cs_|x_)/.test(name) || ['caption', 'gallery', 'embed', 'contact-form-7'].includes(name)

function parseAttrs(s: string): Record<string, string> {
  const attrs: Record<string, string> = {}
  for (const m of s.matchAll(ATTR)) {
    attrs[m[1]!.toLowerCase()] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? '')
  }
  return attrs
}

/**
 * A trailing slash closes the tag only after a space or with no attributes: in
 * `[x link=http://a.b/]` it ends the unquoted value, and the tag is not self-closing.
 */
function selfClosing(m: RegExpExecArray): { selfClosing: boolean; attrText: string } {
  const attrText = m[3] ?? ''
  if (m[4] !== '/') return { selfClosing: false, attrText }
  if (attrText.trim() === '' || /\s$/.test(attrText)) return { selfClosing: true, attrText }
  return { selfClosing: false, attrText: `${attrText}/` }
}

/** The position of the close tag that matches an open `[name]` ending at `from`, counting nesting. */
function findClose(
  src: string,
  name: string,
  from: number,
): { start: number; end: number } | undefined {
  const re = new RegExp(TAG.source, 'g')
  re.lastIndex = from
  let depth = 1
  for (let m = re.exec(src); m; m = re.exec(src)) {
    if (m[2] !== name) continue
    if (m[1]) {
      if (--depth === 0) return { start: m.index, end: m.index + m[0].length }
    } else if (!selfClosing(m).selfClosing) {
      depth++
    }
  }
  return undefined
}

export function parseShortcodes(src: string): ShortcodePart[] {
  const out: ShortcodePart[] = []
  const re = new RegExp(TAG.source, 'g')
  let i = 0
  for (;;) {
    re.lastIndex = i
    const m = re.exec(src)
    if (!m) {
      if (i < src.length) out.push(src.slice(i))
      break
    }
    if (m.index > i) out.push(src.slice(i, m.index))
    const [whole, slash, name = ''] = m
    const { selfClosing: closes, attrText } = selfClosing(m)
    const after = m.index + whole.length
    if (!isShortcodeName(name)) {
      out.push(whole)
      i = after
      continue
    }
    if (slash) {
      // A close tag with no open tag: dropped.
      i = after
      continue
    }
    const close = closes ? undefined : findClose(src, name, after)
    if (close) {
      out.push({ name, attrs: parseAttrs(attrText), inner: src.slice(after, close.start) })
      i = close.end
    } else {
      out.push({ name, attrs: parseAttrs(attrText) })
      i = after
    }
  }
  // Merge text pieces that a skipped tag left side by side.
  return out.reduce<ShortcodePart[]>((acc, part) => {
    const prev = acc[acc.length - 1]
    if (typeof part === 'string' && typeof prev === 'string') acc[acc.length - 1] = prev + part
    else acc.push(part)
    return acc
  }, [])
}

/** Fusion names an image as `<attachment id>|<size>` in `image_id`, or by URL. */
function fusionImageRef(sc: Shortcode): ImageRef | undefined {
  const id = /^(\d+)/.exec(sc.attrs.image_id ?? '')
  if (id) return { attachmentId: Number(id[1]) }
  return (
    imageRefFromUrl(sc.attrs.image) ?? imageRefFromUrl(sc.attrs.src) ?? imageRefFromUrl(sc.inner)
  )
}

const LAYOUT = new Set([
  'fusion_builder_container',
  'fusion_builder_row',
  'fusion_builder_row_inner',
  'fusion_builder_column',
  'fusion_builder_column_inner',
  'fusion_content_boxes',
])
const IGNORED = new Set(['fusion_separator', 'fusion_section_separator'])

class FusionReader {
  constructor(private readonly ctx: ReadContext) {}

  parts(src: string): Block[] {
    return parseShortcodes(src).flatMap((part) => {
      if (typeof part === 'string') return part.trim() ? htmlToBlocks(part, this.ctx) : []
      return this.shortcode(part)
    })
  }

  private children(sc: Shortcode, name: string): Shortcode[] {
    return parseShortcodes(sc.inner ?? '').filter(
      (p): p is Shortcode => typeof p !== 'string' && p.name === name,
    )
  }

  private image(sc: Shortcode): Block[] {
    const image = fusionImageRef(sc)
    if (!image) {
      this.ctx.flag('unresolved-image', sc.name)
      return []
    }
    const alt = sc.attrs.alt?.trim()
    return [alt ? { kind: 'image', image, alt } : { kind: 'image', image }]
  }

  private gallery(sc: Shortcode, childName: string): Block[] {
    const images = this.children(sc, childName)
      .map(fusionImageRef)
      .filter((ref): ref is ImageRef => ref !== undefined)
    return images.length > 0 ? [{ kind: 'gallery', images }] : []
  }

  private shortcode(sc: Shortcode): Block[] {
    const inner = sc.inner ?? ''
    if (LAYOUT.has(sc.name)) return this.parts(inner)
    if (IGNORED.has(sc.name)) return []
    switch (sc.name) {
      case 'fusion_text':
        return htmlToBlocks(inner, this.ctx)
      case 'fusion_title': {
        const text = htmlToText(inner, this.ctx)
        if (!text) return []
        const size = Number(sc.attrs.size ?? 2)
        const level = size <= 2 ? 2 : size === 3 ? 3 : 4
        return [
          {
            kind: 'heading',
            level,
            ...(isMostlyArabic(text) ? { lang: 'ar' as const } : {}),
            children: [{ text }],
          },
        ]
      }
      case 'fusion_imageframe':
      case 'fusion_image':
      case 'fusion_gallery_image':
        return this.image(sc)
      case 'fusion_gallery':
        return this.gallery(sc, 'fusion_gallery_image')
      case 'fusion_images':
        return this.gallery(sc, 'fusion_image')
      case 'fusion_content_box': {
        const out: Block[] = []
        const title = htmlToText(sc.attrs.title ?? '', this.ctx)
        if (title) out.push({ kind: 'heading', level: 3, children: [{ text: title }] })
        if (sc.attrs.image || sc.attrs.image_id) out.push(...this.image(sc))
        return [...out, ...htmlToBlocks(inner, this.ctx)]
      }
      case 'fusion_checklist': {
        const items = this.children(sc, 'fusion_li_item')
          .map((li) => htmlToText(li.inner ?? '', this.ctx))
          .filter(Boolean)
          .map((text) => [{ text }])
        return items.length > 0 ? [{ kind: 'list', ordered: false, items }] : []
      }
      case 'fusion_li_item':
        return htmlToBlocks(inner, this.ctx)
      case 'fusion_button': {
        const label = htmlToText(inner, this.ctx)
        if (!label) return []
        const href = safeHref(sc.attrs.link)
        if (!href) this.ctx.flag('button-without-link')
        return [href ? { kind: 'button', label, href } : { kind: 'button', label }]
      }
      case 'fusion_youtube':
      case 'fusion_vimeo': {
        const provider = sc.name === 'fusion_youtube' ? 'youtube' : 'vimeo'
        const id = sc.attrs.id ?? ''
        const video =
          videoFromUrl(id) ?? (/^[\w-]{6,}$/.test(id) ? { provider, videoId: id } : undefined)
        if (video) return [{ kind: 'video', ...video } as Block]
        this.ctx.flag('unsupported-video', sc.name)
        return []
      }
      default:
        this.ctx.flag('unknown-shortcode', sc.name)
        return this.parts(inner)
    }
  }
}

export function readFusion(content: string, ctx: ReadContext): Block[] {
  return new FusionReader(ctx).parts(content)
}
