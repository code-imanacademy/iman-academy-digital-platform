// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-03T12:40Z | Version: 1
// The SEO check of AC-041 (F-030, R-090): every published page has a title, a meta description and
// a canonical URL, and the sitemap lists every published public URL and no unpublished one. These
// are its pure parts; src/scripts/seo-check.ts reads the site and the database.

/** The addresses a sitemap lists, in order. Pure. */
export function sitemapLocs(xml: string): string[] {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => decodeXml(m[1]!))
}

const decodeXml = (s: string) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')

/** An attribute of the first tag matching a test, read loosely from HTML. Pure. */
function attribute(html: string, tag: RegExp, name: string): string | null {
  for (const m of html.matchAll(/<(?:meta|link)\b[^>]*>/gi)) {
    if (!tag.test(m[0])) continue
    const value = new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i').exec(m[0])
    return value ? decodeXml(value[2] ?? value[3] ?? '') : null
  }
  return null
}

export type PageFindings = {
  title: string | null
  description: string | null
  canonical: string | null
  problems: string[]
}

/** What a page's head says to search engines, and what AC-041 finds missing or wrong. Pure. */
export function auditHead(html: string, expectedCanonical: string): PageFindings {
  const title = /<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1]?.trim() || null
  const description =
    attribute(html, /\bname\s*=\s*["']description["']/i, 'content')?.trim() || null
  const canonical = attribute(html, /\brel\s*=\s*["']canonical["']/i, 'href')
  const problems: string[] = []
  if (!title) problems.push('no title')
  if (!description) problems.push('no meta description')
  if (!canonical) problems.push('no canonical URL')
  else if (sameUrl(canonical) !== sameUrl(expectedCanonical))
    problems.push(`canonical is ${canonical}, expected ${expectedCanonical}`)
  return { title, description, canonical, problems }
}

/**
 * A URL in one spelling, so "https://x" and "https://x/" (one address; Next writes the home
 * page's canonical without the slash) compare equal, and an unparsable one compares as itself.
 */
function sameUrl(url: string): string {
  try {
    return new URL(url).href
  } catch {
    return url
  }
}

/** The published addresses missing from the sitemap, and the listed ones that are not published. */
export function compareListing(listed: string[], published: Iterable<string>) {
  const listedSet = new Set(listed)
  const publishedSet = new Set(published)
  return {
    missing: [...publishedSet].filter((u) => !listedSet.has(u)).sort(),
    unexpected: [...listedSet].filter((u) => !publishedSet.has(u)).sort(),
    duplicates: listed.filter((u, i) => listed.indexOf(u) !== i),
  }
}
