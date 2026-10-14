// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-03T12:00Z | Version: 2 (2026-10-06: published events, past ones included, F-013; publications, F-017)
// The XML sitemap of a site (F-030, R-090, AC-041): every published page, story and event, and every
// category and tag with at least one published story. Read with the public's access, so a draft,
// an archived item or another site's content is never listed (R-046).
import type { Payload } from 'payload'

import { absoluteUrl, pagePath } from './seo'
import { eventHref } from './events'
import { publicationHref } from './publications'
import { categoryHref, storyHref, tagHref } from './stories'

type Id = number | string

export type SitemapEntry = { url: string; lastModified?: string }

const idOf = (v: unknown): Id | null =>
  v == null ? null : typeof v === 'object' ? ((v as { id?: Id }).id ?? null) : (v as Id)

/** The published addresses of a site, as absolute URLs on its origin. */
export async function sitemapEntries(
  payload: Payload,
  site: Id,
  origin: string,
): Promise<SitemapEntry[]> {
  const [pages, stories, events, publications] = await Promise.all([
    payload.find({
      collection: 'pages',
      where: { site: { equals: site } },
      pagination: false,
      depth: 0,
      select: { slug: true, updatedAt: true },
      sort: 'slug',
      overrideAccess: false,
    }),
    payload.find({
      collection: 'stories',
      where: { site: { equals: site } },
      pagination: false,
      depth: 0,
      select: { slug: true, updatedAt: true, category: true, tags: true },
      sort: ['-date', '-id'],
      overrideAccess: false,
    }),
    payload.find({
      collection: 'events',
      where: { site: { equals: site } },
      pagination: false,
      depth: 0,
      select: { slug: true, updatedAt: true },
      sort: ['-startsAt', '-id'],
      overrideAccess: false,
    }),
    payload.find({
      collection: 'publications',
      where: { site: { equals: site } },
      pagination: false,
      depth: 0,
      select: { slug: true, updatedAt: true },
      sort: 'slug',
      overrideAccess: false,
    }),
  ])

  // A term is listed only while it has a published story: an empty listing is not a page to index.
  const categoryIds = new Set<Id>()
  const tagIds = new Set<Id>()
  for (const s of stories.docs) {
    const c = idOf(s.category)
    if (c != null) categoryIds.add(c)
    for (const t of s.tags ?? []) {
      const id = idOf(t)
      if (id != null) tagIds.add(id)
    }
  }
  const terms = async (collection: 'story-categories' | 'story-tags', ids: Set<Id>) =>
    ids.size
      ? (
          await payload.find({
            collection,
            where: { and: [{ site: { equals: site } }, { id: { in: [...ids] } }] },
            pagination: false,
            depth: 0,
            select: { slug: true, updatedAt: true },
            sort: 'slug',
            overrideAccess: false,
          })
        ).docs
      : []
  const [categories, tags] = await Promise.all([
    terms('story-categories', categoryIds),
    terms('story-tags', tagIds),
  ])

  return [
    ...pages.docs.map((p) => ({
      url: absoluteUrl(origin, pagePath(p.slug)),
      lastModified: p.updatedAt,
    })),
    ...stories.docs.map((s) => ({
      url: absoluteUrl(origin, storyHref(s.slug)),
      lastModified: s.updatedAt,
    })),
    // A past event keeps its address (AC-017), so it stays listed.
    ...events.docs.map((e) => ({
      url: absoluteUrl(origin, eventHref(e.slug)),
      lastModified: e.updatedAt,
    })),
    ...publications.docs.map((p) => ({
      url: absoluteUrl(origin, publicationHref(p.slug)),
      lastModified: p.updatedAt,
    })),
    ...categories.map((c) => ({
      url: absoluteUrl(origin, categoryHref(c.slug)),
      lastModified: c.updatedAt,
    })),
    ...tags.map((t) => ({ url: absoluteUrl(origin, tagHref(t.slug)), lastModified: t.updatedAt })),
  ]
}
