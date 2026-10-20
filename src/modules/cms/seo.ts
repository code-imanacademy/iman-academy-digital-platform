// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-03T11:30Z | Version: 2 (2026-10-20: another site keeps the main address port, for trust.localhost, F-037)
// Search engines (F-030, R-090, AC-041, A-049): the canonical address, title, description, social
// preview and structured data of every public page, and whether the environment may be indexed at
// all. Only production is indexed; staging and development never are, whatever their address.
import type { Metadata, MetadataRoute } from 'next'

import { getEnv } from '../system/env'

/** A site as the public pages know it. */
export type SeoSite = { key?: string | null; name?: string | null; domain?: string | null }

export const DESCRIPTION_LIMIT = 160

/** Whether this environment may be indexed: production only (A-049). */
export function indexable(env: { IADP_ENV: string } = getEnv()): boolean {
  return env.IADP_ENV === 'production'
}

/**
 * robots.txt as Next's metadata route takes it. Production: everything but staff and system
 * addresses, with images (served under /api/media/file) allowed, and the sitemap named. Anywhere
 * else: nothing (A-049). Pure.
 */
export function robotsRules(origin: string, env: { IADP_ENV: string }): MetadataRoute.Robots {
  if (!indexable(env)) return { rules: [{ userAgent: '*', disallow: '/' }] }
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/api/media/file/'],
        // Crawlers apply the longest matching rule (RFC 9309), so "Allow: /" does not open the
        // disallowed paths. Trailing slashes keep a page such as /administration-office crawlable.
        disallow: ['/admin/', '/api/', '/staff/', '/next/'],
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
  }
}

/**
 * The address a site is published at, without a trailing slash: SITE_URL_MAIN for the main site,
 * the site's own domain for any other, and SITE_URL_MAIN for a site with no domain yet. Pure.
 */
export function siteOrigin(site: SeoSite | null | undefined, mainUrl: string): string {
  const main = mainUrl.replace(/\/+$/, '')
  if (!site || site.key === 'main' || !site.domain) return main
  // The other site's host on the main address's protocol and port: on a developer PC the Trust is
  // trust.localhost:3100 beside localhost:3100; in production both use the default port.
  const { protocol, port } = new URL(main)
  return `${protocol}//${site.domain.toLowerCase()}${port ? `:${port}` : ''}`
}

/** The absolute address of a path on a site: "/" for the home page. Pure. */
export function absoluteUrl(origin: string, path: string): string {
  const clean = path === '' || path === '/' ? '/' : `/${path.replace(/^\/+/, '')}`
  return `${origin}${clean}`
}

/** A page's path from its slug: "home" is "/". Pure. */
export const pagePath = (slug: string) => (slug === 'home' ? '/' : `/${slug}`)

/**
 * A description for search results: the first text given that has words, with its whitespace
 * collapsed, cut at a word boundary under the limit with an ellipsis. Undefined when none has. Pure.
 */
export function describe(...candidates: Array<string | null | undefined>): string | undefined {
  for (const c of candidates) {
    const text = (c ?? '').replace(/\s+/g, ' ').trim()
    if (!text) continue
    if (text.length <= DESCRIPTION_LIMIT) return text
    const cut = text.slice(0, DESCRIPTION_LIMIT - 1)
    const space = cut.lastIndexOf(' ')
    return `${(space > 80 ? cut.slice(0, space) : cut).replace(/[\s,;:.-]+$/, '')}…`
  }
  return undefined
}

export type PageSeo = {
  site: SeoSite | null
  /** The full title, already joined with the site's suffix. */
  title: string
  description?: string
  /** The path on the site, such as "/admissions"; a query only for a listing's later pages. */
  path: string
  type?: 'website' | 'article'
  /** An absolute or site-relative address of an image the public may see. */
  image?: { url: string; width?: number | null; height?: number | null; alt?: string | null } | null
  publishedTime?: string | null
  modifiedTime?: string | null
}

/** Next's metadata for a public page: title, description, canonical, robots and social preview. */
export function pageMetadata(input: PageSeo, env = getEnv()): Metadata {
  const origin = siteOrigin(input.site, env.SITE_URL_MAIN)
  const url = absoluteUrl(origin, input.path)
  const image = input.image
    ? {
        url: new URL(input.image.url, origin).toString(),
        ...(input.image.width ? { width: input.image.width } : {}),
        ...(input.image.height ? { height: input.image.height } : {}),
        ...(input.image.alt ? { alt: input.image.alt } : {}),
      }
    : null
  const index = indexable(env)
  return {
    metadataBase: new URL(origin),
    title: input.title,
    description: input.description,
    alternates: { canonical: url },
    robots: { index, follow: index },
    openGraph: {
      type: input.type ?? 'website',
      url,
      title: input.title,
      ...(input.description ? { description: input.description } : {}),
      ...(input.site?.name ? { siteName: input.site.name } : {}),
      locale: 'en_GB',
      ...(image ? { images: [image] } : {}),
      ...(input.type === 'article' && input.publishedTime
        ? { publishedTime: input.publishedTime }
        : {}),
      ...(input.type === 'article' && input.modifiedTime
        ? { modifiedTime: input.modifiedTime }
        : {}),
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title: input.title,
      ...(input.description ? { description: input.description } : {}),
      ...(image ? { images: [image.url] } : {}),
    },
  }
}

// Structured data (schema.org JSON-LD). Each builder is pure and returns a plain object.

export function organisationLd(site: SeoSite | null, origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'School',
    '@id': `${origin}/#organisation`,
    name: site?.name || 'Iman Academy',
    url: `${origin}/`,
  }
}

export function websiteLd(site: SeoSite | null, origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    name: site?.name || 'Iman Academy',
    url: `${origin}/`,
    publisher: { '@id': `${origin}/#organisation` },
    inLanguage: 'en',
  }
}

/** A trail from the home page: each crumb a name and a path. Pure. */
export function breadcrumbLd(origin: string, crumbs: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(origin, c.path),
    })),
  }
}

export function articleLd(
  origin: string,
  input: {
    path: string
    headline: string
    description?: string
    image?: string | null
    datePublished?: string | null
    dateModified?: string | null
    authorName?: string | null
  },
) {
  const url = absoluteUrl(origin, input.path)
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    mainEntityOfPage: url,
    headline: input.headline.slice(0, 110),
    ...(input.description ? { description: input.description } : {}),
    ...(input.image ? { image: [new URL(input.image, origin).toString()] } : {}),
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
    author: input.authorName
      ? { '@type': 'Person', name: input.authorName }
      : { '@id': `${origin}/#organisation` },
    publisher: { '@id': `${origin}/#organisation` },
    inLanguage: 'en',
  }
}

/**
 * JSON for a script element: "<" is escaped so no text in the data (a title, a description) can
 * close the element or open another. The element is data and never runs as script, so nothing
 * else needs escaping. Pure.
 */
export function jsonLdText(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

/**
 * The crumbs of a page at a nested address: the home page, then each ancestor page that is
 * published, then the page itself. `titles` maps a slug to its published page's title. Pure.
 */
export function pageCrumbs(
  slug: string,
  title: string,
  titles: Map<string, string>,
  homeName: string,
): Array<{ name: string; path: string }> {
  const crumbs = [{ name: homeName, path: '/' }]
  if (slug === 'home') return crumbs
  const parts = slug.split('/')
  for (let i = 1; i < parts.length; i++) {
    const ancestor = parts.slice(0, i).join('/')
    const name = titles.get(ancestor)
    if (name) crumbs.push({ name, path: pagePath(ancestor) })
  }
  crumbs.push({ name: title, path: pagePath(slug) })
  return crumbs
}

/** The slugs of a nested page's ancestors: "a/b/c" gives "a" and "a/b". Pure. */
export function ancestorSlugs(slug: string): string[] {
  const parts = slug.split('/')
  return parts.slice(1).map((_, i) => parts.slice(0, i + 1).join('/'))
}
