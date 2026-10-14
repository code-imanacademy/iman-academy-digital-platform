// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T10:10Z | Version: 4 (2026-10-06: the four programme pages import as programmes, F-011, A-052)
// What the loader writes (F-032 slice B, D-073, D-050, D-070, D-084, D-085): from the import
// package and the migration inventory, one planned record per category, tag, story and page, each
// keyed by its WordPress source. Pages keep their inventory address (A-009); a page whose address
// the inventory redirects or merges is not imported, since its address leads elsewhere. Posts and
// the nine old events become stories (D-070: the events in an archive category, with their event
// date). Empty tags are not created (D-084). Everything is a draft (D-050). Every image file of
// the package becomes one media record (D-071, D-086), keyed by its attachment or, for the gallery
// and slider files no attachment registers, by its path; SVG and HEIC are left out and counted.
// The search title and description written in Yoast become the item's own (D-090, yoast.ts).
// The pages D-073 names as programmes import as pages of the kind "programme" (F-011, A-052); their
// facts are left for the content review, never guessed from the text.
// Pure: the plan carries titles and text for the database only; its report holds ids and codes
// (migration-plan.md 7.1).
import { normalizePath } from '../../cms/redirect-rules'
import { legacyKey } from '../../cms/legacy-source'
import { records } from '../csv'
import { EMPTY_TAGS, plannedRedirects } from '../inventory'
import type { WpPackage, WpPost, WpTerm } from './package'
import { ImageResolver, metaValue } from './package'
import { INTENDED_TYPES, isImported, readItem, type ItemResult } from './read'
import { convertContext, summaryFrom, toLayout, type ConvertNote } from './to-payload'
import type { ImageRef } from './types'
import { carriedSeo, type YoastNote } from './yoast'
import { realAltText } from '../../cms/media'

/** D-070's archive category for the old events: a default name, changeable by a publisher. */
export const EVENTS_ARCHIVE = {
  key: legacyKey('events-archive', 0),
  name: 'Events archive',
  slug: 'events-archive',
  description: 'Events from 2019 to 2022, kept as news items.',
}

export interface PlannedTerm {
  collection: 'story-categories' | 'story-tags'
  key: string
  data: { name: string; slug: string; description: string }
}

export interface PlannedItem {
  collection: 'pages' | 'stories'
  key: string
  wpId: number
  outcome: ItemResult['outcome']
  flags: string[]
  notes: Partial<Record<ConvertNote | YoastNote, number>>
  data: Record<string, unknown>
  /** For stories: the keys of their category and tags, resolved to ids when loading. */
  categoryKey?: string
  tagKeys?: string[]
  /** For stories: the media key of the featured image, resolved to an id when loading. */
  featuredKey?: string
}

export interface PlannedMedia {
  key: string
  /** The file, relative to the package's images folder. */
  file: string
  /** The WordPress attachment, or null for a file no attachment registers. */
  wpId: number | null
  alt: string | null
}

export type MediaSkip = 'svg-refused' | 'heic-not-converted' | 'type-refused' | 'copy-of-attachment'

export interface LoadPlan {
  media: PlannedMedia[]
  /** Package files not imported, by reason, with a count each. */
  mediaSkipped: Partial<Record<MediaSkip, number>>
  terms: PlannedTerm[]
  items: PlannedItem[]
  /** Items not imported, with the reason, by WordPress id. */
  skipped: { wpId: number; reason: string }[]
}

const SITE_HOSTS = ['iman.academy', 'www.iman.academy']

/** "2020-03-20 02:29:44" (UTC) as ISO, or null when WordPress never set it. */
export function wpDate(value: string | undefined): string | null {
  if (!value || value.startsWith('0000')) return null
  const iso = `${value.replace(' ', 'T')}Z`
  return Number.isNaN(Date.parse(iso)) ? null : new Date(iso).toISOString()
}

const termKey = (t: WpTerm) =>
  legacyKey(t.taxonomy === 'category' ? 'category' : 'tag', t.termTaxonomyId)

const IMAGE_FILE = /\.(?:jpe?g|png|webp|gif)$/i

function refused(file: string): MediaSkip | null {
  if (IMAGE_FILE.test(file)) return null
  if (/\.svg$/i.test(file)) return 'svg-refused'
  if (/\.heic$/i.test(file)) return 'heic-not-converted'
  return 'type-refused'
}

/**
 * One media record per image file of the package (D-071): each attachment's own file under its
 * attachment key, then every other file under its path. A file that is only a resized copy of an
 * attachment's file is that attachment, not a second record.
 */
export function planMedia(pkg: WpPackage, resolver: ImageResolver) {
  const media: PlannedMedia[] = []
  const skipped: Partial<Record<MediaSkip, number>> = {}
  const skip = (why: MediaSkip) => (skipped[why] = (skipped[why] ?? 0) + 1)
  const claimed = new Set<string>()
  const keys = new Map<string, string>() // attachment or file, to its media key
  const attachments = [...pkg.posts.values()]
    .filter((p) => p.type === 'attachment')
    .sort((a, b) => a.id - b.id)
  for (const a of attachments) {
    const file = resolver.attachmentFile(a.id)
    if (!file) continue
    claimed.add(file)
    const why = refused(file)
    if (why) {
      skip(why)
      continue
    }
    const key = legacyKey('attachment', a.id)
    keys.set(`a:${a.id}`, key)
    media.push({
      key,
      file,
      wpId: a.id,
      alt: realAltText(metaValue(pkg, a.id, '_wp_attachment_image_alt')),
    })
  }
  for (const file of [...pkg.files].sort()) {
    if (claimed.has(file)) continue
    const resolution = resolver.resolve({ path: file })
    if (resolution.status === 'attachment' || resolution.status === 'attachment-without-file') {
      skip('copy-of-attachment')
      continue
    }
    const why = refused(file)
    if (why) {
      skip(why)
      continue
    }
    const key = legacyKey('file', file.toLowerCase())
    keys.set(`f:${file.toLowerCase()}`, key)
    media.push({ key, file, wpId: null, alt: null })
  }
  /** The media key of an image a page names, or null if no record is made for it. */
  const mediaKey = (ref: ImageRef): string | null => {
    const r = resolver.resolve(ref)
    if (r.status === 'attachment') return keys.get(`a:${r.attachmentId}`) ?? null
    if (r.status === 'unregistered') return keys.get(`f:${r.file.toLowerCase()}`) ?? null
    return null
  }
  return { media, skipped, mediaKey }
}

export function buildLoadPlan(pkg: WpPackage, inventoryCsv: string): LoadPlan {
  const inventory = records(inventoryCsv).rows
  // A page's own row only: a flat-slug or old-slug row names the page it leads to by the same
  // WordPress id (found on staging, 2026-09-30).
  const byWpId = new Map(
    inventory
      .filter((r) => r.wp_id && (r.type === 'page' || r.type === 'front-page'))
      .map((r) => [Number(r.wp_id), r]),
  )
  const redirects = new Map(
    plannedRedirects(inventoryCsv).planned.map((p) => [
      normalizePath(p.source)!,
      normalizePath(p.target) ?? p.target,
    ]),
  )
  const resolver = new ImageResolver(pkg)
  const { media, skipped, mediaKey } = planMedia(pkg, resolver)
  const alts = new Map<string, string>()
  const plan: LoadPlan = { media, mediaSkipped: skipped, terms: [], items: [], skipped: [] }

  const used = new Map<number, WpTerm>()
  const imported = [...pkg.posts.values()].filter(isImported)
  for (const post of imported)
    for (const t of pkg.terms.get(post.id) ?? [])
      if (t.taxonomy === 'category' || t.taxonomy === 'post_tag') used.set(t.termTaxonomyId, t)

  // Every category, used or not (each has a listing address, D-085); tags only if an item uses them.
  const categories = pkg.allTerms.filter((t) => t.taxonomy === 'category')
  const tags = [...used.values()].filter(
    (t) => t.taxonomy === 'post_tag' && !EMPTY_TAGS.has(t.slug),
  )
  for (const t of [...categories, ...tags].sort((a, b) => a.termTaxonomyId - b.termTaxonomyId))
    plan.terms.push({
      collection: t.taxonomy === 'category' ? 'story-categories' : 'story-tags',
      key: termKey(t),
      data: { name: t.name || t.slug, slug: t.slug, description: t.description.slice(0, 300) },
    })
  if (imported.some((p) => p.type === 'tribe_events'))
    plan.terms.push({
      collection: 'story-categories',
      key: EVENTS_ARCHIVE.key,
      data: {
        name: EVENTS_ARCHIVE.name,
        slug: EVENTS_ARCHIVE.slug,
        description: EVENTS_ARCHIVE.description,
      },
    })
  const planned = new Set(plan.terms.map((t) => t.key))

  for (const post of imported.sort((a, b) => a.id - b.id)) {
    const read = readItem(pkg, resolver, post)
    const ctx = convertContext(SITE_HOSTS, redirects, mediaKey, alts)
    const layout = toLayout(read.blocks, ctx)
    const base = {
      wpId: post.id,
      outcome: read.outcome,
      flags: read.flags.map((f) => f.code),
      layout,
      ctx,
    }
    if (read.target === 'story') {
      const story = storyItem(pkg, post, read, base, planned)
      const featured = read.images.find((i) => i.use === 'featured')
      const featuredKey = featured ? mediaKey(featured.ref) : null
      if (featuredKey) story.featuredKey = featuredKey
      plan.items.push(story)
    } else {
      const page = pageItem(pkg, post, byWpId.get(post.id), base)
      if ('reason' in page) plan.skipped.push({ wpId: post.id, reason: page.reason })
      else plan.items.push(page)
    }
  }
  // Where WordPress has no real alternative text, the first real text beside the image in a page.
  for (const m of plan.media) m.alt ??= alts.get(m.key) ?? null
  return plan
}

const countNotes = (codes: YoastNote[]) => Object.fromEntries(codes.map((c) => [c, 1]))

type Base = {
  wpId: number
  outcome: ItemResult['outcome']
  flags: string[]
  layout: Record<string, unknown>[]
  ctx: ReturnType<typeof convertContext>
}

function storyItem(
  pkg: WpPackage,
  post: WpPost,
  read: ItemResult,
  b: Base,
  planned: ReadonlySet<string>,
): PlannedItem {
  const isEvent = post.type === 'tribe_events'
  const terms = pkg.terms.get(post.id) ?? []
  const firstCategory = [...terms]
    .filter((t) => t.taxonomy === 'category')
    .sort((x, y) => Number(x.slug === 'uncategorized') - Number(y.slug === 'uncategorized'))[0]
  const categoryKey = isEvent
    ? EVENTS_ARCHIVE.key
    : firstCategory
      ? termKey(firstCategory)
      : undefined
  const tagKeys = terms
    .filter((t) => t.taxonomy === 'post_tag')
    .map(termKey)
    .filter((k) => planned.has(k))
  const eventDate = isEvent ? wpDate(pkg.meta.get(post.id)?.get('_EventStartDateUTC')?.[0]) : null
  const known = eventDate ?? wpDate(post.dateGmt)
  const date = known ?? new Date(0).toISOString()
  const title = post.title.trim() || `Untitled ${post.id}`
  const { seo, notes: seoNotes } = carriedSeo(pkg, post.id, title)
  const notes: Partial<Record<ConvertNote | YoastNote, number>> = {
    ...Object.fromEntries(b.ctx.notes),
    ...countNotes(seoNotes),
    'author-not-imported': 1,
    ...(known ? {} : { 'date-missing': 1 }),
  }
  return {
    collection: 'stories',
    key: legacyKey(isEvent ? 'event' : 'post', post.id),
    wpId: post.id,
    outcome: b.outcome,
    flags: b.flags,
    notes,
    categoryKey,
    tagKeys,
    data: {
      title,
      slug: post.name,
      date,
      summary: summaryFrom(post.excerpt, read.blocks, post.title),
      layout: b.layout,
      ...(seo ? { seo } : {}),
    },
  }
}

function pageItem(
  pkg: WpPackage,
  post: WpPost,
  row: Record<string, string> | undefined,
  b: Base,
): PlannedItem | { reason: string } {
  if (!row) return { reason: 'not in the inventory' }
  if (row.disposition !== 'keep' && row.disposition !== 'improve')
    return { reason: `disposition ${row.disposition || 'none'}: its address leads elsewhere` }
  const path = normalizePath(URL.parse(row.url ?? '')?.pathname ?? '')
  if (!path) return { reason: 'unreadable address' }
  const slug = path === '/' ? 'home' : path.slice(1)
  const title = post.title.trim() || `Untitled ${post.id}`
  const { seo, notes } = carriedSeo(pkg, post.id, title)
  return {
    collection: 'pages',
    key: legacyKey('page', post.id),
    wpId: post.id,
    outcome: b.outcome,
    flags: b.flags,
    notes: { ...Object.fromEntries(b.ctx.notes), ...countNotes(notes) },
    // Only when carried, so an item with none keeps its source fingerprint (load.ts).
    data: {
      title,
      slug,
      hero: { heading: title },
      layout: b.layout,
      ...(seo ? { seo } : {}),
      // Only for a programme, so every other page keeps its source fingerprint (load.ts).
      ...(INTENDED_TYPES[post.id] === 'programme' ? { kind: 'programme' } : {}),
    },
  }
}
