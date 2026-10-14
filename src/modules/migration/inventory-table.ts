// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-14T06:00Z | Version: 1
// The migration inventory as table rows (F-005, MG-019, D-050; R-064, AC-006). The inventory files
// of engineering/migration/ become one row each, keyed so a re-load finds the same row again, and
// the table is checked the way AC-006 checks the files: every kind counted N of M against the files,
// and every row with a disposition and its approval. The link from each redirect or merge row to its
// one imported redirect is checked here too (MG-015: a validation query, not a constraint). Pure.
import { DISPOSITIONS, type Disposition } from './inventory'
import { records } from './csv'

export const INVENTORY_KINDS = ['url', 'media', 'download', 'form', 'redirect'] as const
export type InventoryKind = (typeof INVENTORY_KINDS)[number]

/** The old site's hosts and the site each belongs to. These are the old addresses, not configuration. */
export const OLD_HOSTS: Readonly<Record<string, string>> = {
  'iman.academy': 'main',
  'trust.iman.academy': 'trust',
}

/** url-inventory.csv types that are addresses WordPress itself redirects today (D-084, D-085, A-048). */
const REDIRECT_TYPES: ReadonlySet<string> = new Set(['legacy-slug', 'old-slug'])

export interface InventoryItem {
  siteKey: string
  kind: InventoryKind
  sourceKey: string
  subKey: string
  sourcePath: string
  wpId: number | null
  disposition: Disposition | null
  targetPath: string | null
  approvalRef: string | null
  formFields: string | null
}

const blank = (v: string | undefined) => (v && v.trim() ? v.trim() : null)

/** The target as stored: a path when it is on the source's own host, else the full address. */
function targetOf(target: string | undefined, from: URL): string | null {
  const t = blank(target)
  if (!t) return null
  const to = URL.parse(t)
  if (!to) return t
  return to.host === from.host ? to.pathname + to.search : to.href
}

function item(
  kind: InventoryKind,
  sourceKey: string,
  address: string | undefined,
  row: Record<string, string>,
  problems: string[],
  extra: Partial<InventoryItem> = {},
): InventoryItem | null {
  const url = URL.parse(address ?? '')
  const siteKey = url ? OLD_HOSTS[url.hostname] : undefined
  if (!url || !siteKey) {
    problems.push(`${sourceKey}: address ${address ?? '(none)'} is not on an old host`)
    return null
  }
  const d = blank(row.disposition)
  if (d && !(DISPOSITIONS as readonly string[]).includes(d)) {
    problems.push(`${sourceKey}: unknown disposition "${d}"`)
    return null
  }
  return {
    siteKey,
    kind,
    sourceKey,
    subKey: '',
    sourcePath: url.pathname,
    wpId: null,
    disposition: (d as Disposition | null) ?? null,
    targetPath: targetOf(row.target_url, url),
    approvalRef: blank(row.approval),
    formFields: null,
    ...extra,
  }
}

const wpIdOf = (v: string | undefined) => (v && /^\d+$/.test(v) ? Number(v) : null)

/** Every row of the three inventory files as a table row, and the rows that could not be read. */
export function inventoryItems(files: { urls: string; media: string; downloads: string }): {
  items: InventoryItem[]
  problems: string[]
} {
  const items: InventoryItem[] = []
  const problems: string[] = []
  const add = (i: InventoryItem | null) => i && items.push(i)
  for (const r of records(files.urls).rows) {
    const kind: InventoryKind = REDIRECT_TYPES.has(r.type ?? '') ? 'redirect' : 'url'
    add(item(kind, r.key ?? '', r.url, r, problems, { wpId: wpIdOf(r.wp_id) }))
  }
  for (const r of records(files.media).rows) {
    // A media row is keyed by its WordPress id; without one, two rows could share a key.
    if (!wpIdOf(r.wp_id)) {
      problems.push(`media ${r.source_url ?? '(no address)'}: no WordPress id`)
      continue
    }
    add(item('media', `media-${r.wp_id}`, r.source_url, r, problems, { wpId: wpIdOf(r.wp_id) }))
  }
  for (const r of records(files.downloads).rows) {
    const kind: InventoryKind = r.kind === 'form' ? 'form' : 'download'
    const address = kind === 'form' ? r.found_on_url : r.url_or_selector
    const key = `${kind}-${kind === 'form' ? `${URL.parse(address ?? '')?.pathname}#${r.url_or_selector}` : URL.parse(address ?? '')?.pathname}`
    add(item(kind, key, address, r, problems, { formFields: blank(r.fields_summary) }))
  }
  const seen = new Set<string>()
  for (const i of items) {
    const k = itemKey(i)
    if (seen.has(k)) problems.push(`${i.sourceKey}: appears twice`)
    seen.add(k)
  }
  return { items, problems }
}

/** The unique key of a row: (site, kind, source key, sub-key). */
export const itemKey = (i: Pick<InventoryItem, 'siteKey' | 'kind' | 'sourceKey' | 'subKey'>) =>
  `${i.siteKey}|${i.kind}|${i.sourceKey}|${i.subKey}`

const FIELDS = [
  'sourcePath',
  'wpId',
  'disposition',
  'targetPath',
  'approvalRef',
  'formFields',
] as const

/** The fields of a stored row that differ from the inventory's, by name. */
export function changedItemFields(
  stored: Partial<Record<(typeof FIELDS)[number], unknown>>,
  wanted: InventoryItem,
): string[] {
  return FIELDS.filter((f) => (stored[f] ?? null) !== (wanted[f] ?? null))
}

export interface TableKindCount {
  kind: InventoryKind
  found: number
  expected: number
}

export interface TableReport {
  kinds: TableKindCount[]
  rows: number
  withDisposition: number
  withoutDisposition: string[]
  invalid: string[]
  notInFiles: string[]
  pass: boolean
}

/**
 * AC-006 against the table: each kind N of M against the files, every row with a disposition and
 * its approval, and no row the files do not hold.
 */
export function tableReport(stored: InventoryItem[], expected: InventoryItem[]): TableReport {
  const wanted = new Set(expected.map(itemKey))
  const kinds = INVENTORY_KINDS.map((kind) => ({
    kind,
    found: stored.filter((i) => i.kind === kind && wanted.has(itemKey(i))).length,
    expected: expected.filter((i) => i.kind === kind).length,
  }))
  const withoutDisposition = stored.filter((i) => !i.disposition).map((i) => i.sourceKey)
  const invalid = stored.flatMap((i) => {
    if (!i.disposition) return []
    const p: string[] = []
    if (!i.approvalRef) p.push(`${i.sourceKey}: no approval reference`)
    if ((i.disposition === 'redirect' || i.disposition === 'merge') && !i.targetPath)
      p.push(`${i.sourceKey}: ${i.disposition} without a target`)
    return p
  })
  const notInFiles = stored.filter((i) => !wanted.has(itemKey(i))).map((i) => i.sourceKey)
  return {
    kinds,
    rows: stored.length,
    withDisposition: stored.length - withoutDisposition.length,
    withoutDisposition,
    invalid,
    notInFiles,
    pass:
      kinds.every((k) => k.found === k.expected) &&
      withoutDisposition.length === 0 &&
      invalid.length === 0 &&
      notInFiles.length === 0,
  }
}

export interface ImportedRedirect {
  siteKey: string
  inventoryKey: string | null
}

/**
 * MG-015's validation: every redirect or merge row whose target is a path on its own site has
 * exactly one imported redirect, and every imported redirect names a row that exists. A target on
 * another host is added by hand if wanted (redirects-load), so it is not required here.
 */
export function redirectLinks(items: InventoryItem[], redirects: ImportedRedirect[]) {
  const keyed = new Map<string, number>()
  for (const r of redirects) {
    const k = `${r.siteKey}|${r.inventoryKey ?? ''}`
    keyed.set(k, (keyed.get(k) ?? 0) + 1)
  }
  const needing = items.filter(
    (i) =>
      (i.disposition === 'redirect' || i.disposition === 'merge') && i.targetPath?.startsWith('/'),
  )
  const missing = needing.filter((i) => !keyed.get(`${i.siteKey}|${i.sourceKey}`))
  const doubled = needing.filter((i) => (keyed.get(`${i.siteKey}|${i.sourceKey}`) ?? 0) > 1)
  const known = new Set(items.map((i) => `${i.siteKey}|${i.sourceKey}`))
  const orphans = redirects.filter((r) => !known.has(`${r.siteKey}|${r.inventoryKey ?? ''}`))
  return {
    needing: needing.length,
    linked: needing.length - missing.length,
    missing: missing.map((i) => i.sourceKey),
    doubled: doubled.map((i) => i.sourceKey),
    orphans: orphans.map((r) => r.inventoryKey ?? '(no key)'),
  }
}
