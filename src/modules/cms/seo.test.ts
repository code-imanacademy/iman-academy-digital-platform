// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-03T12:20Z | Version: 1
// Unit tests of the search-engine rules (F-030, R-090, AC-041, A-049): only production is indexed;
// canonical addresses are the site's own; descriptions fall back and are cut at a word; structured
// data cannot break out of its script element.
import { describe, expect, it } from 'vitest'

import {
  DESCRIPTION_LIMIT,
  absoluteUrl,
  ancestorSlugs,
  articleLd,
  breadcrumbLd,
  describe as describeText,
  indexable,
  jsonLdText,
  pageCrumbs,
  pageMetadata,
  pagePath,
  robotsRules,
  siteOrigin,
} from './seo'

const production = { IADP_ENV: 'production', SITE_URL_MAIN: 'https://iman.academy/' } as never
const staging = { IADP_ENV: 'staging', SITE_URL_MAIN: 'http://192.168.1.200:3100' } as never
const main = { key: 'main', name: 'Iman Academy', domain: 'iman.academy' }
const trust = { key: 'trust', name: 'Iman Academy Trust', domain: 'trust.iman.academy' }

describe('only production is indexed (A-049)', () => {
  it('production is indexable; staging, local and test are not', () => {
    expect(indexable({ IADP_ENV: 'production' })).toBe(true)
    for (const e of ['staging', 'local', 'test']) expect(indexable({ IADP_ENV: e })).toBe(false)
  })

  it('robots.txt turns every crawler away outside production', () => {
    expect(robotsRules('http://192.168.1.200:3100', { IADP_ENV: 'staging' })).toEqual({
      rules: [{ userAgent: '*', disallow: '/' }],
    })
  })

  it('in production it keeps crawlers out of staff and system addresses, allows images and names the sitemap', () => {
    const r = robotsRules('https://iman.academy', { IADP_ENV: 'production' })
    expect(r.sitemap).toBe('https://iman.academy/sitemap.xml')
    const rule = (Array.isArray(r.rules) ? r.rules[0] : r.rules)!
    expect(rule.allow).toContain('/api/media/file/')
    expect(rule.disallow).toEqual(expect.arrayContaining(['/admin/', '/api/', '/staff/']))
    // A page whose address starts with the same letters stays crawlable.
    expect((rule.disallow as string[]).some((d) => '/administration-office'.startsWith(d))).toBe(
      false,
    )
  })

  it('every page is marked noindex outside production, and indexable in it', () => {
    const input = { site: main, title: 'Admissions | Iman Academy', path: '/admissions' }
    expect(pageMetadata(input, staging).robots).toEqual({ index: false, follow: false })
    expect(pageMetadata(input, production).robots).toEqual({ index: true, follow: true })
  })
})

describe('canonical addresses are the site’s own (D-023)', () => {
  it('the main site uses SITE_URL_MAIN; another site its own domain; a site with no domain the main address', () => {
    expect(siteOrigin(main, 'https://iman.academy/')).toBe('https://iman.academy')
    expect(siteOrigin(trust, 'https://iman.academy')).toBe('https://trust.iman.academy')
    expect(siteOrigin({ key: 'trust', domain: null }, 'https://iman.academy')).toBe(
      'https://iman.academy',
    )
    expect(siteOrigin(null, 'http://localhost:3000')).toBe('http://localhost:3000')
    // On a developer PC the Trust shares the main address's port (F-037, A-064).
    expect(siteOrigin({ key: 'trust', domain: 'trust.localhost' }, 'http://localhost:3100')).toBe(
      'http://trust.localhost:3100',
    )
  })

  it('the home page is "/" and a nested page keeps its path', () => {
    expect(pagePath('home')).toBe('/')
    expect(pagePath('about/our-story')).toBe('/about/our-story')
    expect(absoluteUrl('https://iman.academy', '/')).toBe('https://iman.academy/')
    expect(absoluteUrl('https://iman.academy', 'admissions')).toBe(
      'https://iman.academy/admissions',
    )
  })

  it('the canonical, Open Graph address and image are absolute on the site', () => {
    const m = pageMetadata(
      {
        site: trust,
        title: 'Our work | Iman Academy Trust',
        description: 'What the Trust does.',
        path: '/our-work',
        image: { url: '/api/media/file/a.jpg', width: 1200, height: 800, alt: 'Pupils' },
      },
      production,
    )
    expect(m.alternates?.canonical).toBe('https://trust.iman.academy/our-work')
    expect(m.openGraph).toMatchObject({
      url: 'https://trust.iman.academy/our-work',
      siteName: 'Iman Academy Trust',
      images: [{ url: 'https://trust.iman.academy/api/media/file/a.jpg', width: 1200 }],
    })
    expect(m.twitter).toMatchObject({ card: 'summary_large_image' })
  })

  it('without an image the social card is the small one and names no image', () => {
    const m = pageMetadata({ site: main, title: 'Contact', path: '/contact' }, production)
    expect(m.twitter).toMatchObject({ card: 'summary' })
    expect(m.openGraph).not.toHaveProperty('images')
  })
})

describe('descriptions fall back and fit (A-049, AC-041)', () => {
  it('takes the first text that has words', () => {
    expect(describeText(undefined, '  ', 'The introduction.', 'The default.')).toBe(
      'The introduction.',
    )
    expect(describeText(null, '')).toBeUndefined()
  })

  it('collapses whitespace and cuts a long text at a word, under the limit', () => {
    const long = `${'Learning together '.repeat(20)}end`
    const d = describeText(long)!
    expect(d.length).toBeLessThanOrEqual(DESCRIPTION_LIMIT)
    expect(d.endsWith('…')).toBe(true)
    expect(d).not.toMatch(/\s…$/)
    expect(describeText('One\n\n  two')).toBe('One two')
  })
})

describe('structured data', () => {
  it('cannot close its script element, whatever the content says', () => {
    const text = jsonLdText({ headline: '</script><script>alert(1)</script>' })
    expect(text).not.toContain('<')
    expect(JSON.parse(text).headline).toBe('</script><script>alert(1)</script>')
  })

  it('a breadcrumb trail lists each published ancestor in order, then the page', () => {
    expect(ancestorSlugs('a/b/c')).toEqual(['a', 'a/b'])
    expect(ancestorSlugs('a')).toEqual([])
    const titles = new Map([['about', 'About us']])
    // "about/history" has no published page, so it is left out of the trail.
    const crumbs = pageCrumbs('about/history/founders', 'Our founders', titles, 'Iman Academy')
    expect(crumbs).toEqual([
      { name: 'Iman Academy', path: '/' },
      { name: 'About us', path: '/about' },
      { name: 'Our founders', path: '/about/history/founders' },
    ])
    const ld = breadcrumbLd('https://iman.academy', crumbs)
    expect(ld.itemListElement.map((i) => [i.position, i.item])).toEqual([
      [1, 'https://iman.academy/'],
      [2, 'https://iman.academy/about'],
      [3, 'https://iman.academy/about/history/founders'],
    ])
  })

  it('an article names its author when the story has one, otherwise the organisation', () => {
    const base = { path: '/en/news-and-stories/stories/x', headline: 'Sports day' }
    expect(articleLd('https://iman.academy', { ...base, authorName: 'A. Teacher' }).author).toEqual(
      { '@type': 'Person', name: 'A. Teacher' },
    )
    expect(articleLd('https://iman.academy', base).author).toEqual({
      '@id': 'https://iman.academy/#organisation',
    })
  })
})
