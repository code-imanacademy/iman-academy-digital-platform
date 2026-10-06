// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T10:30Z | Version: 5 (2026-10-06: a page's kind joins the fingerprint once it is not a plain page, F-011)
// Writes a load plan into the platform (F-032 slice B, D-050, D-073): the media library's images
// first (F-020, D-086), then categories and tags, then stories and pages, each found again by its
// legacy source key. An image is created once, from its file in the package, as "not checked
// yet", so it is not public (D-047); a re-run never replaces it or its file. Everything is saved as a
// draft through Payload with no signed-in person, so the collections' own hooks run (the workflow
// guard keeps it a draft, the address rules apply) and nothing is published (R-046).
// A re-run never replaces a person's work (D-050). After each write the import reads the item back
// and stores two fingerprints: of its source, and of the item as stored. On a later run:
// - published, or in review: left as it is;
// - its stored content no longer matches the fingerprint: a person edited it, so it is left;
// - its source is unchanged: nothing is written;
// - its source changed and nobody edited it: it is updated.
// Categories and tags are created once and never renamed by a re-run: publishers own them.
// Nothing here prints or stores page text: errors are reported by kind and field name only
// (migration-plan.md 7.1).
import { createHash } from 'node:crypto'
import path from 'node:path'

import type { Payload } from 'payload'

import { IMPORT_CONTEXT } from '../../cms/media'
import type { LoadPlan, PlannedItem } from './load-plan'

export type ItemOutcome =
  | 'created'
  | 'updated'
  | 'unchanged'
  | 'published-left'
  | 'in-review-left'
  | 'edited-left'
  | 'address-taken'
  | 'failed'

export interface LoadResult {
  media: Record<'created' | 'existing' | 'failed', number>
  terms: Record<'created' | 'existing' | 'failed', number>
  items: Record<'pages' | 'stories', Record<ItemOutcome, number>>
  /** WordPress ids by outcome, for the report (never titles). */
  attention: { wpId: number; collection: string; outcome: ItemOutcome; detail?: string }[]
}

type Id = number | string

const emptyCounts = (): Record<ItemOutcome, number> => ({
  created: 0,
  updated: 0,
  unchanged: 0,
  'published-left': 0,
  'in-review-left': 0,
  'edited-left': 0,
  'address-taken': 0,
  failed: 0,
})

/** An error as the report may carry it: its kind, status and the fields it names, never its text. */
export function safeError(error: unknown): string {
  const e = error as { name?: string; status?: number; data?: { errors?: { path?: string }[] } }
  const fields = (e?.data?.errors ?? []).map((x) => x.path).filter(Boolean)
  return [
    e?.name ?? 'Error',
    e?.status ? `status ${e.status}` : '',
    fields.length ? `fields ${fields.join(', ')}` : '',
  ]
    .filter(Boolean)
    .join(', ')
}

const hash = (value: unknown) =>
  createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 32)

/** The fields the import writes, as stored: the same shape on every read, so a hash compares. */
function storedContent(doc: Record<string, unknown>): unknown {
  const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { id?: unknown }).id : v)
  const seo = doc.seo as { metaTitle?: string | null; metaDescription?: string | null } | undefined
  return {
    title: doc.title,
    slug: doc.slug,
    summary: doc.summary ?? null,
    date: doc.date ?? null,
    // Only when set, so items fingerprinted before images existed still compare (F-020).
    ...(doc.featuredImage ? { featuredImage: idOf(doc.featuredImage) } : {}),
    // Likewise the search fields (D-090): once either is set, by the import or a person, they count.
    ...(seo?.metaTitle || seo?.metaDescription
      ? { seo: { metaTitle: seo.metaTitle ?? null, metaDescription: seo.metaDescription ?? null } }
      : {}),
    // Only when not a plain page, so pages fingerprinted before kinds existed still compare (F-011).
    // A programme's facts count too, so facts a person filled in mark the page as edited.
    ...(doc.kind && doc.kind !== 'page'
      ? { kind: doc.kind, programme: doc.programme ?? null }
      : {}),
    hero: doc.hero ?? null,
    layout: doc.layout ?? [],
    category: idOf(doc.category) ?? null,
    tags: ((doc.tags as unknown[]) ?? []).map(idOf),
  }
}

interface Fingerprint {
  source: string
  content: string
}

const readFingerprint = (value: unknown): Fingerprint | null => {
  try {
    const f = JSON.parse(String(value ?? '')) as Fingerprint
    return f?.source && f?.content ? f : null
  } catch {
    return null
  }
}

export interface LoadOptions {
  /**
   * Treat an imported item with no fingerprint (written by an import before fingerprints existed)
   * as untouched, and bring it up to date. Only for a database where nobody has edited the imported
   * drafts; otherwise such items are left, as if edited.
   */
  adoptUnmarked?: boolean
  /** The package's images folder; without it no image is created and image blocks are left out. */
  imagesDir?: string
}

/** A planned layout with media keys turned into the records made for them; missing ones dropped. */
export function resolveMediaKeys(
  layout: Record<string, unknown>[],
  mediaIds: ReadonlyMap<string, Id>,
): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = []
  for (const block of layout) {
    if (typeof block.mediaKey === 'string') {
      const id = mediaIds.get(block.mediaKey)
      if (id !== undefined) out.push({ blockType: 'image', image: id })
    } else if (Array.isArray(block.mediaKeys)) {
      const ids = (block.mediaKeys as string[])
        .map((k) => mediaIds.get(k))
        .filter((id): id is Id => id !== undefined)
      if (ids.length) out.push({ blockType: 'gallery', images: ids })
    } else out.push(block)
  }
  return out
}

export async function runLoad(
  payload: Payload,
  plan: LoadPlan,
  siteId: Id,
  options: LoadOptions = {},
): Promise<LoadResult> {
  const result: LoadResult = {
    media: { created: 0, existing: 0, failed: 0 },
    terms: { created: 0, existing: 0, failed: 0 },
    items: { pages: emptyCounts(), stories: emptyCounts() },
    attention: [],
  }

  const mediaIds = new Map<string, Id>()
  for (const m of plan.media) {
    try {
      const found = (
        await payload.find({
          collection: 'media',
          where: { and: [{ site: { equals: siteId } }, { legacySourceKey: { equals: m.key } }] },
          limit: 1,
          depth: 0,
          overrideAccess: true,
        })
      ).docs[0]
      if (found) {
        mediaIds.set(m.key, found.id)
        result.media.existing++
      } else if (options.imagesDir) {
        const made = await payload.create({
          collection: 'media',
          data: {
            site: siteId,
            alt: m.alt,
            showsStudent: 'unchecked',
            legacySourceKey: m.key,
          } as never,
          filePath: path.join(options.imagesDir, m.file),
          overrideAccess: true,
          context: { [IMPORT_CONTEXT]: true },
        })
        mediaIds.set(m.key, made.id)
        result.media.created++
      }
    } catch (error) {
      result.media.failed++
      result.attention.push({
        wpId: m.wpId ?? 0,
        collection: 'media',
        outcome: 'failed',
        detail: `${m.key}: ${safeError(error)}`,
      })
    }
  }

  const termIds = new Map<string, Id>()
  for (const t of plan.terms) {
    try {
      const found = (
        await payload.find({
          collection: t.collection,
          where: { and: [{ site: { equals: siteId } }, { legacySourceKey: { equals: t.key } }] },
          limit: 1,
          depth: 0,
          overrideAccess: true,
        })
      ).docs[0]
      if (found) {
        termIds.set(t.key, found.id)
        result.terms.existing++
      } else {
        const made = await payload.create({
          collection: t.collection,
          data: { ...t.data, site: siteId, legacySourceKey: t.key } as never,
          overrideAccess: true,
        })
        termIds.set(t.key, made.id)
        result.terms.created++
      }
    } catch (error) {
      result.terms.failed++
      result.attention.push({
        wpId: 0,
        collection: t.collection,
        outcome: 'failed',
        detail: `${t.key}: ${safeError(error)}`,
      })
    }
  }

  for (const item of plan.items) {
    const outcome = await loadItem(payload, item, siteId, termIds, mediaIds, options).catch(
      (error: unknown) => ({
        outcome: 'failed' as const,
        detail: safeError(error),
      }),
    )
    result.items[item.collection][outcome.outcome]++
    if (!['created', 'updated', 'unchanged'].includes(outcome.outcome))
      result.attention.push({ wpId: item.wpId, collection: item.collection, ...outcome })
  }
  return result
}

async function loadItem(
  payload: Payload,
  item: PlannedItem,
  siteId: Id,
  termIds: Map<string, Id>,
  mediaIds: ReadonlyMap<string, Id>,
  options: LoadOptions,
): Promise<{ outcome: ItemOutcome; detail?: string }> {
  const data: Record<string, unknown> = {
    ...item.data,
    layout: resolveMediaKeys((item.data.layout ?? []) as Record<string, unknown>[], mediaIds),
  }
  if (item.featuredKey && mediaIds.has(item.featuredKey))
    data.featuredImage = mediaIds.get(item.featuredKey)
  if (item.collection === 'stories') {
    // A story whose category or tag did not load is not written without it (review finding 1).
    const missing = [item.categoryKey, ...(item.tagKeys ?? [])].filter(
      (k): k is string => !!k && !termIds.has(k),
    )
    if (missing.length)
      return { outcome: 'failed', detail: `terms not loaded: ${missing.join(', ')}` }
    data.category = item.categoryKey ? termIds.get(item.categoryKey)! : null
    data.tags = (item.tagKeys ?? []).map((k) => termIds.get(k)!)
  }
  const source = hash({ data, key: item.key })

  const found = (
    await payload.find({
      collection: item.collection,
      where: { and: [{ site: { equals: siteId } }, { legacySourceKey: { equals: item.key } }] },
      limit: 1,
      depth: 0,
      draft: true,
      overrideAccess: true,
    })
  ).docs[0] as (Record<string, unknown> & { id: Id }) | undefined

  if (found) {
    if (found._status === 'published') return { outcome: 'published-left' }
    if (found.workflowState && found.workflowState !== 'draft') return { outcome: 'in-review-left' }
    const print = readFingerprint(found.legacySourceHash)
    const adopt = !print && options.adoptUnmarked
    if (!adopt && (!print || print.content !== hash(storedContent(found))))
      return { outcome: 'edited-left' }
    if (print?.source === source) return { outcome: 'unchanged' }
    await payload.update({
      collection: item.collection,
      id: found.id,
      data: data as never,
      draft: true,
      overrideAccess: true,
    })
    await remember(payload, item, found.id, source)
    return { outcome: 'updated' }
  }

  const taken = (
    await payload.find({
      collection: item.collection,
      where: { and: [{ site: { equals: siteId } }, { slug: { equals: data.slug } }] },
      limit: 1,
      depth: 0,
      draft: true,
      overrideAccess: true,
    })
  ).docs[0]
  if (taken) return { outcome: 'address-taken', detail: `already used by item ${taken.id}` }
  const made = await payload.create({
    collection: item.collection,
    data: { ...data, site: siteId, legacySourceKey: item.key, _status: 'draft' } as never,
    draft: true,
    overrideAccess: true,
  })
  await remember(payload, item, made.id, source)
  return { outcome: 'created' }
}

/** Stores the fingerprints of what was just written, read back as stored. */
async function remember(payload: Payload, item: PlannedItem, id: Id, source: string) {
  const stored = (await payload.findByID({
    collection: item.collection,
    id,
    depth: 0,
    draft: true,
    overrideAccess: true,
  })) as unknown as Record<string, unknown>
  await payload.update({
    collection: item.collection,
    id,
    data: {
      legacySourceHash: JSON.stringify({ source, content: hash(storedContent(stored)) }),
    } as never,
    draft: true,
    overrideAccess: true,
  })
}
