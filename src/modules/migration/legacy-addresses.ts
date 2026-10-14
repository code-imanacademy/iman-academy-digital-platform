// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T11:30Z | Version: 2 (2026-10-01T06:30Z: a shared old slug goes to the oldest post, A-048)
// The addresses the crawl could not see, from the import package (F-005 slice B, R-064, AC-006;
// scope.md section 26; ux current-site-audit.md "URL/redirect note"):
// - flat slugs: WordPress answers "/admissions-page/" with a 301 to "/en/explore/admissions-page/"
//   by guessing the page from its slug, and the live header links to those flat addresses. Every
//   page under /en/ gets its flat address as a redirect to it, as today (D-084: every current
//   address keeps working). A flat address that is itself an inventory address, or that two pages
//   would share, is left out and reported.
// - old post slugs (`_wp_old_slug`): the post's earlier address redirects to its story (D-085).
//   An old slug several posts share goes to the oldest of them, as the live site does (A-048).
// - the nine old events (D-070): "/event/<slug>/" redirects to its news item.
// - media: attachments the crawl missed become media rows, kept (D-084).
// Rows are only ever added, keyed so a second run adds nothing. Pure.
import { formatCsv, parseCsv } from './csv'
import type { WpPackage } from './wordpress/package'

const ORIGIN = 'https://iman.academy'
const NEWS = '/en/news-and-stories'

export interface NewRow {
  key: string
  type: 'legacy-slug' | 'old-slug' | 'event'
  path: string
  wpId: number | null
  target: string
  approval: string
  note: string
}

export interface LegacyResult {
  rows: NewRow[]
  leftOut: string[]
}

const trimmed = (path: string) => path.replace(/^\/+|\/+$/g, '')

export function legacyAddresses(pkg: WpPackage, inventoryCsv: string): LegacyResult {
  const [header = [], ...rows] = parseCsv(inventoryCsv)
  const col = (c: string) => header.indexOf(c)
  const known = new Set<string>()
  const keys = new Set<string>()
  const pages: { path: string; target: string; wpId: string }[] = []
  for (const r of rows) {
    const url = URL.parse(r[col('url')] ?? '')
    if (!url) continue
    known.add(url.pathname)
    keys.add(r[col('key')] ?? '')
    if (r[col('type')] !== 'page') continue
    // A page that itself moves sends its flat slug straight to where it goes: one hop.
    const moved = ['redirect', 'merge'].includes(r[col('disposition')] ?? '')
    const target = moved ? URL.parse(r[col('target_url')] ?? '')?.pathname : url.pathname
    if (target) pages.push({ path: url.pathname, target, wpId: r[col('wp_id')] ?? '' })
  }
  const result: LegacyResult = { rows: [], leftOut: [] }
  const add = (row: NewRow) => {
    if (keys.has(row.key)) return
    if (known.has(row.path)) {
      result.leftOut.push(`${row.path}: already an inventory address`)
      return
    }
    keys.add(row.key)
    known.add(row.path)
    result.rows.push(row)
  }

  // Flat slugs of the pages under /en/.
  const byFlat = new Map<string, { path: string; target: string; wpId: string }[]>()
  for (const p of pages) {
    const parts = trimmed(p.path).split('/')
    if (parts[0] !== 'en' || parts.length < 2) continue
    const flat = `/${parts[parts.length - 1]}/`
    byFlat.set(flat, [...(byFlat.get(flat) ?? []), p])
  }
  for (const [flat, targets] of [...byFlat].sort(([a], [b]) => a.localeCompare(b))) {
    if (targets.length > 1) {
      result.leftOut.push(`${flat}: ${targets.length} pages share this slug`)
      continue
    }
    const t = targets[0]!
    add({
      key: `legacy-slug-${trimmed(flat)}`,
      type: 'legacy-slug',
      path: flat,
      wpId: t.wpId ? Number(t.wpId) : null,
      target: t.target,
      approval: 'D-084',
      note: 'flat slug WordPress redirects to the page today',
    })
  }

  // Old slugs of posts.
  const owners = new Map<string, number[]>()
  for (const [postId, byKey] of pkg.meta) {
    const post = pkg.posts.get(postId)
    if (post?.type !== 'post' || post.status !== 'publish') continue
    for (const old of byKey.get('_wp_old_slug') ?? [])
      if (old && old !== post.name) owners.set(old, [...(owners.get(old) ?? []), postId])
  }
  // The oldest post first: WordPress answers a shared old slug with the post that held it first
  // (observed on the live site, 2026-10-01, A-048).
  const age = (id: number) => pkg.posts.get(id)?.dateGmt || '9999'
  for (const [old, ids] of [...owners].sort(([a], [b]) => a.localeCompare(b))) {
    const shared = [...new Set(ids)].sort((a, b) => age(a).localeCompare(age(b)) || a - b)
    const post = pkg.posts.get(shared[0]!)!
    add({
      key: `old-slug-${old}`,
      type: 'old-slug',
      path: `/${old}/`,
      wpId: post.id,
      target: `${NEWS}/stories/${post.name}`,
      approval: shared.length > 1 ? 'A-048' : 'D-085',
      note:
        shared.length > 1
          ? `earlier address of ${shared.length} posts (${shared.join(', ')}); the oldest, as WordPress does`
          : 'earlier address of the post (_wp_old_slug)',
    })
  }

  // The old events (D-070).
  for (const post of [...pkg.posts.values()].sort((a, b) => a.id - b.id)) {
    if (post.type !== 'tribe_events' || post.status !== 'publish' || !post.name) continue
    add({
      key: `event-${post.id}`,
      type: 'event',
      path: `/event/${post.name}/`,
      wpId: post.id,
      target: `${NEWS}/stories/${post.name}`,
      approval: 'D-070',
      note: 'old event, now a news item',
    })
  }
  return result
}

/** The inventory with the new rows appended: other columns left empty. */
export function appendAddressRows(inventoryCsv: string, rows: NewRow[]): string {
  const [header = [], ...existing] = parseCsv(inventoryCsv)
  const cell = (values: Record<string, string>) => header.map((h) => values[h] ?? '')
  const added = rows.map((r) =>
    cell({
      key: r.key,
      type: r.type,
      url: `${ORIGIN}${r.path}`,
      wp_id: r.wpId == null ? '' : String(r.wpId),
      notes: r.note,
      disposition: 'redirect',
      target_url: `${ORIGIN}${r.target}`,
      approval: r.approval,
    }),
  )
  return formatCsv([header, ...existing, ...added])
}

/** Attachments the media inventory lacks, as media rows, kept (D-084). */
export function missingMedia(pkg: WpPackage, mediaCsv: string): string {
  const [header = [], ...existing] = parseCsv(mediaCsv)
  const idCol = header.indexOf('wp_id')
  const have = new Set(existing.map((r) => r[idCol]))
  const added: string[][] = []
  for (const post of [...pkg.posts.values()].sort((a, b) => a.id - b.id)) {
    if (post.type !== 'attachment' || have.has(String(post.id))) continue
    const file = pkg.meta.get(post.id)?.get('_wp_attached_file')?.[0] ?? ''
    const values: Record<string, string> = {
      wp_id: String(post.id),
      source_url: file ? `${ORIGIN}/wp-content/uploads/${file}` : '',
      mime_type: post.mime,
      media_type: post.mime.split('/')[0] === 'image' ? 'image' : 'file',
      attached_post_id: post.parent ? String(post.parent) : '',
      disposition: 'keep',
      target_url: '',
      approval: 'D-084',
    }
    added.push(header.map((h) => values[h] ?? ''))
  }
  return formatCsv([header, ...existing, ...added])
}
