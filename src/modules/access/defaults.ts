// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T12:15Z | Version: 2 (2026-10-06: a migration may seed the roles as they stood when it was written)
// Creates the default sites and role bundles when they are missing (A-005, D-023). Runs at start-up
// and from the migration; idempotent. A role or site that exists is left as the administrators made
// it, except that the locked system administrator role keeps its permissions.
import type { Payload, PayloadRequest } from 'payload'

import { DEFAULT_ROLES, DEFAULT_SITES } from './permissions'

export const SYSTEM_ADMINISTRATOR_ROLE = 'system-administrator'

export async function ensureAccessDefaults(
  payload: Payload,
  req?: PayloadRequest,
  // A migration passes the roles as they stood when it was written, never today's: a permission
  // added later does not exist yet at that point of the schema's history.
  roles: ReadonlyArray<(typeof DEFAULT_ROLES)[number]> = DEFAULT_ROLES,
): Promise<void> {
  for (const site of DEFAULT_SITES) {
    const found = await payload.find({
      collection: 'sites',
      where: { key: { equals: site.key } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
      req,
    })
    if (!found.docs.length) {
      await payload.create({ collection: 'sites', data: site, overrideAccess: true, req })
    }
  }
  for (const role of roles) {
    const found = await payload.find({
      collection: 'roles',
      where: { key: { equals: role.key } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
      req,
    })
    if (!found.docs.length) {
      await payload.create({ collection: 'roles', data: role, overrideAccess: true, req })
    }
  }
}

export async function systemAdministratorRoleId(
  payload: Payload,
  req?: PayloadRequest,
): Promise<number> {
  const found = await payload.find({
    collection: 'roles',
    where: { key: { equals: SYSTEM_ADMINISTRATOR_ROLE } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  const role = found.docs[0]
  if (!role) throw new Error('The system administrator role is missing; run the access defaults.')
  return role.id
}
