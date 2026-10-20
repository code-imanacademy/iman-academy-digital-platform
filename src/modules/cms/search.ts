// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T10:00Z | Version: 1
// Site search (F-029, R-089, AC-040, A-063; SCR-024): PostgreSQL full-text search inside the one
// database (PRD 24.1), over the pages, stories, events and publications of the request's site.
// Two steps, so the public's access is never re-implemented here: the database ranks candidates
// by their text (title, summary, heading, and the words of every Text and Arabic text block), then
// each candidate is read again through Payload with the public's access, which keeps only what is
// published and public (R-046). A draft, another site's item or a hidden one never comes back, even
// if a row matched. The query is never stored or logged: it is a visitor's words.
import { sql } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'

import { getConfig } from '../config/service'
import { eventHref } from './events'
import { publicationHref } from './publications'
import { describe, pagePath } from './seo'
import { storyHref } from './stories'

type Id = number | string

export const SEARCH_PATH = '/en/search'

/** The longest query read, in characters; the rest is ignored. */
export const MAX_QUERY = 100

/** Results shown, at most. */
export const MAX_RESULTS = 20

const SEARCHED = ['pages', 'stories', 'events', 'publications'] as const
type Searched = (typeof SEARCHED)[number]

export interface SearchResult {
  collection: Searched
  id: Id
  title: string
  href: string
  description: string | undefined
  kind: string
}

const KIND: Record<Searched, string> = {
  pages: 'Page',
  stories: 'Story',
  events: 'Event',
  publications: 'Publication',
}

/** The words searched for: collapsed whitespace, at most MAX_QUERY characters. Pure. */
export function normaliseQuery(q: unknown): string {
  const text = typeof q === 'string' ? q : Array.isArray(q) ? String(q[0] ?? '') : ''
  return text.replace(/\s+/g, ' ').trim().slice(0, MAX_QUERY)
}

/** Whether search is on for a site: the configuration value, "on" unless set to "off" (A-063). */
export async function searchEnabled(payload: Payload, site: Id): Promise<boolean> {
  return (await getConfig(payload, 'site.search.enabled', { site })) !== 'off'
}

/**
 * The text of every Text and Arabic text block of one table's rows, as SQL: the "text" values of the
 * rich text, and the Arabic block's own text. Table names are fixed here, never from input. The
 * path is strict on purpose: lax mode unwraps arrays and returns each text twice, and strict mode
 * read all 1,274 imported Text blocks on staging, lists, links and rules included, without error
 * (review of 2026-10-20, finding 1).
 */
const blockText = (table: Searched) => {
  const rich = sql.raw(`"${table}_blocks_rich_text"`)
  const arabic = sql.raw(`"${table}_blocks_arabic_text"`)
  return sql`coalesce((select string_agg(t.v #>> '{}', ' ') from ${rich} b,
      lateral jsonb_path_query(b.content::jsonb, 'strict $.**.text') t(v)
      where b._parent_id = d.id), '') || ' ' ||
    coalesce((select string_agg(a.text, ' ') from ${arabic} a where a._parent_id = d.id), '')`
}

/** The searchable text of each collection's published row, besides its blocks. */
const OWN_TEXT: Record<Searched, string> = {
  pages: `coalesce(d.title,'') || ' ' || coalesce(d.hero_heading,'') || ' ' || coalesce(d.hero_intro,'') || ' ' || coalesce(d.seo_meta_description,'')`,
  stories: `coalesce(d.title,'') || ' ' || coalesce(d.summary,'')`,
  events: `coalesce(d.title,'') || ' ' || coalesce(d.summary,'') || ' ' || coalesce(d.venue,'')`,
  publications: `coalesce(d.title,'') || ' ' || coalesce(d.summary,'') || ' ' || coalesce(d.authors,'')`,
}

/** Candidate ids of one collection, best first. The 'simple' configuration suits English and Arabic. */
async function candidates(
  payload: Payload,
  collection: Searched,
  site: Id,
  q: string,
): Promise<{ id: Id; rank: number }[]> {
  const table = sql.raw(`"${collection}"`)
  const text = sql`${sql.raw(OWN_TEXT[collection])} || ' ' || ${blockText(collection)}`
  const db = (payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<unknown> } })
    .drizzle
  const result = (await db.execute(sql`
    select d.id, ts_rank(to_tsvector('simple', ${text}), websearch_to_tsquery('simple', ${q})) as rank
    from ${table} d
    where d.site_id = ${site} and d._status = 'published'
      and to_tsvector('simple', ${text}) @@ websearch_to_tsquery('simple', ${q})
    order by rank desc, d.id
    limit ${MAX_RESULTS}`)) as { rows: { id: Id; rank: number | string }[] }
  return result.rows.map((r) => ({ id: r.id, rank: Number(r.rank) }))
}

const hrefOf = (collection: Searched, slug: string) =>
  collection === 'pages'
    ? pagePath(slug)
    : collection === 'stories'
      ? storyHref(slug)
      : collection === 'events'
        ? eventHref(slug)
        : publicationHref(slug)

/** What a visitor finds for `query` on one site: published public content only (AC-040). */
export async function searchSite(
  payload: Payload,
  site: Id,
  query: string,
): Promise<SearchResult[]> {
  const q = normaliseQuery(query)
  if (q.length < 2) return []
  const ranked: { collection: Searched; id: Id; rank: number }[] = []
  for (const collection of SEARCHED)
    for (const c of await candidates(payload, collection, site, q))
      ranked.push({ collection, ...c })
  ranked.sort((a, b) => b.rank - a.rank)
  const top = ranked.slice(0, MAX_RESULTS)

  // Read again with the public's access: only what a visitor may see survives.
  const results: SearchResult[] = []
  for (const collection of SEARCHED) {
    const ids = top.filter((r) => r.collection === collection).map((r) => r.id)
    if (!ids.length) continue
    const found = await payload.find({
      collection,
      where: { and: [{ id: { in: ids } }, { site: { equals: site } }] },
      limit: ids.length,
      depth: 0,
      overrideAccess: false,
    })
    for (const doc of found.docs as unknown as Record<string, unknown>[]) {
      const slug = String(doc.slug ?? '')
      if (!slug) continue
      const hero = doc.hero as { intro?: string | null } | undefined
      const seo = doc.seo as { metaDescription?: string | null } | undefined
      results.push({
        collection,
        id: doc.id as Id,
        title: String(doc.title ?? ''),
        href: hrefOf(collection, slug),
        description: describe(seo?.metaDescription, doc.summary as string, hero?.intro),
        kind: KIND[collection],
      })
    }
  }
  const order = new Map(top.map((r, i) => [`${r.collection}:${r.id}`, i]))
  return results.sort(
    (a, b) =>
      (order.get(`${a.collection}:${a.id}`) ?? 0) - (order.get(`${b.collection}:${b.id}`) ?? 0),
  )
}
