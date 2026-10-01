// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-28T05:00Z | Version: 2 (2026-10-01T07:45Z: the featured image on cards, F-020)
// Reading news and stories for the public site (F-012, R-072, D-082): their addresses, the
// newest-first listings by category or tag, and the stories a page's story-list block shows. Every
// read uses the public's access, so only published stories are ever listed (R-046).
import type { Payload, Where } from 'payload'

import type { Media, Story, StoryCategory, StoryTag } from '../../payload-types'

export const STORIES_BASE = '/en/news-and-stories'
export const PAGE_SIZE = 12

export const storyHref = (slug: string) => `${STORIES_BASE}/stories/${slug}`
export const categoryHref = (slug: string) => `${STORIES_BASE}/category/${slug}`
export const tagHref = (slug: string) => `${STORIES_BASE}/tag/${slug}`

type Id = number | string

const idOf = (v: unknown): Id | null =>
  v == null ? null : typeof v === 'object' ? ((v as { id?: Id }).id ?? null) : (v as Id)

/** A story as a listing shows it: its category and featured image populated, nothing else. */
export type StorySummary = Pick<Story, 'id' | 'title' | 'slug' | 'date' | 'summary'> & {
  category: StoryCategory | null
  /** The featured image as the public may see it: populated, or absent (D-086). */
  image?: Media | null
}

const toSummary = (s: Story): StorySummary => ({
  id: s.id,
  title: s.title,
  slug: s.slug,
  date: s.date,
  summary: s.summary,
  category: s.category && typeof s.category === 'object' ? s.category : null,
  image: s.featuredImage && typeof s.featuredImage === 'object' ? s.featuredImage : null,
})

/** The date as the site shows it, in Sri Lanka's time zone: "28 September 2026". Pure. */
export function formatStoryDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Colombo',
  }).format(new Date(iso))
}

/** A page number from a query value: a whole number of 1 or more, otherwise 1. Pure. */
export function pageNumber(value: unknown): number {
  const n = Number(Array.isArray(value) ? value[0] : value)
  return Number.isInteger(n) && n >= 1 ? n : 1
}

/** Published stories of a site, newest first, optionally of one category or tag. */
export async function listStories(
  payload: Payload,
  input: { site: Id; category?: Id | null; tag?: Id | null; limit?: number; page?: number },
) {
  const where: Where[] = [{ site: { equals: input.site } }]
  if (input.category != null) where.push({ category: { equals: input.category } })
  if (input.tag != null) where.push({ tags: { contains: input.tag } })
  const found = await payload.find({
    collection: 'stories',
    where: { and: where },
    sort: ['-date', '-id'],
    limit: input.limit ?? PAGE_SIZE,
    page: input.page ?? 1,
    depth: 1,
    overrideAccess: false,
  })
  return {
    stories: found.docs.map(toSummary),
    page: found.page ?? 1,
    totalPages: found.totalPages,
    totalDocs: found.totalDocs,
  }
}

/** A published story of the site at its address, or null. */
export async function findStory(payload: Payload, site: Id, slug: string) {
  const found = await payload.find({
    collection: 'stories',
    where: { and: [{ site: { equals: site } }, { slug: { equals: slug } }] },
    limit: 1,
    depth: 1,
    overrideAccess: false,
  })
  const story = found.docs[0]
  if (!story) return null
  // Related stories and tags as the public may see them: a related draft is left out.
  const related = (story.related ?? []).filter(
    (r): r is Story => typeof r === 'object' && r?._status === 'published',
  )
  return {
    story,
    category: story.category && typeof story.category === 'object' ? story.category : null,
    tags: (story.tags ?? []).filter((t): t is StoryTag => typeof t === 'object'),
    related: related.map(toSummary),
  }
}

/** A category or tag of the site at its address, or null. */
export async function findTaxonomy(
  payload: Payload,
  collection: 'story-categories' | 'story-tags',
  site: Id,
  slug: string,
) {
  const found = await payload.find({
    collection,
    where: { and: [{ site: { equals: site } }, { slug: { equals: slug } }] },
    limit: 1,
    depth: 0,
    overrideAccess: false,
  })
  return (found.docs[0] as StoryCategory | StoryTag | undefined) ?? null
}

/**
 * A page's blocks with each story-list block's stories attached, so the blocks render without
 * reading anything themselves. A list names at most one category and one tag, of the page's site.
 */
export async function withStoryLists<B extends { blockType: string }>(
  payload: Payload,
  site: Id,
  blocks: B[],
): Promise<Array<B & { stories?: StorySummary[] }>> {
  return Promise.all(
    blocks.map(async (block) => {
      if (block.blockType !== 'storyList') return block
      const list = block as unknown as { category?: unknown; tag?: unknown; count?: number | null }
      const count = Math.min(Math.max(list.count ?? 6, 3), 12)
      const { stories } = await listStories(payload, {
        site,
        category: idOf(list.category),
        tag: idOf(list.tag),
        limit: count,
      })
      return { ...block, stories }
    }),
  )
}
