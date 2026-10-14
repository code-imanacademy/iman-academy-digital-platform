// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-14T06:10Z | Version: 1
// pnpm inventory:load
// Loads the migration inventory of engineering/migration/ (or IADP_INVENTORY_DIR) into the
// inventory table (F-005, MG-019, D-050). Idempotent by (site, kind, source key, sub-key): a new row
// is created, a row whose fields changed in the files is updated, an unchanged row is left alone,
// and a stored row the files no longer hold is reported, never deleted. Every write goes through
// the table's own rules and is audited. Exits 1 if any row was not loaded.
import config from '@payload-config'
import { readFile } from 'node:fs/promises'
import { getPayload } from 'payload'

import { changedItemFields, inventoryItems, itemKey } from '../modules/migration/inventory-table'

const dir = process.env.IADP_INVENTORY_DIR ?? 'engineering/migration'
const read = (name: string) => readFile(`${dir}/${name}`, 'utf8')

const { items, problems } = inventoryItems({
  urls: await read('url-inventory.csv'),
  media: await read('media-inventory.csv'),
  downloads: await read('downloads-and-forms.csv'),
})
const payload = await getPayload({ config })
const sites = (
  await payload.find({ collection: 'sites', limit: 100, depth: 0, overrideAccess: true })
).docs
const siteId = new Map(sites.map((s) => [s.key, s.id]))
const siteKey = new Map(sites.map((s) => [s.id, s.key]))

const stored = (
  await payload.find({
    collection: 'migration-inventory',
    limit: 0,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
).docs
const byKey = new Map(
  stored.map((d) => [
    itemKey({
      siteKey: siteKey.get(d.site as number) ?? '',
      kind: d.kind,
      sourceKey: d.sourceKey,
      subKey: d.subKey ?? '',
    }),
    d,
  ]),
)

const counts = { created: 0, updated: 0, unchanged: 0, failed: problems.length }
for (const p of problems) console.log(`  FAILED ${p}`)
const wanted = new Set<string>()
for (const i of items) {
  wanted.add(itemKey(i))
  const site = siteId.get(i.siteKey)
  if (site == null) {
    counts.failed++
    console.log(`  FAILED ${i.sourceKey}: the ${i.siteKey} site does not exist`)
    continue
  }
  const data = {
    site,
    kind: i.kind,
    sourceKey: i.sourceKey,
    subKey: i.subKey,
    sourcePath: i.sourcePath,
    wpId: i.wpId,
    disposition: i.disposition,
    targetPath: i.targetPath,
    approvalRef: i.approvalRef,
    formFields: i.formFields,
  }
  try {
    const existing = byKey.get(itemKey(i))
    if (!existing) {
      await payload.create({ collection: 'migration-inventory', data, overrideAccess: true })
      counts.created++
    } else if (changedItemFields(existing, i).length) {
      await payload.update({
        collection: 'migration-inventory',
        id: existing.id,
        data,
        overrideAccess: true,
      })
      counts.updated++
    } else {
      counts.unchanged++
    }
  } catch (error) {
    counts.failed++
    console.log(`  FAILED ${i.sourceKey}: ${(error as Error).message}`)
  }
}
const extra = [...byKey.entries()].filter(([k]) => !wanted.has(k)).map(([, d]) => d.sourceKey)

console.log(`inventory load (MG-019), ${dir}: ${items.length} rows in the files`)
console.log(
  `  created ${counts.created}, updated ${counts.updated}, unchanged ${counts.unchanged}, failed ${counts.failed}`,
)
console.log(`  stored rows the files no longer hold (kept): ${extra.length}`)
for (const k of extra.slice(0, 20)) console.log(`    ${k}`)
await payload.destroy()
process.exit(counts.failed ? 1 : 0)
