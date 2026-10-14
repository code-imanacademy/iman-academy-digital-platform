// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-03T12:50Z | Version: 1
// Unit tests of the AC-041 check's pure parts (F-030, R-090): it reads a sitemap's addresses, finds
// a missing title, description or canonical URL, and catches a sitemap that leaves out a published
// address or lists an unpublished one.
import { describe, expect, it } from 'vitest'

import { auditHead, compareListing, sitemapLocs } from './seo-check'

const head = (inner: string) => `<!DOCTYPE html><html><head>${inner}</head><body></body></html>`
const URL_A = 'https://iman.academy/admissions'

describe('the AC-041 check', () => {
  it('reads the addresses of a sitemap, decoding XML entities', () => {
    const xml = `<?xml version="1.0"?><urlset><url><loc>https://iman.academy/</loc></url>
      <url><loc> https://iman.academy/a?x=1&amp;y=2 </loc><lastmod>2026-10-03</lastmod></url></urlset>`
    expect(sitemapLocs(xml)).toEqual(['https://iman.academy/', 'https://iman.academy/a?x=1&y=2'])
  })

  it('passes a page with a title, a description and the expected canonical URL', () => {
    const html = head(
      `<title>Admissions | Iman Academy</title><meta name="description" content="How to apply."/>` +
        `<link rel="canonical" href="${URL_A}"/>`,
    )
    expect(auditHead(html, URL_A)).toEqual({
      title: 'Admissions | Iman Academy',
      description: 'How to apply.',
      canonical: URL_A,
      problems: [],
    })
  })

  it('names each missing part, and a canonical URL that points elsewhere', () => {
    expect(auditHead(head('<title> </title>'), URL_A).problems).toEqual([
      'no title',
      'no meta description',
      'no canonical URL',
    ])
    const wrong = head(
      `<title>T</title><meta content="D" name="description"><link href="https://iman.academy/" rel="canonical">`,
    )
    expect(auditHead(wrong, URL_A).problems).toEqual([
      `canonical is https://iman.academy/, expected ${URL_A}`,
    ])
  })

  it('the home address with or without its final slash is one canonical URL, a different path is not', () => {
    const home = (href: string) =>
      head(
        `<title>T</title><meta name="description" content="D"/><link rel="canonical" href="${href}"/>`,
      )
    expect(auditHead(home('https://iman.academy'), 'https://iman.academy/').problems).toEqual([])
    expect(
      auditHead(home('https://iman.academy/a'), 'https://iman.academy/').problems,
    ).toHaveLength(1)
  })

  it('an Open Graph description does not count as the meta description', () => {
    const html = head(
      `<title>T</title><meta property="og:description" content="D"/><link rel="canonical" href="${URL_A}"/>`,
    )
    expect(auditHead(html, URL_A).problems).toEqual(['no meta description'])
  })

  it('finds published addresses the sitemap leaves out, listed ones that are not published, and repeats', () => {
    expect(
      compareListing(
        ['https://x/a', 'https://x/draft', 'https://x/a'],
        ['https://x/a', 'https://x/b'],
      ),
    ).toEqual({
      missing: ['https://x/b'],
      unexpected: ['https://x/draft'],
      duplicates: ['https://x/a'],
    })
  })
})
