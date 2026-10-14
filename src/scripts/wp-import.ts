// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T10:35Z | Version: 3 (2026-10-01T08:25Z: the media library's images, F-020, D-086)
// pnpm wp:import
// Loads the WordPress import package (D-068) at IADP_WP_IMPORT_DIR into the main site as drafts
// (F-032 slice B, D-073, D-050): the images of its images folder into the media library, not
// public until checked (F-020, D-086), then categories, tags, stories and pages, from the plan
// src/modules/migration/wordpress/load-plan.ts builds with the migration inventory at
// IADP_INVENTORY (default engineering/migration/url-inventory.csv). Re-runnable: items are found
// again by their WordPress source. Publishes nothing. Prints counts, WordPress ids and codes only,
// never titles or text (migration-plan.md 7.1). Exits 1 if anything failed.
import config from '@payload-config'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { getPayload } from 'payload'

import { buildLoadPlan } from '../modules/migration/wordpress/load-plan'
import { runLoad } from '../modules/migration/wordpress/load'
import { loadPackage } from '../modules/migration/wordpress/package'

const dir = process.env.IADP_WP_IMPORT_DIR
if (!dir) {
  console.error(
    'Set IADP_WP_IMPORT_DIR to the unpacked import package folder (the one holding content.json).',
  )
  process.exit(1)
}
const inventory = process.env.IADP_INVENTORY ?? 'engineering/migration/url-inventory.csv'

const plan = buildLoadPlan(await loadPackage(dir), await readFile(inventory, 'utf8'))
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

// IADP_IMPORT_ADOPT_UNMARKED=1: see LoadOptions in load.ts. Only where nobody edited the imports.
const result = await runLoad(payload, plan, main.id, {
  adoptUnmarked: process.env.IADP_IMPORT_ADOPT_UNMARKED === '1',
  imagesDir: path.join(dir, 'images'),
})

const count = (c: 'pages' | 'stories') => plan.items.filter((i) => i.collection === c).length
console.log(`WordPress import into the main site (drafts only), package ${dir}`)
console.log(
  `  media: ${plan.media.length} planned; created ${result.media.created}, already there ${result.media.existing}, failed ${result.media.failed}; not imported ${
    Object.entries(plan.mediaSkipped)
      .map(([k, v]) => `${k} ${v}`)
      .join(', ') || 'none'
  }`,
)
console.log(
  `  categories and tags: ${plan.terms.length} planned; created ${result.terms.created}, already there ${result.terms.existing}, failed ${result.terms.failed}`,
)
for (const c of ['stories', 'pages'] as const) {
  const r = result.items[c]
  console.log(
    `  ${c}: ${count(c)} planned; created ${r.created}, updated ${r.updated}, unchanged ${r.unchanged}, left because published ${r['published-left']}, in review ${r['in-review-left']} or edited by staff ${r['edited-left']}, address taken ${r['address-taken']}, failed ${r.failed}`,
  )
}
console.log(
  `  not imported: ${plan.skipped.length} (${plan.skipped.map((s) => `${s.wpId} ${s.reason}`).join('; ')})`,
)
const notes: Record<string, number> = {}
for (const i of plan.items)
  for (const [k, v] of Object.entries(i.notes)) notes[k] = (notes[k] ?? 0) + (v ?? 0)
console.log(
  `  conversion notes: ${
    Object.entries(notes)
      .map(([k, v]) => `${k} ${v}`)
      .join(', ') || 'none'
  }`,
)
for (const a of result.attention)
  console.log(`  ${a.outcome} ${a.collection} ${a.wpId || ''} ${a.detail ?? ''}`.trimEnd())

await payload.destroy()
process.exit(
  result.media.failed ||
    result.terms.failed ||
    result.items.pages.failed ||
    result.items.stories.failed
    ? 1
    : 0,
)
