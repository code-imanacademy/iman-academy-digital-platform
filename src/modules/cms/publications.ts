// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T17:30Z | Version: 1
// The publications catalogue (F-017, R-077, AC-021; A-056): addresses, ISBN checking and display,
// the list of a publication-list block, and a publication's structured data. In Milestone 1 a
// publication is catalogued only: nothing here offers a purchase or a download (R-077); the shop of
// Milestone 2 (F-045, F-051) links a product to a publication later. Every read uses the public's
// access, so only published publications are listed (R-046).
import type { Payload } from 'payload'

import type { Media, Publication } from '../../payload-types'
import { absoluteUrl } from './seo'

type Id = number | string

export const PUBLICATIONS_BASE = '/en/news-and-stories/publications'
export const publicationHref = (slug: string) => `${PUBLICATIONS_BASE}/${slug}`

/** The digits (and a final X for ISBN-10) of an ISBN as typed, or null if it is not one. Pure. */
export function normaliseIsbn(value: string | null | undefined): string | null {
  if (!value) return null
  const compact = value.replace(/[\s-]/g, '').toUpperCase()
  if (/^\d{9}[\dX]$/.test(compact)) {
    const sum = [...compact].reduce((s, c, i) => s + (c === 'X' ? 10 : Number(c)) * (10 - i), 0)
    return sum % 11 === 0 ? compact : null
  }
  if (/^97[89]\d{10}$/.test(compact)) {
    const sum = [...compact].reduce((s, c, i) => s + Number(c) * (i % 2 ? 3 : 1), 0)
    return sum % 10 === 0 ? compact : null
  }
  return null
}

/** A publication as a list shows it. */
export interface PublicationSummary {
  id: Id
  title: string
  href: string
  authors: string | null
  edition: string | null
  year: number | null
  cover: Media | null
}

const toSummary = (p: Publication): PublicationSummary => ({
  id: p.id,
  title: p.title,
  href: publicationHref(p.slug),
  authors: p.authors ?? null,
  edition: p.edition ?? null,
  year: p.year ?? null,
  cover: p.cover && typeof p.cover === 'object' ? p.cover : null,
})

/** The published publications of a site, newest first, then by title. */
export async function listPublications(
  payload: Payload,
  site: Id,
  limit = 48,
): Promise<PublicationSummary[]> {
  const found = await payload.find({
    collection: 'publications',
    where: { site: { equals: site } },
    sort: ['-year', 'title'],
    limit,
    depth: 1,
    overrideAccess: false,
  })
  return found.docs.map(toSummary)
}

/** The published publication of the site at its address, or null. */
export async function findPublication(payload: Payload, site: Id, slug: string) {
  const found = await payload.find({
    collection: 'publications',
    where: { and: [{ site: { equals: site } }, { slug: { equals: slug } }] },
    limit: 1,
    depth: 1,
    overrideAccess: false,
  })
  return found.docs[0] ?? null
}

/** A page's blocks with each publication-list block's publications attached. */
export async function withPublicationLists<B extends { blockType: string }>(
  payload: Payload,
  site: Id,
  blocks: B[],
): Promise<Array<B & { publications?: PublicationSummary[] }>> {
  if (!blocks.some((b) => b.blockType === 'publicationList')) return blocks
  const publications = await listPublications(payload, site)
  return blocks.map((b) => (b.blockType === 'publicationList' ? { ...b, publications } : b))
}

/** schema.org Book of a published publication (F-030). Pure. */
export function publicationLd(origin: string, p: Publication, image?: string | null) {
  const url = absoluteUrl(origin, publicationHref(p.slug))
  return {
    '@context': 'https://schema.org',
    '@type': 'Book',
    '@id': `${url}#book`,
    url,
    name: p.title,
    ...(p.summary ? { description: p.summary } : {}),
    ...(p.authors ? { author: { '@type': 'Person', name: p.authors } } : {}),
    ...(p.edition ? { bookEdition: p.edition } : {}),
    ...(p.isbn ? { isbn: p.isbn } : {}),
    ...(p.year ? { datePublished: String(p.year) } : {}),
    ...(image ? { image: [new URL(image, origin).toString()] } : {}),
    publisher: { '@id': `${origin}/#organisation` },
  }
}
