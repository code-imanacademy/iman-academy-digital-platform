// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T09:15Z | Version: 1
// The inventory's dispositions and its check (F-005: R-064, AC-006; D-084, D-085, D-097). Tests
// src/modules/migration/inventory.ts and src/modules/migration/csv.ts.
import { describe, expect, it } from 'vitest'

import { formatCsv, parseCsv } from './csv'
import {
  addressFate,
  applyDispositions,
  inventoryReport,
  keptFile,
  plannedRedirects,
} from './inventory'

const row = (type: string, url: string) => ({ key: url, type, url })

describe('addressFate (D-084, D-085)', () => {
  it('keeps the home page, pages and the Trust site where they are', () => {
    for (const [type, url] of [
      ['front-page', 'https://iman.academy/'],
      ['page', 'https://iman.academy/our-journey/'],
      ['page', 'https://iman.academy/en/explore/our-founding/'],
      ['trust-subdomain', 'https://trust.iman.academy/'],
    ])
      expect(addressFate(row(type!, url!))).toEqual({
        disposition: 'keep',
        target: '',
        approval: 'D-084',
      })
  })

  it('merges the three duplicate pages into the page that stays', () => {
    expect(addressFate(row('page', 'https://iman.academy/admissions/'))).toEqual({
      disposition: 'merge',
      target: 'https://iman.academy/en/explore/admissions-page/',
      approval: 'D-084',
    })
    expect(addressFate(row('page', 'https://iman.academy/our-curriculum-2/'))?.target).toBe(
      'https://iman.academy/en/explore/our-curriculum/',
    )
  })

  it('redirects the six empty old pages to their newer pages under D-097', () => {
    expect(addressFate(row('page', 'https://iman.academy/learning/'))).toEqual({
      disposition: 'redirect',
      target: 'https://iman.academy/en/explore/our-curriculum/',
      approval: 'D-097',
    })
    expect(addressFate(row('page', 'https://iman.academy/girls-section/'))?.target).toBe(
      'https://iman.academy/en/explore/our-learners/',
    )
    expect(addressFate(row('page', 'https://iman.academy/sdg-action/'))?.target).toBe(
      'https://iman.academy/en/student-life/the-community-helper/',
    )
  })

  it('moves news to /en/news-and-stories/', () => {
    expect(addressFate(row('post', 'https://iman.academy/igcse-2020-achievement/'))).toEqual({
      disposition: 'redirect',
      target: 'https://iman.academy/en/news-and-stories/stories/igcse-2020-achievement',
      approval: 'D-085',
    })
    expect(
      addressFate(row('category-archive', 'https://iman.academy/category/achievements/'))?.target,
    ).toBe('https://iman.academy/en/news-and-stories/category/achievements')
    expect(addressFate(row('tag-archive', 'https://iman.academy/tag/sports/'))?.target).toBe(
      'https://iman.academy/en/news-and-stories/tag/sports',
    )
    expect(addressFate(row('author-archive', 'https://iman.academy/author/someone/'))?.target).toBe(
      'https://iman.academy/en/news-and-stories',
    )
  })

  it('sends the four empty tags to the news listing under D-084', () => {
    expect(addressFate(row('tag-archive', 'https://iman.academy/tag/avada/'))).toEqual({
      disposition: 'redirect',
      target: 'https://iman.academy/en/news-and-stories',
      approval: 'D-084',
    })
  })

  it('guesses nothing: an unknown type or an unreadable address has no rule', () => {
    expect(addressFate(row('attachment', 'https://iman.academy/x/'))).toBeNull()
    expect(addressFate(row('page', 'not a url'))).toBeNull()
    expect(addressFate(row('category-archive', 'https://iman.academy/odd/'))).toBeNull()
  })
})

describe('applyDispositions', () => {
  const csv =
    'key,type,url,notes\np1,page,https://iman.academy/a/,"x, y"\np2,widget,https://iman.academy/b/,\n'

  it('adds the three columns, fills rows by the rule and lists the uncovered ones', () => {
    const result = applyDispositions(csv, addressFate, (r) => r.key!)
    expect(parseCsv(result.text)).toEqual([
      ['key', 'type', 'url', 'notes', 'disposition', 'target_url', 'approval'],
      ['p1', 'page', 'https://iman.academy/a/', 'x, y', 'keep', '', 'D-084'],
      ['p2', 'widget', 'https://iman.academy/b/', '', '', '', ''],
    ])
    expect(result).toMatchObject({ filled: 1, alreadySet: 0, uncovered: ['p2'] })
  })

  it('never replaces a disposition already recorded, and a second run changes nothing', () => {
    const byHand = formatCsv([
      ['key', 'type', 'url', 'disposition', 'target_url', 'approval'],
      ['p1', 'page', 'https://iman.academy/a/', 'retire', '', 'D-999'],
    ])
    const once = applyDispositions(byHand, addressFate, (r) => r.key!)
    expect(once.text).toBe(byHand)
    expect(once).toMatchObject({ filled: 0, alreadySet: 1 })
    const first = applyDispositions(csv, addressFate, (r) => r.key!).text
    expect(applyDispositions(first, addressFate, (r) => r.key!).text).toBe(first)
  })
})

describe('inventoryReport (AC-006)', () => {
  const urls = (n: Record<string, number>, disposed = true) =>
    formatCsv([
      ['key', 'type', 'url', 'disposition', 'target_url', 'approval'],
      ...Object.entries(n).flatMap(([type, count]) =>
        Array.from({ length: count }, (_, i) => [
          `${type}-${i}`,
          type,
          `https://iman.academy/${type}-${i}/`,
          disposed ? 'keep' : '',
          '',
          disposed ? 'D-084' : '',
        ]),
      ),
    ])
  const full = { page: 72, post: 28, 'category-archive': 5, 'tag-archive': 7, 'author-archive': 1 }
  const media = (count: number) =>
    formatCsv([
      ['wp_id', 'source_url', 'disposition', 'target_url', 'approval'],
      ...Array.from({ length: count }, (_, i) => [
        String(i),
        `https://iman.academy/m${i}.jpg`,
        'keep',
        '',
        'D-084',
      ]),
    ])
  const downloads = formatCsv([
    ['kind', 'url_or_selector', 'disposition', 'target_url', 'approval'],
    ['download', 'https://iman.academy/f.pdf', 'keep', '', 'D-084'],
  ])

  it('passes with every class complete and every row dispositioned and approved', () => {
    const report = inventoryReport({ urls: urls(full), media: media(863), downloads })
    expect(report.pass).toBe(true)
    expect(report.rows).toBe(72 + 28 + 5 + 7 + 1 + 863 + 1)
  })

  it('fails when a class is short of its audit total', () => {
    const report = inventoryReport({ urls: urls(full), media: media(843), downloads })
    expect(report.pass).toBe(false)
    expect(report.classes.find((c) => c.name === 'media')).toEqual({
      name: 'media',
      found: 843,
      expected: 863,
    })
  })

  it('fails on a row without a disposition, an approval or a target', () => {
    expect(
      inventoryReport({ urls: urls(full, false), media: media(863), downloads }).withoutDisposition,
    ).toHaveLength(113)
    const bad = formatCsv([
      ['key', 'type', 'url', 'disposition', 'target_url', 'approval'],
      ['a', 'page', 'https://iman.academy/a/', 'redirect', '', 'D-084'],
      ['b', 'page', 'https://iman.academy/b/', 'keep', '', ''],
      ['c', 'page', 'https://iman.academy/c/', 'delete', '', 'D-084'],
    ])
    expect(inventoryReport({ urls: bad, media: media(863), downloads }).invalid).toEqual([
      'url a: redirect without a target',
      'url b: no approval reference',
      'url c: unknown disposition "delete"',
    ])
  })
})

describe('plannedRedirects', () => {
  it('lists redirect and merge rows as paths on their own host', () => {
    const text = formatCsv([
      ['key', 'type', 'url', 'disposition', 'target_url', 'approval'],
      [
        'p',
        'post',
        'https://iman.academy/a/',
        'redirect',
        'https://iman.academy/en/news-and-stories/stories/a',
        'D-085',
      ],
      ['m', 'page', 'https://iman.academy/b/', 'merge', 'https://iman.academy/en/b/', 'D-084'],
      ['k', 'page', 'https://iman.academy/c/', 'keep', '', 'D-084'],
      ['x', 'page', 'https://iman.academy/d/', 'redirect', 'https://trust.iman.academy/', 'D-084'],
    ])
    expect(plannedRedirects(text)).toEqual({
      planned: [
        {
          key: 'p',
          host: 'iman.academy',
          source: '/a/',
          target: '/en/news-and-stories/stories/a',
          approval: 'D-085',
        },
        { key: 'm', host: 'iman.academy', source: '/b/', target: '/en/b/', approval: 'D-084' },
      ],
      skipped: ['x: target on another host (trust.iman.academy), added by hand if wanted'],
    })
  })

  it('keptFile keeps every media file and download under D-084', () => {
    expect(keptFile()).toEqual({ disposition: 'keep', target: '', approval: 'D-084' })
  })
})
