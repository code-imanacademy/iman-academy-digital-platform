// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-28T05:30Z | Version: 2 (2026-10-03T11:50Z: canonical and social preview per page of the listing, F-030)
// A category or tag listing (F-012, R-072, D-082): the published stories of one category or tag of
// the request's site, newest first, 12 to a page. Shared by the two listing routes.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { publicContext } from '../../modules/cms/public-context'
import { describe, pageMetadata } from '../../modules/cms/seo'
import {
  PAGE_SIZE,
  categoryHref,
  findTaxonomy,
  listStories,
  pageNumber,
  tagHref,
} from '../../modules/cms/stories'
import { Hero } from './blocks'
import { Section, SiteFooter, SiteHeader } from './SiteChrome'
import { Pagination, StoryGrid } from './stories'

export type ListingKind = 'category' | 'tag'

const COLLECTION = { category: 'story-categories', tag: 'story-tags' } as const

async function load(kind: ListingKind, slug: string, page: number) {
  const context = await publicContext()
  const term = context.site
    ? await findTaxonomy(context.payload, COLLECTION[kind], context.site.id, slug)
    : null
  const listing =
    context.site && term
      ? await listStories(context.payload, {
          site: context.site.id,
          [kind]: term.id,
          limit: PAGE_SIZE,
          page,
        })
      : null
  return { ...context, term, listing }
}

export async function listingMetadata(
  kind: ListingKind,
  slug: string,
  pageParam?: unknown,
): Promise<Metadata> {
  const page = pageNumber(pageParam)
  const { site, term, suffix } = await load(kind, slug, page)
  if (!term) return { title: suffix }
  const href = (kind === 'category' ? categoryHref : tagHref)(term.slug)
  return pageMetadata({
    site,
    title: `${term.name}${page > 1 ? ` (page ${page})` : ''} | News and stories | ${suffix}`,
    description: describe(term.description, `Stories about ${term.name} from ${suffix}.`),
    // Each later page is its own address, not a copy of the first (A-049).
    path: page > 1 ? `${href}?page=${page}` : href,
  })
}

export async function StoryListing({
  kind,
  slug,
  page: pageParam,
}: {
  kind: ListingKind
  slug: string
  page: unknown
}) {
  const page = pageNumber(pageParam)
  const { site, settings, operationsLink, term, listing } = await load(kind, slug, page)
  if (!site || !term || !listing) notFound()
  // A page past the end is not a page (a stale link after stories were archived).
  if (page > 1 && page > listing.totalPages) notFound()
  const base = kind === 'category' ? categoryHref(term.slug) : tagHref(term.slug)
  return (
    <>
      <SiteHeader siteName={site.name} settings={settings} />
      <main id="main">
        <Hero heading={term.name} intro={term.description} />
        <Section>
          <StoryGrid stories={listing.stories} headingLevel={2} empty="No stories here yet." />
          <Pagination base={base} page={listing.page} totalPages={listing.totalPages} />
        </Section>
      </main>
      <SiteFooter siteName={site.name} settings={settings} operationsLink={operationsLink} />
    </>
  )
}
