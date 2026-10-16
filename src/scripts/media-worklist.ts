// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-16T09:00Z | Version: 1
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

import {
  buildWorklist,
  WORKLIST_COLLECTIONS,
  worklistCsv,
  type WorklistItem,
  type WorklistMedia,
} from '../modules/cms/media-worklist'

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

async function all<T>(collection: string, draft: boolean): Promise<T[]> {
  const docs: T[] = []
  for (let page = 1; ; page++) {
    const batch = await payload.find({
      collection: collection as never,
      limit: 100,
      page,
      depth: 0,
      sort: 'id',
      draft,
      overrideAccess: true,
    })
    docs.push(...(batch.docs as T[]))
    if (!batch.hasNextPage) break
  }
  return docs
}

const sites = new Map(
  (await all<{ id: number; key: string }>('sites', false)).map((s) => [String(s.id), s.key]),
)

const items: WorklistItem[] = []
for (const collection of WORKLIST_COLLECTIONS) {
  const useAsTitle = payload.collections[collection].config.admin.useAsTitle ?? 'id'
  // The latest version, draft or published: what will be published is what needs checking.
  for (const doc of await all<Record<string, unknown>>(collection, true))
    items.push({
      ...doc,
      collection,
      id: doc.id as number,
      label: String(doc[useAsTitle] ?? ''),
      slug: (doc.slug as string | undefined) ?? null,
      kind: (doc.kind as string | undefined) ?? null,
    })
}

const media: WorklistMedia[] = (await all<Record<string, unknown>>('media', false)).map((m) => ({
  id: m.id as number,
  filename: m.filename as string | null,
  alt: m.alt as string | null,
  decorative: m.decorative as boolean | null,
  showsStudent: m.showsStudent as string | null,
  consentReference: m.consentReference as string | null,
  site: sites.get(String(m.site)) ?? null,
}))

const { rows, counts } = buildWorklist(items, media, first)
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
