// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T10:40Z | Version: 1
// The legal entities and which one a site's money goes to (D-037, A-068). Created at start-up when
// missing; the names are working names until the owner gives the legal ones (U-032, U-034).
import type { Payload, PayloadRequest } from 'payload'

import { LEGAL_ENTITIES } from '../../collections/LegalEntities'

type Id = number | string

export const DEFAULT_ENTITIES = [
  { key: 'academy', name: 'Iman Academy', site: 'main', receiptPrefix: 'IA' },
  { key: 'trust', name: 'Iman Academy Trust', site: 'trust', receiptPrefix: 'IAT' },
] as const

const TO_CONFIRM = '[TO CONFIRM: legal name, registration number and address (U-032, U-034, U-048)]'

/** Creates the two entities when missing (start-up, idempotent). */
export async function ensureLegalEntities(payload: Payload): Promise<void> {
  for (const entity of DEFAULT_ENTITIES) {
    const existing = await payload.count({
      collection: LEGAL_ENTITIES as never,
      where: { key: { equals: entity.key } },
      overrideAccess: true,
    })
    if (existing.totalDocs) continue
    const site = (
      await payload.find({
        collection: 'sites',
        where: { key: { equals: entity.site } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
    ).docs[0]
    if (!site) continue
    await payload.create({
      collection: LEGAL_ENTITIES as never,
      data: {
        key: entity.key,
        name: entity.name,
        site: site.id,
        receiptPrefix: entity.receiptPrefix,
        issuerDetails: TO_CONFIRM,
      } as never,
      overrideAccess: true,
    })
  }
}

/** The entity that receives a site's money (A-068), or null when the site has none. */
export async function entityForSite(
  payload: Payload,
  site: Id,
  req?: PayloadRequest,
): Promise<{ id: Id; key: string; name: string; receiptPrefix: string } | null> {
  const found = await payload.find({
    collection: LEGAL_ENTITIES as never,
    where: { site: { equals: site } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  return (found.docs[0] as never) ?? null
}
