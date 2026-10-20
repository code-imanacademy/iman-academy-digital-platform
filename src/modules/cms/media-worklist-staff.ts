// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-19T09:00Z | Version: 1
// The image-check worklist for one signed-in person (F-020, SCR-108, A-061; D-086, D-089): the
// same ranked list as the CSV, limited to the images of the sites where their roles let them edit
// an image (cms.media.manage, or cms.content.publish), a page at a time, with what each image has
// now and what this person may change. It changes nothing: a save goes through the media
// collection, whose guard still lets only a publisher answer "Shows a student" or record a consent,
// and audits it (src/collections/Media.ts).
import type { Payload } from 'payload'

import { can, type PrincipalLike } from '../access/policy'
import { getEnv } from '../system/env'
import { assumedConsentAllowed } from './media'
import { buildWorklist, type WorklistResult, type WorklistRow } from './media-worklist'
import { loadWorklistInput } from './media-worklist-load'

export interface StaffWorklistRow extends WorklistRow {
  alt: string | null
  decorative: boolean
  showsStudent: string
  consentReference: string | null
  thumbnail: string | null
  /** May write the alternative text and mark it decorative. */
  canDescribe: boolean
  /** May answer "Shows a student" and record a consent: a publisher of the image's site. */
  canAnswer: boolean
}

export interface StaffWorklist {
  counts: WorklistResult['counts']
  total: number
  offset: number
  limit: number
  rows: StaffWorklistRow[]
}

export const WORKLIST_PAGE = 20
const MAX_PAGE = 100

/** Whether the person may open the worklist at all: an image editor somewhere. */
export const mayCheckImages = (user: PrincipalLike | null | undefined) =>
  can(user, 'cms.media.manage') || can(user, 'cms.content.publish')

export async function mediaWorklistFor(
  payload: Payload,
  user: PrincipalLike,
  opts: { first?: string[]; offset?: number; limit?: number } = {},
): Promise<StaffWorklist> {
  const { items, media, sites } = await loadWorklistInput(payload)
  const siteIdOf = new Map([...sites].map(([id, key]) => [key, id]))
  const mayEdit = (site: string | null) => {
    // can() treats a missing site as "any site"; an image of no known site is nobody's here.
    const id = site == null ? undefined : siteIdOf.get(site)
    if (id == null) return false
    return (
      can(user, 'cms.media.manage', { site: id }) || can(user, 'cms.content.publish', { site: id })
    )
  }
  const { rows, counts } = buildWorklist(
    items,
    media,
    opts.first ?? [],
    mayEdit,
    assumedConsentAllowed(getEnv()),
  )

  const offset = Math.max(0, Math.floor(opts.offset ?? 0))
  const limit = Math.min(MAX_PAGE, Math.max(1, Math.floor(opts.limit ?? WORKLIST_PAGE)))
  const byId = new Map(media.map((m) => [String(m.id), m]))
  return {
    counts,
    total: rows.length,
    offset,
    limit,
    rows: rows.slice(offset, offset + limit).map((row) => {
      const m = byId.get(String(row.mediaId))
      const site = siteIdOf.get(row.site)
      const publisher = site != null && can(user, 'cms.content.publish', { site })
      return {
        ...row,
        alt: m?.alt ?? null,
        decorative: Boolean(m?.decorative),
        showsStudent: m?.showsStudent ?? 'unchecked',
        consentReference: m?.consentReference ?? null,
        thumbnail: m?.thumbnail ?? null,
        canDescribe:
          Boolean(m) && (publisher || (site != null && can(user, 'cms.media.manage', { site }))),
        canAnswer: Boolean(m) && publisher,
      }
    }),
  }
}
