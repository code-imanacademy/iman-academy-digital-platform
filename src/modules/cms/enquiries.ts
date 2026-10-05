// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-05T10:40Z | Version: 1
// The new enquiries in a person's work queue (F-028, AC-038, SCR-047, D-092): submissions still
// marked new, of forms whose handling role the person holds with enquiries.handle, on a site that
// role assignment covers. By role, never by name (R-005). Only the form's title and the time are
// listed; the enquiry itself is read in the admin panel, under the same permission.
import type { Payload } from 'payload'

import type { PrincipalLike } from '../access/policy'

type Id = number | string

const idOf = (v: unknown): Id | null =>
  v == null ? null : typeof v === 'object' ? ((v as { id?: Id }).id ?? null) : (v as Id)

/** The (role, site) pairs through which the person handles enquiries; a null site is every site. */
export function handlingAssignments(
  user: PrincipalLike | null | undefined,
): Array<{ role: Id; site: Id | null }> {
  if (!user || user.status !== 'active') return []
  const pairs: Array<{ role: Id; site: Id | null }> = []
  for (const a of user.roles ?? []) {
    const role = a.role
    if (!role || typeof role !== 'object' || role.id == null) continue
    if (!role.permissions?.includes('enquiries.handle')) continue
    pairs.push({ role: role.id, site: idOf(a.site) })
  }
  return pairs
}

export interface QueueItem {
  collection: string
  id: Id
  title: string
  since: string
}

export async function newEnquiriesFor(
  payload: Payload,
  user: PrincipalLike | null | undefined,
): Promise<QueueItem[]> {
  const pairs = handlingAssignments(user)
  if (!pairs.length) return []
  const forms = await payload.find({
    collection: 'forms',
    where: { handlerRole: { in: [...new Set(pairs.map((p) => p.role))] } },
    depth: 0,
    pagination: false,
    overrideAccess: true,
    select: { handlerRole: true, site: true },
  })
  const mine = forms.docs
    .filter((f) =>
      pairs.some(
        (p) =>
          String(p.role) === String(idOf(f.handlerRole)) &&
          (p.site == null || String(p.site) === String(idOf(f.site))),
      ),
    )
    .map((f) => f.id)
  if (!mine.length) return []
  const found = await payload.find({
    collection: 'form-submissions',
    where: { and: [{ status: { equals: 'new' } }, { form: { in: mine } }] },
    sort: 'createdAt',
    depth: 0,
    limit: 50,
    overrideAccess: true,
    select: { formTitle: true, createdAt: true },
  })
  return found.docs.map((d) => ({
    collection: 'form-submissions',
    id: d.id,
    title: d.formTitle,
    since: d.createdAt,
  }))
}
