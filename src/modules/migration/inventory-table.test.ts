// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-14T06:20Z | Version: 1
// The migration inventory as table rows and its check (F-005, MG-019: R-064, AC-006; MG-015's link
// to the redirects). Tests src/modules/migration/inventory-table.ts.
import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import {
  changedItemFields,
  inventoryItems,
  itemKey,
  redirectLinks,
  tableReport,
  type InventoryItem,
} from './inventory-table'

const URLS = [
  'key,type,url,wp_id,disposition,target_url,approval',
  'page-1,page,https://iman.academy/our-journey/,1,keep,,D-084',
  'post-2,post,https://iman.academy/a-story/,2,redirect,https://iman.academy/en/news-and-stories/stories/a-story,D-085',
  'legacy-x,legacy-slug,https://iman.academy/x/,,redirect,https://iman.academy/en/x/,D-084',
  'trust-home,trust-subdomain,https://trust.iman.academy/,,keep,,D-084',
  'page-9,page,https://iman.academy/undecided/,9,,,',
].join('\n')
const MEDIA = [
  'wp_id,source_url,disposition,target_url,approval',
  '30,https://iman.academy/wp-content/uploads/a.jpg,keep,,D-084',
].join('\n')
const DOWNLOADS = [
  'kind,url_or_selector,found_on_url,fields_summary,disposition,target_url,approval',
  'download,https://iman.academy/wp-content/uploads/form.pdf,https://iman.academy/en/admissions/,,keep,,D-084',
  'form,#wpcf7-f1,https://iman.academy/contact/,name:text; email:email,keep,,D-084',
].join('\n')
const files = { urls: URLS, media: MEDIA, downloads: DOWNLOADS }

describe('inventoryItems (MG-019)', () => {
  const { items, problems } = inventoryItems(files)
  const by = (key: string) => items.find((i) => i.sourceKey === key)!

  it('makes one row per file row, with nothing left unread', () => {
    expect(problems).toEqual([])
    expect(items).toHaveLength(8)
  })

  it('keys addresses by their inventory key and media by their WordPress id', () => {
    expect(by('page-1')).toMatchObject({
      siteKey: 'main',
      kind: 'url',
      sourcePath: '/our-journey/',
      wpId: 1,
      disposition: 'keep',
      targetPath: null,
      approvalRef: 'D-084',
      subKey: '',
    })
    expect(by('media-30')).toMatchObject({
      kind: 'media',
      wpId: 30,
      sourcePath: '/wp-content/uploads/a.jpg',
    })
  })

  it('stores a same-host target as a path, and an address WordPress redirects today as kind redirect', () => {
    expect(by('post-2')).toMatchObject({
      kind: 'url',
      targetPath: '/en/news-and-stories/stories/a-story',
    })
    expect(by('legacy-x')).toMatchObject({ kind: 'redirect', targetPath: '/en/x/' })
  })

  it('puts the Trust address on the Trust site', () => {
    expect(by('trust-home').siteKey).toBe('trust')
  })

  it('keeps a form as field names and types only, on the page that holds it', () => {
    const form = items.find((i) => i.kind === 'form')!
    expect(form).toMatchObject({
      sourceKey: 'form-/contact/##wpcf7-f1',
      sourcePath: '/contact/',
      formFields: 'name:text; email:email',
    })
    expect(items.find((i) => i.kind === 'download')!.sourceKey).toBe(
      'download-/wp-content/uploads/form.pdf',
    )
  })

  it('leaves an undecided row undecided rather than guessing', () => {
    expect(by('page-9')).toMatchObject({ disposition: null, approvalRef: null })
  })

  it('refuses an address on another host, an unknown disposition, media with no id and a repeated key', () => {
    const bad = inventoryItems({
      urls: [
        'key,type,url,disposition,approval',
        'p1,page,https://example.org/a/,keep,D-084',
        'p2,page,https://iman.academy/b/,delete,D-084',
        'p3,page,https://iman.academy/c/,keep,D-084',
        'p3,page,https://iman.academy/c/,keep,D-084',
      ].join('\n'),
      media: 'wp_id,source_url\n,https://iman.academy/wp-content/uploads/b.jpg',
      downloads: 'kind,url_or_selector',
    })
    expect(bad.problems).toEqual([
      'p1: address https://example.org/a/ is not on an old host',
      'p2: unknown disposition "delete"',
      'media https://iman.academy/wp-content/uploads/b.jpg: no WordPress id',
      'p3: appears twice',
    ])
  })

  it('reads the real inventory with no problem and one row per file row', () => {
    const read = (n: string) => readFileSync(`engineering/migration/${n}`, 'utf8')
    const real = inventoryItems({
      urls: read('url-inventory.csv'),
      media: read('media-inventory.csv'),
      downloads: read('downloads-and-forms.csv'),
    })
    expect(real.problems).toEqual([])
    const lines = (n: string) => read(n).trim().split(/\r?\n/).length - 1
    expect(real.items.length).toBeLessThanOrEqual(
      lines('url-inventory.csv') + lines('media-inventory.csv') + lines('downloads-and-forms.csv'),
    )
    expect(new Set(real.items.map(itemKey)).size).toBe(real.items.length)
    expect(real.items.every((i) => i.disposition && i.approvalRef)).toBe(true)
  })
})

describe('changedItemFields', () => {
  it('names only the fields that differ, treating missing as empty', () => {
    const [i] = inventoryItems(files).items
    expect(changedItemFields({ ...i, formFields: undefined }, i!)).toEqual([])
    expect(changedItemFields({ ...i, disposition: 'retire' }, i!)).toEqual(['disposition'])
  })
})

describe('tableReport (AC-006 against the table)', () => {
  const { items } = inventoryItems(files)

  it('fails while a row has no disposition, and counts each kind N of M', () => {
    const r = tableReport(items, items)
    expect(r.pass).toBe(false)
    expect(r.withoutDisposition).toEqual(['page-9'])
    expect(r.withDisposition).toBe(7)
    expect(r.kinds.find((k) => k.kind === 'url')).toEqual({ kind: 'url', found: 4, expected: 4 })
  })

  it('passes when every row is decided and approved and the table equals the files', () => {
    const decided = items.filter((i) => i.disposition)
    expect(tableReport(decided, decided).pass).toBe(true)
  })

  it('fails on a missing row, an extra row, a missing approval and a redirect without a target', () => {
    const decided = items.filter((i) => i.disposition)
    expect(tableReport(decided.slice(1), decided).kinds.some((k) => k.found < k.expected)).toBe(
      true,
    )
    const extra: InventoryItem = { ...decided[0]!, sourceKey: 'gone-1' }
    expect(tableReport([...decided, extra], decided).notInFiles).toEqual(['gone-1'])
    const broken = decided.map((i) =>
      i.sourceKey === 'post-2' ? { ...i, targetPath: null, approvalRef: null } : i,
    )
    expect(tableReport(broken, decided).invalid).toEqual([
      'post-2: no approval reference',
      'post-2: redirect without a target',
    ])
  })
})

describe('redirectLinks (MG-015)', () => {
  const { items } = inventoryItems(files)

  it('needs exactly one imported redirect for each same-site redirect or merge row', () => {
    const ok = redirectLinks(items, [
      { siteKey: 'main', inventoryKey: 'post-2' },
      { siteKey: 'main', inventoryKey: 'legacy-x' },
    ])
    expect(ok).toEqual({ needing: 2, linked: 2, missing: [], doubled: [], orphans: [] })
  })

  it('reports a row with no redirect, a row with two, and a redirect naming no row', () => {
    const r = redirectLinks(items, [
      { siteKey: 'main', inventoryKey: 'post-2' },
      { siteKey: 'main', inventoryKey: 'post-2' },
      { siteKey: 'main', inventoryKey: 'page-404' },
    ])
    expect(r.missing).toEqual(['legacy-x'])
    expect(r.doubled).toEqual(['post-2'])
    expect(r.orphans).toEqual(['page-404'])
  })
})
