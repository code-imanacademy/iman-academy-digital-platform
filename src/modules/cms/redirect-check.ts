// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T07:10Z | Version: 1
// The inventory and redirect checker (F-031, AC-042, AC-016, AC-049, R-044; test-strategy.md
// "Inventory and redirect checker"). For every inventory address it asks the running site and
// compares the answer with the address's disposition:
// - keep, improve: 200 at the same address (A-009; improve changes the content, not the address);
// - redirect, merge: one 301 to an address that answers 200, the inventory's target when it names
//   one;
// - retire: 404 or 410, the only dispositions allowed to stop answering (R-044);
// - archive: no rule yet, so reported apart and never counted as a pass (D-083);
// - no disposition: a failure, since every address needs one (AC-006, F-005).
// The result is N of M, and the never-event count: 404 answers for addresses not retired. Pure
// apart from the probe it is given, so the oracle is tested without a server.
import { normalizePath, targetPath, type ServedRedirect } from './redirect-rules'

export const DISPOSITIONS = ['keep', 'improve', 'merge', 'redirect', 'archive', 'retire'] as const
export type Disposition = (typeof DISPOSITIONS)[number]

export interface InventoryRow {
  key: string
  /** The host the address was inventoried on, such as iman.academy. */
  host: string
  /** The old address as inventoried, trailing slash kept. */
  path: string
  disposition: Disposition | null
  /** The new address the inventory names for a redirect or merge, if any. */
  target: string | null
  /** Why the row could not be read, if it could not. */
  unreadable?: string
}

export interface ProbeAnswer {
  status: number
  location: string | null
}

/** Asks the site for a path, never following a redirect. */
export type Probe = (path: string) => Promise<ProbeAnswer>

export type Outcome = 'pass' | 'fail' | 'not-checked'

export interface RowResult {
  key: string
  path: string
  disposition: Disposition | null
  outcome: Outcome
  detail: string
  /** A 404 on an address whose disposition is not retire (R-044). */
  neverEvent: boolean
}

/** A CSV file as rows of fields: commas, double-quoted fields and doubled quotes. Pure. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (c === '"') quoted = false
      else field += c
    } else if (c === '"') quoted = true
    else if (c === ',') {
      row.push(field)
      field = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(field)
      if (row.some((f) => f !== '')) rows.push(row)
      row = []
      field = ''
    } else field += c
  }
  row.push(field)
  if (row.some((f) => f !== '')) rows.push(row)
  return rows
}

/**
 * The address rows of an inventory CSV: columns key and url, and disposition and target_url once
 * F-005 adds them. Media, downloads and forms are other files. Pure.
 */
export function inventoryRows(text: string): InventoryRow[] {
  const [header, ...rows] = parseCsv(text)
  if (!header) return []
  const col = (name: string) => header.indexOf(name)
  const key = col('key')
  const url = col('url')
  const disposition = col('disposition')
  const target = col('target_url')
  if (key === -1 || url === -1) throw new Error('The inventory needs the columns key and url.')
  return rows.map((r) => {
    const raw = (disposition >= 0 ? (r[disposition] ?? '') : '').trim().toLowerCase()
    const to = (target >= 0 ? (r[target] ?? '') : '').trim()
    const address = URL.parse(r[url] ?? '')
    const targetUrl = to && !to.startsWith('/') ? URL.parse(to) : null
    const row: InventoryRow = {
      key: r[key] ?? '',
      host: address?.hostname ?? '',
      path: address?.pathname ?? r[url] ?? '',
      disposition: (DISPOSITIONS as readonly string[]).includes(raw) ? (raw as Disposition) : null,
      target: to ? (to.startsWith('/') ? to : (targetUrl?.pathname ?? to)) : null,
    }
    // A row that cannot be read is reported as a failure of that row, never a crash of the run.
    if (!address) row.unreadable = `the address "${r[url] ?? ''}" is not a full URL`
    else if (to && !to.startsWith('/') && !targetUrl)
      row.unreadable = `the target "${to}" is not a path or a full URL`
    return row
  })
}

const result = (
  row: InventoryRow,
  outcome: Outcome,
  detail: string,
  neverEvent = false,
): RowResult => ({
  key: row.key,
  path: row.path,
  disposition: row.disposition,
  outcome,
  detail,
  neverEvent,
})

/** One inventory address against the running site. */
export async function checkRow(row: InventoryRow, probe: Probe): Promise<RowResult> {
  if (row.unreadable) return result(row, 'fail', `unreadable inventory row: ${row.unreadable}`)
  if (!row.disposition) return result(row, 'fail', 'no disposition recorded (F-005)')
  if (row.disposition === 'archive')
    return result(row, 'not-checked', 'archive has no rule for its address yet')
  const first = await probe(row.path)
  const lost = first.status === 404 && row.disposition !== 'retire'
  switch (row.disposition) {
    case 'keep':
    case 'improve':
      return first.status === 200
        ? result(row, 'pass', '200')
        : result(
            row,
            'fail',
            `expected 200, got ${first.status}${first.location ? ` to ${first.location}` : ''}`,
            lost,
          )
    case 'retire':
      return first.status === 404 || first.status === 410
        ? result(row, 'pass', String(first.status))
        : result(row, 'fail', `expected 404 or 410, got ${first.status}`)
    case 'redirect':
    case 'merge': {
      if (first.status !== 301 || !first.location)
        return result(row, 'fail', `expected 301, got ${first.status}`, lost)
      const location = first.location
      if (!location.startsWith('/'))
        return result(row, 'not-checked', `301 to another host, ${location}, not followed`)
      if (row.target && normalizePath(location) !== normalizePath(row.target))
        return result(row, 'fail', `301 to ${location}, but the inventory says ${row.target}`)
      const second = await probe(location)
      return second.status === 200
        ? result(row, 'pass', `301 to ${location}, 200`)
        : result(row, 'fail', `301 to ${location}, which answers ${second.status}`)
    }
  }
}

export interface Summary {
  total: number
  pass: number
  fail: number
  notChecked: number
  neverEvents: number
}

export function summarise(results: RowResult[]): Summary {
  return {
    total: results.length,
    pass: results.filter((r) => r.outcome === 'pass').length,
    fail: results.filter((r) => r.outcome === 'fail').length,
    notChecked: results.filter((r) => r.outcome === 'not-checked').length,
    neverEvents: results.filter((r) => r.neverEvent).length,
  }
}

/**
 * The table's own rules, checked from the data as the proxy serves it (MG-015): no redirect whose
 * target is itself redirected or gone, and none that points at its own address. Pure.
 */
export function hopProblems(table: Map<string, ServedRedirect>): string[] {
  const problems: string[] = []
  for (const [source, r] of table) {
    if (r.status !== '301') continue
    const to = targetPath(r.target)
    if (!to) continue
    if (to === source) problems.push(`${source} points at itself`)
    else if (table.has(to))
      problems.push(`${source} to ${to}, which itself answers ${table.get(to)!.status}`)
  }
  return problems
}
