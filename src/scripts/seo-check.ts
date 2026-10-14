// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-03T12:45Z | Version: 1
// pnpm seo:check
// The SEO check of AC-041 (F-030, R-090) for the main site: reads /sitemap.xml from the running
// site, opens every page it lists, and checks each has a title, a meta description and a canonical
// URL equal to its sitemap address. Then compares the sitemap with the database's own record of
// what is published (workflow state, read with full access, independent of the public read the
// sitemap uses): every published page, story and non-empty category or tag must be listed, and
// nothing else. Reads only. IADP_SEO_BASE is the address to fetch from (default SITE_URL_MAIN),
// such as http://app:3000 from a container beside staging. Exits 1 unless everything passes.
import config from '@payload-config'
import { getPayload, type Where } from 'payload'

import { auditHead, compareListing, sitemapLocs } from '../modules/cms/seo-check'
import { absoluteUrl, pagePath, siteOrigin } from '../modules/cms/seo'
import { categoryHref, storyHref, tagHref } from '../modules/cms/stories'
import { getEnv } from '../modules/system/env'

type Id = number | string
const idOf = (v: unknown): Id | null =>
  v == null ? null : typeof v === 'object' ? ((v as { id?: Id }).id ?? null) : (v as Id)

const env = getEnv()
const payload = await getPayload({ config })
const site = (
  await payload.find({
    collection: 'sites',
    where: { key: { equals: 'main' } },
    limit: 1,
    overrideAccess: true,
  })
).docs[0]
if (!site) {
  console.error('seo check: no main site')
  process.exit(1)
}
const origin = siteOrigin(site, env.SITE_URL_MAIN)
const base = (process.env.IADP_SEO_BASE || origin).replace(/\/+$/, '')
// The sitemap names the site's public address; fetch each page from the base instead.
const fetchable = (url: string) => (url.startsWith(origin) ? base + url.slice(origin.length) : url)

const sitemapResponse = await fetch(`${base}/sitemap.xml`)
if (!sitemapResponse.ok) {
  console.error(`seo check: /sitemap.xml answered ${sitemapResponse.status}`)
  process.exit(1)
}
const listed = sitemapLocs(await sitemapResponse.text())

// What is published, by the workflow's own record.
const publishedOfSite: Where = {
  and: [{ site: { equals: site.id } }, { workflowState: { equals: 'published' } }],
}
const pages = (
  await payload.find({
    collection: 'pages',
    where: publishedOfSite,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
).docs
const stories = (
  await payload.find({
    collection: 'stories',
    where: publishedOfSite,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
).docs
const categoryIds = new Set(stories.map((s) => idOf(s.category)).filter((v) => v != null))
const tagIds = new Set(stories.flatMap((s) => (s.tags ?? []).map(idOf)).filter((v) => v != null))
const terms = async (collection: 'story-categories' | 'story-tags', ids: Set<Id>) =>
  ids.size
    ? (
        await payload.find({
          collection,
          where: { and: [{ site: { equals: site.id } }, { id: { in: [...ids] } }] },
          pagination: false,
          depth: 0,
          overrideAccess: true,
        })
      ).docs
    : []
const published = [
  ...pages.map((p) => absoluteUrl(origin, pagePath(p.slug))),
  ...stories.map((s) => absoluteUrl(origin, storyHref(s.slug))),
  ...(await terms('story-categories', categoryIds)).map((c) =>
    absoluteUrl(origin, categoryHref(c.slug)),
  ),
  ...(await terms('story-tags', tagIds)).map((t) => absoluteUrl(origin, tagHref(t.slug))),
]
const listing = compareListing(listed, published)

// Each listed page, one at a time: the check is gentle on the site it reads.
const failures: Array<{ url: string; problems: string[] }> = []
let passed = 0
for (const url of listed) {
  const response = await fetch(fetchable(url), { redirect: 'manual' })
  if (response.status !== 200) {
    failures.push({ url, problems: [`answered ${response.status}`] })
    continue
  }
  const found = auditHead(await response.text(), url)
  if (found.problems.length) failures.push({ url, problems: found.problems })
  else passed++
}

console.info(`seo check of ${origin} (fetched from ${base})`)
console.info(
  `pages with a title, meta description and canonical URL: ${passed} of ${listed.length}`,
)
console.info(
  `published addresses in the sitemap: ${published.length - listing.missing.length} of ${published.length}`,
)
console.info(
  `listed addresses that are not published: ${listing.unexpected.length} of ${listed.length}`,
)
console.info(`addresses listed twice: ${listing.duplicates.length}`)
for (const f of failures) console.info(`  page ${f.url}: ${f.problems.join('; ')}`)
for (const u of listing.missing) console.info(`  missing from the sitemap: ${u}`)
for (const u of listing.unexpected) console.info(`  listed but not published: ${u}`)
for (const u of listing.duplicates) console.info(`  listed twice: ${u}`)
const ok =
  failures.length === 0 &&
  listing.missing.length === 0 &&
  listing.unexpected.length === 0 &&
  listing.duplicates.length === 0
console.info(ok ? 'AC-041: PASS' : 'AC-041: FAIL')
process.exit(ok ? 0 : 1)
