// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T15:25Z | Version: 1
// Which site a request is for (D-023): the site whose domain matches the request's host, otherwise
// the main site (local development, previews).
import type { Payload } from 'payload'

export async function siteForHost(payload: Payload, host: string | null | undefined) {
  const hostname = (host ?? '').split(':')[0]?.toLowerCase() ?? ''
  if (hostname) {
    const byDomain = await payload.find({
      collection: 'sites',
      where: { domain: { equals: hostname } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (byDomain.docs[0]) return byDomain.docs[0]
  }
  const main = await payload.find({
    collection: 'sites',
    where: { key: { equals: 'main' } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return main.docs[0] ?? null
}

/** The page address for a path: "/" is the page whose slug is "home". */
export function slugForPath(segments: string[] | undefined): string {
  return segments?.length ? segments.join('/') : 'home'
}
