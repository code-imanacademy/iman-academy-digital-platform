// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T07:00Z | Version: 2 (2026-10-20: the assumed description too, A-066)
// pnpm media:assume-dev
// Local development and staging only (A-062, A-066), so the site can be built with its photos:
// every image still unchecked is answered "shows a student: yes" with the assumed consent
// (ASSUMED_CONSENT), and every image with no alternative text and not marked decorative gets the
// assumed description (ASSUMED_ALT). Neither is real: production refuses to run this and never
// counts either value, so those images come back on the image-check worklist there (SCR-108).
// Images already answered or described are left as they are. Each consent change is audited as
// media.consent by "system". Re-runnable. Prints counts only.
import config from '@payload-config'
import { getPayload, type Where } from 'payload'

import {
  ASSUME_DEV_CONTEXT,
  ASSUMED_ALT,
  ASSUMED_CONSENT,
  assumedConsentAllowed,
} from '../modules/cms/media'
import { getEnv } from '../modules/system/env'

const env = getEnv()
if (!assumedConsentAllowed(env)) {
  console.error(`Assumed values are for development only (A-062, A-066), not for ${env.IADP_ENV}.`)
  process.exit(1)
}

const payload = await getPayload({ config })
const counts = { consent: 0, alt: 0, failed: 0 }
const failed = new Set<string>()

const noAlt: Where = {
  and: [
    { decorative: { not_equals: true } },
    { or: [{ alt: { exists: false } }, { alt: { equals: '' } }] },
  ],
}
const todoWhere: Where = { or: [{ showsStudent: { equals: 'unchecked' } }, noAlt] }

// Every update takes an image out of the query, so the first page is read again each time; an
// image that failed is skipped, so the loop ends.
for (;;) {
  const batch = await payload.find({
    collection: 'media',
    where: failed.size
      ? { and: [todoWhere, { id: { not_in: [...failed].map(Number) } }] }
      : todoWhere,
    limit: 100,
    depth: 0,
    sort: 'id',
    overrideAccess: true,
  })
  if (!batch.docs.length) break
  for (const doc of batch.docs) {
    const data: Record<string, unknown> = {}
    if (doc.showsStudent === 'unchecked') {
      data.showsStudent = 'yes'
      data.consentReference = ASSUMED_CONSENT
    }
    if (!doc.decorative && !doc.alt?.trim()) data.alt = ASSUMED_ALT
    try {
      await payload.update({
        collection: 'media',
        id: doc.id,
        data,
        overrideAccess: true,
        context: { [ASSUME_DEV_CONTEXT]: true },
      })
      if (data.consentReference) counts.consent++
      if (data.alt) counts.alt++
    } catch (error) {
      counts.failed++
      failed.add(String(doc.id))
      console.log(`  failed ${doc.id}: ${(error as { name?: string }).name ?? 'Error'}`)
    }
  }
}

console.log(
  `assumed for development (${env.IADP_ENV}): consent on ${counts.consent} images, description on ${counts.alt}, failed ${counts.failed}`,
)
await payload.destroy()
process.exit(counts.failed ? 1 : 0)
