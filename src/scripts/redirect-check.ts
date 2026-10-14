// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T07:25Z | Version: 1
// pnpm redirects:check
// The inventory and redirect checker (F-031, AC-042; AC-016 and AC-049 use it too). Asks the site
// at IADP_CHECK_BASE (default http://127.0.0.1:3000) for every address of the inventory at
// IADP_CHECK_INVENTORY (default engineering/migration/url-inventory.csv) that was inventoried on
// IADP_CHECK_HOST (default iman.academy), never following a redirect, and checks the redirect
// table itself for chains. Prints N of M and each failure; exits 1 on any failure or never-event.
// Read-only: it sends GET requests to the site it is pointed at and reads the redirect table. It is
// for staging and local builds; pointed at production it is AC-049's post-cutover check, which
// eng-verify runs. Two requests at a time, with a named user agent (wordpress-migration.md).
import { readFile } from 'node:fs/promises'

import {
  checkRow,
  hopProblems,
  inventoryRows,
  summarise,
  type ProbeAnswer,
  type RowResult,
} from '../modules/cms/redirect-check'
import { redirectMap } from '../modules/cms/redirect-lookup'

const base = new URL(process.env.IADP_CHECK_BASE ?? 'http://127.0.0.1:3000')
const inventoryFile = process.env.IADP_CHECK_INVENTORY ?? 'engineering/migration/url-inventory.csv'
const host = process.env.IADP_CHECK_HOST ?? 'iman.academy'
const CONCURRENCY = 2

async function probe(path: string): Promise<ProbeAnswer> {
  const res = await fetch(new URL(path, base), {
    redirect: 'manual',
    headers: { 'user-agent': 'iadp-redirect-check/1 (F-031)' },
  })
  await res.body?.cancel()
  return { status: res.status, location: res.headers.get('location') }
}

const all = inventoryRows(await readFile(inventoryFile, 'utf8'))
// An unreadable row has no host; it is checked (and fails) rather than silently left out.
const rows = all.filter((r) => r.host === host || r.unreadable)
const results: RowResult[] = []
for (let i = 0; i < rows.length; i += CONCURRENCY) {
  results.push(
    ...(await Promise.all(rows.slice(i, i + CONCURRENCY).map((r) => checkRow(r, probe)))),
  )
}
const summary = summarise(results)

console.log(`redirect check against ${base.origin}, inventory ${inventoryFile}`)
console.log(
  `addresses on ${host}: ${rows.length} of ${all.length} inventory rows (the rest are other sites)`,
)
console.log(
  `pass ${summary.pass} of ${summary.total}; fail ${summary.fail}; not checked ${summary.notChecked}; 404 on an address not retired: ${summary.neverEvents}`,
)
const reasons = new Map<string, number>()
for (const r of results.filter((r) => r.outcome !== 'pass')) {
  const reason = `${r.outcome}: ${r.detail}`
  reasons.set(reason, (reasons.get(reason) ?? 0) + 1)
}
for (const [reason, n] of reasons) console.log(`  ${n} of ${summary.total}  ${reason}`)
for (const r of results.filter((r) => r.outcome === 'fail').slice(0, 50))
  console.log(`  FAIL ${r.key} ${r.path} (${r.disposition ?? 'no disposition'}): ${r.detail}`)

const map = await redirectMap()
let problems: string[] = []
if (!map) {
  problems = ['the redirect table could not be read']
} else {
  for (const [siteId, table] of map.bySite)
    problems.push(...hopProblems(table).map((p) => `site ${siteId}: ${p}`))
  const rowsInTable = [...map.bySite.values()].reduce((n, t) => n + t.size, 0)
  console.log(`redirect table: ${rowsInTable} rows, ${problems.length} with more than one hop`)
}
for (const p of problems) console.log(`  TABLE ${p}`)

process.exit(summary.fail || summary.neverEvents || problems.length ? 1 : 0)
