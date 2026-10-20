// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-16T09:00Z | Version: 2 (2026-10-19: reads through media-worklist-load.ts, shared with the admin screen SCR-108)
// pnpm media:worklist <out.csv> [page-slug,page-slug,...]
// Writes the image-check worklist (src/modules/cms/media-worklist.ts) as CSV: every image the latest
// version of a page, story, event, profile, publication or testimonial uses that the public does
// not see yet, once, most important first. The slugs name pages to check straight after the home
// page, such as "admissions,about". Reads only; changes nothing. File names can name people, so the
// file must be written outside this repository; the console shows counts only.
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

import config from '@payload-config'
import { getPayload } from 'payload'

import { assumedConsentAllowed } from '../modules/cms/media'
import { buildWorklist, WORKLIST_COLLECTIONS, worklistCsv } from '../modules/cms/media-worklist'
import { loadWorklistInput } from '../modules/cms/media-worklist-load'
import { getEnv } from '../modules/system/env'

const [out, firstArg] = process.argv.slice(2)
if (!out) {
  console.error('Usage: pnpm media:worklist <out.csv> [page-slug,page-slug,...]')
  process.exit(1)
}
const file = path.resolve(out)
const rel = path.relative(path.resolve(process.cwd()), file)
if (rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel))) {
  console.error('Write the worklist outside this repository: image file names can name people.')
  process.exit(1)
}
const first = (firstArg ?? '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

const payload = await getPayload({ config })
const { items, media } = await loadWorklistInput(payload)

const { rows, counts } = buildWorklist(
  items,
  media,
  first,
  undefined,
  assumedConsentAllowed(getEnv()),
)
await mkdir(path.dirname(file), { recursive: true })
await writeFile(file, '﻿' + worklistCsv(rows))

const n = counts.usedNotReady
console.log(`items read: ${items.length} (${WORKLIST_COLLECTIONS.join(', ')}; latest versions)`)
console.log(`images: ${counts.media}; used by those items: ${counts.used} of ${counts.media}`)
console.log(`  used and already public: ${counts.usedReady} of ${counts.used}`)
console.log(
  `  used and waiting: ${rows.length} (not checked ${n['not-checked']}, no alternative text ${n['no-alt']}, student image without consent ${n['no-consent']}, missing image ${n.missing})`,
)
console.log(
  `  used by nothing: ${counts.unused} of ${counts.media} (${counts.unusedNotReady} not public); not in the worklist`,
)
console.log(`worklist: ${rows.length} rows written to ${file}`)
await payload.destroy()
process.exit(0)
