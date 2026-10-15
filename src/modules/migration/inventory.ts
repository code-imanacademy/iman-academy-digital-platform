// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T08:50Z | Version: 1
// The migration inventory's dispositions (F-005, R-064, AC-006; D-084, D-085, D-097). The owner's approved
// rules are written here once, as code, so the inventory can be refreshed at the content freeze
// and every row gets the same answer again. A disposition already recorded in a row is never
// replaced: a row the owner changes by hand keeps its change. A row no rule covers is left blank,
// and the check fails on it; nothing is guessed. Pure.
import { formatCsv, parseCsv, records } from './csv'

export const DISPOSITIONS = ['keep', 'improve', 'merge', 'redirect', 'archive', 'retire'] as const
export type Disposition = (typeof DISPOSITIONS)[number]

/** The columns F-005 adds to each inventory file. */
export const DISPOSITION_COLUMNS = ['disposition', 'target_url', 'approval'] as const

export interface Fate {
  disposition: Disposition
  /** The new address, for redirect and merge. */
  target: string
  /** The decision that approved it. */
  approval: string
}

const NEWS = '/en/news-and-stories'

/** D-084 item 3: duplicate pages merged into the page that stays. */
export const MERGES: Readonly<Record<string, string>> = {
  '/admissions/': '/en/explore/admissions-page/',
  '/extra-curricular-activities-2/': '/extra-curricular-activities/',
  '/our-curriculum-2/': '/en/explore/our-curriculum/',
}

/** D-097: old pages with no content of their own, sent to their newer pages (U-104). */
export const EMPTY_PAGES: Readonly<Record<string, string>> = {
  '/learning/': '/en/explore/our-curriculum/',
  '/early-learning-centre/': '/en/explore/early-years/',
  '/dap-unit-lower-primary/': '/en/explore/primary-years/',
  '/girls-section/': '/en/explore/our-learners/',
  '/boys-section/': '/en/explore/our-learners/',
  '/sdg-action/': '/en/student-life/the-community-helper/',
}

/** D-084 item 4 and D-085: the four tags with no posts, sent to the news listing. */
export const EMPTY_TAGS: ReadonlySet<string> = new Set([
  'avada',
  'technology',
  'the',
  'virtual-reality',
])

/** The last path segment of an address: "/category/news/" is "news". */
const lastSegment = (path: string) => path.split('/').filter(Boolean).pop() ?? ''

/** The fate of one address row of url-inventory.csv under D-084 and D-085, or null if no rule covers it. */
export function addressFate(row: Record<string, string>): Fate | null {
  let url: URL
  try {
    url = new URL(row.url ?? '')
  } catch {
    return null
  }
  const at = (path: string) => `${url.origin}${path}`
  const path = url.pathname
  const slug = lastSegment(path)
  if (MERGES[path]) return { disposition: 'merge', target: at(MERGES[path]), approval: 'D-084' }
  if (EMPTY_PAGES[path])
    return { disposition: 'redirect', target: at(EMPTY_PAGES[path]), approval: 'D-097' }
  switch (row.type) {
    case 'front-page':
    case 'page':
    case 'trust-subdomain':
      return { disposition: 'keep', target: '', approval: 'D-084' }
    case 'post':
      return slug
        ? { disposition: 'redirect', target: at(`${NEWS}/stories/${slug}`), approval: 'D-085' }
        : null
    case 'category-archive':
      return path.startsWith('/category/') && slug
        ? { disposition: 'redirect', target: at(`${NEWS}/category/${slug}`), approval: 'D-085' }
        : null
    case 'tag-archive':
      if (!path.startsWith('/tag/') || !slug) return null
      return EMPTY_TAGS.has(slug)
        ? { disposition: 'redirect', target: at(NEWS), approval: 'D-084' }
        : { disposition: 'redirect', target: at(`${NEWS}/tag/${slug}`), approval: 'D-085' }
    case 'author-archive':
      return { disposition: 'redirect', target: at(NEWS), approval: 'D-085' }
    default:
      return null
  }
}

/** Media files and downloads are all kept (D-084; item 5 names the application form). */
export const keptFile = (): Fate => ({ disposition: 'keep', target: '', approval: 'D-084' })

export interface ApplyResult {
  text: string
  filled: number
  alreadySet: number
  uncovered: string[]
}

/**
 * Adds the disposition columns to an inventory file and fills the rows that have none, by the
 * rule given. `keyOf` names a row in the result. Returns the new file text.
 */
export function applyDispositions(
  text: string,
  rule: (row: Record<string, string>) => Fate | null,
  keyOf: (row: Record<string, string>) => string,
): ApplyResult {
  const [header = [], ...rows] = parseCsv(text)
  const columns = [...header]
  for (const c of DISPOSITION_COLUMNS) if (!columns.includes(c)) columns.push(c)
  const index = (c: string) => columns.indexOf(c)
  let filled = 0
  let alreadySet = 0
  const uncovered: string[] = []
  const out = rows.map((cells) => {
    const next = columns.map((_, i) => cells[i] ?? '')
    const row = Object.fromEntries(columns.map((c, i) => [c, next[i]!]))
    if (row.disposition) {
      alreadySet++
      return next
    }
    const fate = rule(row)
    if (!fate) {
      uncovered.push(keyOf(row))
      return next
    }
    next[index('disposition')] = fate.disposition
    next[index('target_url')] = fate.target
    next[index('approval')] = fate.approval
    filled++
    return next
  })
  return { text: formatCsv([columns, ...out]), filled, alreadySet, uncovered }
}

/** The audit totals AC-006 counts against (reports/audit-2026-09-23.md). */
export const AUDIT_TOTALS = {
  pages: 72,
  posts: 28,
  categories: 5,
  tags: 7,
  'author archives': 1,
  media: 863,
} as const

export interface ClassCount {
  name: string
  found: number
  expected: number | null
}

export interface InventoryReport {
  classes: ClassCount[]
  rows: number
  withoutDisposition: string[]
  invalid: string[]
  pass: boolean
}

function rowProblems(key: string, row: Record<string, string>): string[] {
  const problems: string[] = []
  const d = row.disposition ?? ''
  if (!d) return problems
  if (!(DISPOSITIONS as readonly string[]).includes(d))
    problems.push(`${key}: unknown disposition "${d}"`)
  if (!row.approval) problems.push(`${key}: no approval reference`)
  if ((d === 'redirect' || d === 'merge') && !row.target_url)
    problems.push(`${key}: ${d} without a target`)
  return problems
}

/**
 * AC-006: each class counted N of M against the audit totals, and every row of every file with a
 * disposition and its approval reference.
 */
export function inventoryReport(files: {
  urls: string
  media: string
  downloads: string
}): InventoryReport {
  const urls = records(files.urls).rows
  const media = records(files.media).rows
  const downloads = records(files.downloads).rows
  const ofType = (t: string) => urls.filter((r) => r.type === t).length
  const classes: ClassCount[] = [
    { name: 'pages', found: ofType('page'), expected: AUDIT_TOTALS.pages },
    { name: 'posts', found: ofType('post'), expected: AUDIT_TOTALS.posts },
    { name: 'categories', found: ofType('category-archive'), expected: AUDIT_TOTALS.categories },
    { name: 'tags', found: ofType('tag-archive'), expected: AUDIT_TOTALS.tags },
    {
      name: 'author archives',
      found: ofType('author-archive'),
      expected: AUDIT_TOTALS['author archives'],
    },
    { name: 'media', found: media.length, expected: AUDIT_TOTALS.media },
    { name: 'downloads and forms', found: downloads.length, expected: null },
  ]
  const all = [
    ...urls.map((r) => [`url ${r.key}`, r] as const),
    ...media.map((r) => [`media ${r.wp_id}`, r] as const),
    ...downloads.map((r) => [`${r.kind} ${r.url_or_selector}`, r] as const),
  ]
  const withoutDisposition = all.filter(([, r]) => !r.disposition).map(([k]) => k)
  const invalid = all.flatMap(([k, r]) => rowProblems(k, r))
  const countsMatch = classes.every((c) => c.expected == null || c.found === c.expected)
  return {
    classes,
    rows: all.length,
    withoutDisposition,
    invalid,
    pass: countsMatch && withoutDisposition.length === 0 && invalid.length === 0,
  }
}

/** A redirect the inventory asks for: one row of disposition redirect or merge on one host. */
export interface PlannedRedirect {
  key: string
  host: string
  source: string
  target: string
  approval: string
}

/** The redirects url-inventory.csv asks for, with the target as a path on the same host. */
export function plannedRedirects(text: string): { planned: PlannedRedirect[]; skipped: string[] } {
  const planned: PlannedRedirect[] = []
  const skipped: string[] = []
  for (const r of records(text).rows) {
    if (r.disposition !== 'redirect' && r.disposition !== 'merge') continue
    const from = URL.parse(r.url ?? '')
    const to = URL.parse(r.target_url ?? '')
    if (!from || !to) {
      skipped.push(`${r.key}: unreadable address or target`)
      continue
    }
    if (to.host !== from.host) {
      skipped.push(`${r.key}: target on another host (${to.host}), added by hand if wanted`)
      continue
    }
    planned.push({
      key: r.key ?? '',
      host: from.hostname,
      source: from.pathname,
      target: to.pathname + to.search,
      approval: r.approval ?? '',
    })
  }
  return { planned, skipped }
}
