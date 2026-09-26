// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T10:00Z | Version: 1
// Reads one published WordPress item into structured blocks and decides what a person must look
// at before it is imported (F-032 slice A, D-073). It chooses the builder reader, resolves every
// image against the package, and sets the item's target type. Nothing here writes anywhere.
import { readCornerstone } from './cornerstone'
import { readFusion } from './fusion'
import { htmlToBlocks } from './html'
import type { ImageResolution, WpPackage, WpPost } from './package'
import { ImageResolver, metaValue } from './package'
import type { Block, Flag, FlagCode, ImageRef } from './types'
import { ReadContext } from './types'

/** The WordPress types the import reads: pages, posts, and the nine old events of D-070. */
export const IMPORTED_TYPES = ['page', 'post', 'tribe_events'] as const

/**
 * Pages whose target content type is not built yet (D-073): they import as draft pages marked for
 * restructuring. The ids and types come from migration-plan.md section 7.2 and
 * engineering/migration/url-inventory.csv (column wp_id).
 */
export const INTENDED_TYPES: Readonly<Record<number, string>> = {
  3705: 'programme',
  3731: 'programme',
  3735: 'programme',
  3746: 'programme',
  3337: 'people',
  967: 'gallery',
  4363: 'gallery',
  3999: 'testimonials',
  4080: 'publications',
  3898: 'events-listing',
}

/** Flags that stop an item from importing unattended: a person restructures it first. */
const NEEDS_A_PERSON: ReadonlySet<FlagCode> = new Set<FlagCode>([
  'raw-content',
  'map-embed',
  'dynamic-content',
  'unknown-element',
  'unknown-shortcode',
  'iframe-removed',
  'unresolved-image',
  'unsupported-video',
  'demo-text',
  'flattened-list',
])

export type Builder = 'cornerstone' | 'fusion' | 'editor' | 'none'
export type Outcome = 'clean' | 'needs-restructuring' | 'empty'

export interface ResolvedImage {
  ref: ImageRef
  use: 'content' | 'featured' | 'background'
  resolution: ImageResolution
}

export interface ItemResult {
  wpId: number
  wpType: string
  builder: Builder
  /** `story` for posts and the old events (D-070); `page` for pages, including unbuilt types. */
  target: 'page' | 'story'
  intendedType?: string
  blocks: Block[]
  images: ResolvedImage[]
  flags: Flag[]
  hiddenElements: number
  responsiveDuplicates: number
  outcome: Outcome
}

export function isImported(post: WpPost): boolean {
  return post.status === 'publish' && (IMPORTED_TYPES as readonly string[]).includes(post.type)
}

/** Every image a block list names, galleries and accordion bodies included. */
export function blockImages(blocks: Block[]): ImageRef[] {
  return blocks.flatMap((b): ImageRef[] => {
    if (b.kind === 'image') return [b.image]
    if (b.kind === 'gallery') return b.images
    if (b.kind === 'accordion') return b.items.flatMap((item) => blockImages(item.body))
    return []
  })
}

export function readItem(pkg: WpPackage, resolver: ImageResolver, post: WpPost): ItemResult {
  const ctx = new ReadContext()
  const cornerstone = metaValue(pkg, post.id, '_cornerstone_data')
  let builder: Builder
  let blocks: Block[]
  if (cornerstone) {
    builder = 'cornerstone'
    try {
      blocks = readCornerstone(cornerstone, ctx)
    } catch {
      ctx.flag('unknown-element', 'unreadable-cornerstone-data')
      blocks = []
    }
  } else if (/\[fusion_/.test(post.content)) {
    builder = 'fusion'
    blocks = readFusion(post.content, ctx)
  } else if (post.content.trim()) {
    builder = 'editor'
    blocks = htmlToBlocks(post.content, ctx)
  } else {
    builder = 'none'
    blocks = []
  }

  const featuredId = Number(metaValue(pkg, post.id, '_thumbnail_id') ?? 0)
  const refs: Omit<ResolvedImage, 'resolution'>[] = [
    ...blockImages(blocks).map((ref) => ({ ref, use: 'content' as const })),
    ...(featuredId > 0 ? [{ ref: { attachmentId: featuredId }, use: 'featured' as const }] : []),
    ...ctx.backgroundImages.map((ref) => ({ ref, use: 'background' as const })),
  ]
  const images = refs.map((r) => ({ ...r, resolution: resolver.resolve(r.ref) }))
  if (images.some((i) => i.use !== 'background' && i.resolution.status === 'missing'))
    ctx.flag('unresolved-image', 'not-in-package')
  if (blocks.length === 0) ctx.flag('empty-body')

  const outcome: Outcome =
    blocks.length === 0
      ? 'empty'
      : ctx.flags.some((f) => NEEDS_A_PERSON.has(f.code))
        ? 'needs-restructuring'
        : 'clean'
  const intendedType = INTENDED_TYPES[post.id]
  return {
    wpId: post.id,
    wpType: post.type,
    builder,
    target: post.type === 'page' ? 'page' : 'story',
    ...(intendedType ? { intendedType } : {}),
    blocks,
    images,
    flags: ctx.flags,
    hiddenElements: ctx.hiddenElements,
    responsiveDuplicates: ctx.responsiveDuplicates,
    outcome,
  }
}
