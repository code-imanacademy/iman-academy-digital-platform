// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T09:10Z | Version: 1
// pnpm redirects:load
// Loads the redirect map from the migration inventory (F-031, F-005, R-091; MG-015 seed): one
// redirect, origin import, for every row of disposition redirect or merge, keyed by its inventory
// key. Idempotent by (site, address): a row already loaded with the same target is left alone, an
// imported row whose target changed in the inventory is updated, and a redirect a person created
// is never overwritten (reported instead). Every write goes through the redirect table's own rules
// (one hop, allowed targets) and is audited. The inventory is IADP_INVENTORY
// (default engineering/migration/url-inventory.csv); rows on IADP_INVENTORY_HOST
// (default iman.academy) load into the main site. Exits 1 if any row was not loaded.
import config from '@payload-config'
import { readFile } from 'node:fs/promises'
import { getPayload } from 'payload'

import { normalizePath } from '../modules/cms/redirect-rules'
import { plannedRedirects } from '../modules/migration/inventory'

const file = process.env.IADP_INVENTORY ?? 'engineering/migration/url-inventory.csv'
const host = process.env.IADP_INVENTORY_HOST ?? 'iman.academy'

const { planned, skipped } = plannedRedirects(await readFile(file, 'utf8'))
const payload = await getPayload({ config })
const main = (
  await payload.find({
    collection: 'sites',
    where: { key: { equals: 'main' } },
    limit: 1,
    overrideAccess: true,
  })
).docs[0]
if (!main) throw new Error('The main site does not exist yet.')

const counts = { created: 0, updated: 0, unchanged: 0, staff: 0, failed: 0 }
// Rows whose target is itself a source go last, so the one-hop rule sees the final targets first.
const sources = new Set(planned.map((p) => normalizePath(p.source)))
const ordered = [...planned].sort(
  (a, b) =>
    Number(sources.has(normalizePath(a.target))) - Number(sources.has(normalizePath(b.target))),
)
for (const p of ordered.filter((p) => p.host === host)) {
  // Stored as the table stores them (redirect-rules.ts), so a second run finds them unchanged.
  const source = normalizePath(p.source)!
  const target = normalizePath(p.target)
  if (!target) {
    counts.failed++
    console.log(`  FAILED ${p.key}: the target ${p.target} is not a path`)
    continue
  }
  const notes = `From the migration inventory, approved by ${p.approval}.`
  try {
    const existing = (
      await payload.find({
        collection: 'redirects',
        where: { and: [{ site: { equals: main.id } }, { source: { equals: source } }] },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
    ).docs[0]
    if (!existing) {
      await payload.create({
        collection: 'redirects',
        data: {
          site: main.id,
          source,
          target,
          statusCode: '301',
          origin: 'import',
          inventoryKey: p.key,
          notes,
        },
        overrideAccess: true,
      })
      counts.created++
    } else if (existing.origin !== 'import') {
      console.log(`  kept the staff redirect for ${source} (inventory ${p.key} says ${target})`)
      counts.staff++
    } else if (existing.target === target && existing.statusCode === '301') {
      counts.unchanged++
    } else {
      await payload.update({
        collection: 'redirects',
        id: existing.id,
        data: { target, statusCode: '301', inventoryKey: p.key, notes },
        overrideAccess: true,
      })
      counts.updated++
    }
  } catch (error) {
    counts.failed++
    console.log(`  FAILED ${p.key} ${source}: ${(error as Error).message}`)
  }
}

const onHost = planned.filter((p) => p.host === host).length
console.log(`redirects from ${file}: ${onHost} of ${planned.length} planned rows are on ${host}`)
console.log(
  `  created ${counts.created}, updated ${counts.updated}, unchanged ${counts.unchanged}, staff redirects kept ${counts.staff}, failed ${counts.failed}`,
)
for (const s of skipped) console.log(`  skipped: ${s}`)
await payload.destroy()
process.exit(counts.failed ? 1 : 0)
