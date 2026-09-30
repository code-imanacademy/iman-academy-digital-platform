// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T09:00Z | Version: 1
// pnpm inventory:check
// The inventory check of AC-006 (F-005, R-064): pages, posts, archives, media and downloads, each
// counted N of M against the audit totals, and every row with a disposition and its approval.
// Reads engineering/migration/ (or IADP_INVENTORY_DIR); writes nothing. Exits 1 unless it passes.
import { readFile } from 'node:fs/promises'

import { inventoryReport } from '../modules/migration/inventory'

const dir = process.env.IADP_INVENTORY_DIR ?? 'engineering/migration'
const read = (name: string) => readFile(`${dir}/${name}`, 'utf8')

const report = inventoryReport({
  urls: await read('url-inventory.csv'),
  media: await read('media-inventory.csv'),
  downloads: await read('downloads-and-forms.csv'),
})

console.log(`inventory check (AC-006), ${dir}`)
for (const c of report.classes) {
  const verdict = c.expected == null ? 'no audit total' : c.found === c.expected ? 'ok' : 'SHORT'
  console.log(`  ${c.name}: ${c.found} of ${c.expected ?? '-'} ${verdict}`)
}
console.log(
  `  rows with a disposition: ${report.rows - report.withoutDisposition.length} of ${report.rows}`,
)
for (const k of report.withoutDisposition.slice(0, 20)) console.log(`  no disposition: ${k}`)
for (const p of report.invalid.slice(0, 20)) console.log(`  invalid: ${p}`)
console.log(report.pass ? 'PASS' : 'FAIL')
process.exit(report.pass ? 0 : 1)
