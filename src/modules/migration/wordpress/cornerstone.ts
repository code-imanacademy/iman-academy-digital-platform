// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T10:00Z | Version: 1
// Reads a page built with Themeco Cornerstone from its `_cornerstone_data` element tree (69 of the
// 100 published pages and posts, audit-wordpress-export-2026-09-24 section 2). The tree is read
// rather than the shortcodes Cornerstone renders into the page body, because the tree is the
// builder's own structured record. Layout elements are walked through; only content elements
// produce blocks (F-032 slice A, D-073; migration-plan.md section 7.5).
import {
  htmlToBlocks,
  htmlToText,
  imageRefFromUrl,
  instagramFromEmbed,
  isMostlyArabic,
  safeHref,
  videoFromUrl,
} from './html'
import type { Block, ImageRef } from './types'
import { ReadContext } from './types'

type CsNode = Record<string, unknown>

const BREAKPOINTS = ['xs', 'sm', 'md', 'lg', 'xl']

const str = (v: unknown): string => (typeof v === 'string' ? v : '')

function hiddenBreakpoints(v: unknown): number {
  const set = new Set(
    str(v)
      .split(/\s+/)
      .filter((bp) => BREAKPOINTS.includes(bp)),
  )
  return set.size
}

function headingLevel(tag: string): 2 | 3 | 4 {
  const n = Number(/^h(\d)$/i.exec(tag)?.[1] ?? 2)
  return n <= 2 ? 2 : n === 3 ? 3 : 4
}

/** Cornerstone names an image as `<attachment id>:<size>`, a URL, or a dynamic-content placeholder. */
export function csImageRef(src: unknown, ctx: ReadContext): ImageRef | undefined {
  const s = str(src).trim()
  if (!s) return undefined
  const id = /^(\d+):/.exec(s)
  if (id) return { attachmentId: Number(id[1]) }
  if (s.startsWith('{{dc:')) {
    ctx.flag('dynamic-content', 'image')
    return undefined
  }
  const ref = imageRefFromUrl(s)
  if (!ref) ctx.flag('unresolved-image', 'cornerstone')
  return ref
}

class CornerstoneReader {
  /** Blocks already emitted, so a copy shown only at other screen sizes is not imported twice. */
  private readonly seen = new Set<string>()

  constructor(private readonly ctx: ReadContext) {}

  list(nodes: unknown): Block[] {
    const arr = Array.isArray(nodes) ? nodes : nodes && typeof nodes === 'object' ? [nodes] : []
    return arr.flatMap((n) => this.element(n))
  }

  private element(n: unknown): Block[] {
    if (!n || typeof n !== 'object') return []
    const node = n as CsNode
    const hidden = hiddenBreakpoints(node.hide_bp)
    if (hidden === BREAKPOINTS.length) {
      this.ctx.hiddenElements++
      return []
    }
    const blocks = this.own(node)
    const keys = blocks.map((b) => JSON.stringify(b))
    if (hidden > 0 && keys.length > 0 && keys.every((k) => this.seen.has(k))) {
      this.ctx.responsiveDuplicates++
      return []
    }
    keys.forEach((k) => this.seen.add(k))
    return blocks
  }

  private own(node: CsNode): Block[] {
    const type = str(node._type)
    const children = (): Block[] => this.list(node._modules)
    switch (type) {
      case '':
        return children()
      case 'text':
        return [...htmlToBlocks(str(node.text_content), this.ctx), ...children()]
      case 'headline': {
        const text = htmlToText(str(node.text_content), this.ctx)
        const out: Block[] = []
        if (text) {
          out.push({
            kind: 'heading',
            level: headingLevel(str(node.text_tag)),
            ...(isMostlyArabic(text) ? { lang: 'ar' as const } : {}),
            children: [{ text }],
          })
        }
        out.push(...htmlToBlocks(str(node.text_subheadline_content), this.ctx))
        return [...out, ...children()]
      }
      case 'image': {
        const image = csImageRef(node.image_src, this.ctx)
        if (!image) return children()
        const alt = str(node.image_alt).trim()
        return [alt ? { kind: 'image', image, alt } : { kind: 'image', image }, ...children()]
      }
      case 'accordion':
      case 'accordion-item-elements': {
        const items = (
          type === 'accordion' ? (Array.isArray(node._modules) ? node._modules : []) : [node]
        )
          .filter((c): c is CsNode => !!c && typeof c === 'object')
          .map((c) => ({
            title: htmlToText(str(c.accordion_item_header_content), this.ctx),
            body: this.list(c._modules),
          }))
          .filter((item) => item.title || item.body.length > 0)
        return items.length > 0 ? [{ kind: 'accordion', items }] : []
      }
      case 'layout-modal': {
        const title = htmlToText(str(node.toggle_anchor_text_primary_content), this.ctx)
        const body = children()
        return title && body.length > 0 ? [{ kind: 'accordion', items: [{ title, body }] }] : body
      }
      case 'button': {
        const label = htmlToText(str(node.anchor_text_primary_content), this.ctx)
        if (!label) return children()
        const href = safeHref(str(node.anchor_href))
        if (!href) this.ctx.flag('button-without-link')
        return [href ? { kind: 'button', label, href } : { kind: 'button', label }, ...children()]
      }
      case 'video': {
        const embed = str(node.video_embed_code)
        const video = videoFromUrl(embed)
        if (video) return [{ kind: 'video', ...video }]
        // The live site embeds Instagram reels this way (11 of 15 video elements, 2026-09-24
        // package): each becomes a link card to the reel, never an embedded player (D-096).
        const instagram = instagramFromEmbed(embed)
        if (instagram) return [{ kind: 'instagram', url: instagram }]
        this.ctx.flag(
          'unsupported-video',
          /instagram\.com/i.test(embed) ? 'instagram' : embed ? 'embed' : 'no-source',
        )
        return []
      }
      case 'raw-content':
        this.ctx.flag('raw-content')
        return htmlToBlocks(str(node.raw_content), this.ctx)
      case 'map':
        this.ctx.flag('map-embed')
        return []
      case 'icon':
      case 'line':
        return children()
      case 'section': {
        const bg = csImageRef(node.bg_lower_image, this.ctx)
        if (bg) this.ctx.backgroundImages.push(bg)
        return children()
      }
      default:
        // The name goes into the report, so only a builder-shaped name is kept (migration-plan 7.1).
        if (!type.startsWith('layout-')) {
          this.ctx.flag('unknown-element', /^[a-z0-9_-]{1,40}$/.test(type) ? type : 'other')
        }
        return children()
    }
  }
}

/** Reads the `_cornerstone_data` value of one page. Throws when the value is not JSON. */
export function readCornerstone(json: string, ctx: ReadContext): Block[] {
  return new CornerstoneReader(ctx).list(JSON.parse(json) as unknown)
}
