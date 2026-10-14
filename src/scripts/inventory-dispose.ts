// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T09:00Z | Version: 1
// pnpm inventory:dispose
// Records the owner's approved dispositions (D-084, D-085) in the migration inventory
// (engineering/migration/url-inventory.csv, media-inventory.csv, downloads-and-forms.csv; F-005).
// Adds the columns disposition, target_url and approval where missing and fills only rows with no
// disposition, so a row changed by hand keeps its change. Run again after a refresh of the
// inventory at the content freeze. Writes those three files only; nothing else is touched.
import { readFile, writeFile } from 'node:fs/promises'

import { addressFate, applyDispositions, keptFile } from '../modules/migration/inventory'

const dir = process.env.IADP_INVENTORY_DIR ?? 'engineering/migration'

const files = [
  { name: 'url-inventory.csv', rule: addressFate, key: (r: Record<string, string>) => r.key ?? '' },
  {
    name: 'media-inventory.csv',
    rule: keptFile,
    key: (r: Record<string, string>) => `media ${r.wp_id}`,
  },
  {
    name: 'downloads-and-forms.csv',
    rule: keptFile,
    key: (r: Record<string, string>) => `${r.kind} ${r.url_or_selector}`,
  },
]

let uncovered = 0
for (const f of files) {
  const path = `${dir}/${f.name}`
  const before = await readFile(path, 'utf8')
  const result = applyDispositions(before, f.rule, f.key)
  if (result.text !== before) await writeFile(path, result.text, 'utf8')
  console.log(
    `${f.name}: ${result.filled} filled, ${result.alreadySet} already set, ${result.uncovered.length} with no rule`,
  )
  for (const k of result.uncovered) console.log(`  no rule: ${k}`)
  uncovered += result.uncovered.length
}
process.exit(uncovered ? 1 : 0)
