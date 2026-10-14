// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-14T06:10Z | Version: 1
// pnpm inventory:table-check
// The inventory check of AC-006 against the inventory table (F-005, MG-019, R-064): each kind
// counted N of M against the files of engineering/migration/ (or IADP_INVENTORY_DIR), every row with
// a disposition and its approval, no row the files do not hold; and MG-015's link, each redirect or
// merge row to exactly one imported redirect, every imported redirect to a row. Writes nothing.
// Exits 1 unless it passes. The cutover needs it to pass (R-064).
import config from '@payload-config'
import { readFile } from 'node:fs/promises'
import { getPayload } from 'payload'

import {
  inventoryItems,
  redirectLinks,
  tableReport,
  type InventoryItem,
} from '../modules/migration/inventory-table'

const dir = process.env.IADP_INVENTORY_DIR ?? 'engineering/migration'
const read = (name: string) => readFile(`${dir}/${name}`, 'utf8')

const { items: expected, problems } = inventoryItems({
  urls: await read('url-inventory.csv'),
  media: await read('media-inventory.csv'),
  downloads: await read('downloads-and-forms.csv'),
})
const payload = await getPayload({ config })
const all = { limit: 0, pagination: false, depth: 0, overrideAccess: true } as const
const siteKey = new Map(
  (await payload.find({ collection: 'sites', ...all })).docs.map((s) => [s.id, s.key]),
)
const stored: InventoryItem[] = (
  await payload.find({ collection: 'migration-inventory', ...all })
).docs.map((d) => ({
  siteKey: siteKey.get(d.site as number) ?? '',
  kind: d.kind,
  sourceKey: d.sourceKey,
  subKey: d.subKey ?? '',
  sourcePath: d.sourcePath,
  wpId: d.wpId ?? null,
  disposition: d.disposition ?? null,
  targetPath: d.targetPath ?? null,
  approvalRef: d.approvalRef ?? null,
  formFields: d.formFields ?? null,
}))
const imported = (
  await payload.find({
    collection: 'redirects',
    where: { origin: { equals: 'import' } },
    ...all,
  })
).docs.map((r) => ({
  siteKey: siteKey.get(r.site as number) ?? '',
  inventoryKey: r.inventoryKey ?? null,
}))
await payload.destroy()

const report = tableReport(stored, expected)
const links = redirectLinks(stored, imported)
const linksPass = !links.missing.length && !links.doubled.length && !links.orphans.length

console.log(`inventory table check (AC-006, MG-019), against ${dir}`)
for (const p of problems) console.log(`  unreadable file row: ${p}`)
for (const k of report.kinds)
  console.log(`  ${k.kind}: ${k.found} of ${k.expected} ${k.found === k.expected ? 'ok' : 'SHORT'}`)
console.log(`  rows with a disposition: ${report.withDisposition} of ${report.rows}`)
for (const k of report.withoutDisposition.slice(0, 20)) console.log(`  no disposition: ${k}`)
for (const p of report.invalid.slice(0, 20)) console.log(`  invalid: ${p}`)
for (const k of report.notInFiles.slice(0, 20)) console.log(`  not in the files: ${k}`)
console.log(
  `  redirect and merge rows with their one redirect: ${links.linked} of ${links.needing}`,
)
for (const k of links.missing.slice(0, 20)) console.log(`  no redirect: ${k}`)
for (const k of links.doubled.slice(0, 20)) console.log(`  more than one redirect: ${k}`)
for (const k of links.orphans.slice(0, 20)) console.log(`  redirect names no inventory row: ${k}`)
const pass = report.pass && linksPass && !problems.length
console.log(pass ? 'PASS' : 'FAIL')
process.exit(pass ? 0 : 1)
