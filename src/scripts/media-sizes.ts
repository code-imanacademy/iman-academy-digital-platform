// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-01T10:20Z | Version: 1
// pnpm media:sizes
// Makes the smaller WebP copies (src/modules/cms/image-sizes.ts, D-087) of every image stored before
// sizes existed, in the media folder (IADP_MEDIA_DIR), and records them on the image. Changes
// nothing else: not the original, not whether the image is public. Re-runnable: an image that
// already has its copies is skipped. Prints ids and counts only. Exits 1 if anything failed.
import config from '@payload-config'
import { getPayload } from 'payload'

import { mediaDir } from '../collections/Media'
import { makeSizes } from '../modules/cms/image-sizes'
import { SIZES_CONTEXT } from '../modules/cms/media'

const payload = await getPayload({ config })
const dir = mediaDir()
const counts = { done: 0, alreadyThere: 0, failed: 0 }
const failed: string[] = []

for (let page = 1; ; page++) {
  const batch = await payload.find({
    collection: 'media',
    limit: 100,
    page,
    depth: 0,
    sort: 'id',
    overrideAccess: true,
  })
  for (const doc of batch.docs) {
    const sizes = (doc.sizes ?? {}) as Record<string, { filename?: string | null } | undefined>
    // An image wider than the smallest copy has at least that copy once it is done.
    if (Object.values(sizes).some((s) => s?.filename) || (doc.width ?? 0) < 400) {
      counts.alreadyThere++
      continue
    }
    try {
      await payload.update({
        collection: 'media',
        id: doc.id,
        data: { sizes: await makeSizes(dir, doc.filename!) } as never,
        overrideAccess: true,
        context: { [SIZES_CONTEXT]: true },
      })
      counts.done++
    } catch (error) {
      counts.failed++
      failed.push(`${doc.id}: ${(error as { name?: string }).name ?? 'Error'}`)
    }
  }
  if (!batch.hasNextPage) break
}

console.log(
  `media sizes in ${dir}: made for ${counts.done}, already there or too small ${counts.alreadyThere}, failed ${counts.failed}`,
)
for (const f of failed) console.log(`  failed ${f}`)
await payload.destroy()
process.exit(counts.failed ? 1 : 0)
