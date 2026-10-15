// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-15T11:00Z | Version: 1
// Staff draft preview (F-024, R-046; A-060): a signed-in member of staff whose content roles cover
// a site sees that site's pages at their public addresses as their newest version, drafts
// included, marked as a preview. Everyone else sees only published pages, exactly as before. The
// session is checked by Payload's own strategy (src/modules/identity/payload-strategy.ts), so a
// suspended account or a missing second factor previews nothing. Reads go through Payload's access
// with the person as the user (readWhereOrCovered), never around it.
import type { Payload } from 'payload'

import { can } from '../access/policy'
import { STAFF_CONTENT } from '../workflow/collection'
import type { Page } from '../../payload-types'

type Id = number | string

/** A member of staff, as Payload's auth returns them. */
export type Previewer = NonNullable<Awaited<ReturnType<Payload['auth']>>['user']>

/** Whether this person's content roles cover the site, so they may preview its drafts. Pure. */
export function mayPreview(user: unknown, site: Id): boolean {
  if (!user || (user as { collection?: string }).collection !== 'users') return false
  return STAFF_CONTENT.some((p) => can(user as never, p, { site }))
}

/** The person who may preview this site's drafts on this request, or null for everyone else. */
export async function previewerFor(
  payload: Payload,
  site: Id,
  headers: Headers,
): Promise<Previewer | null> {
  // No session cookie at all: a visitor, so no session lookup is made.
  if (!headers.get('cookie')) return null
  const { user } = await payload.auth({ headers })
  return user && mayPreview(user, site) ? user : null
}

/**
 * The page of a site at a slug: the published page for the public; the newest version, draft or
 * published, for a previewer. Null when there is none this person may read.
 */
export async function findPage(
  payload: Payload,
  site: Id,
  slug: string,
  previewer: Previewer | null,
): Promise<Page | null> {
  const found = await payload.find({
    collection: 'pages',
    where: { and: [{ site: { equals: site } }, { slug: { equals: slug } }] },
    limit: 1,
    depth: 1,
    overrideAccess: false,
    ...(previewer ? { draft: true, user: previewer } : {}),
  })
  return found.docs[0] ?? null
}
