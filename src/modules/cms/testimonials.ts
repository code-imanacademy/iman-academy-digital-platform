// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-15T09:00Z | Version: 1
// Testimonials for the public site (F-015, R-075, AC-019; D-094, A-059): a quote from a parent or
// a former student, with who gave it and the state of their consent. A testimonial reaches the
// public only while it is published through the workflow (R-046) and its consent is recorded, and
// the database query itself says so (src/collections/Testimonials.ts). Every read here uses the
// public's access.
import type { Payload } from 'payload'

import type { Media, Testimonial } from '../../payload-types'

type Id = number | string

/** Who gave a testimonial. Parents give them (D-094); current students are not asked here. */
export const CONTRIBUTOR_TYPES = [
  { label: 'Parent', value: 'parent' },
  { label: 'Former student', value: 'alumni' },
  { label: 'Other', value: 'other' },
] as const

/** The consent of the person who gave it (MG-012). Only "recorded" may be published (AC-019). */
export const CONSENT_STATES = [
  { label: 'Recorded', value: 'recorded' },
  { label: 'Not recorded', value: 'not-recorded' },
  { label: 'Withdrawn', value: 'withdrawn' },
] as const

export type ConsentState = (typeof CONSENT_STATES)[number]['value']

/** Why a testimonial may not be published, naming the missing consent (AC-019), or null. */
export function consentProblem(state: unknown): string | null {
  if (state === 'recorded') return null
  if (state === 'withdrawn')
    return 'Consent for this testimonial was withdrawn, so it cannot be published.'
  return 'Record the contributor’s consent before this testimonial is published.'
}

/** A testimonial as a card shows it. */
export interface TestimonialSummary {
  id: Id
  quote: string
  contributorName: string
  contributorType: string | null
  image: Media | null
}

const toSummary = (t: Testimonial): TestimonialSummary => ({
  id: t.id,
  quote: t.quote,
  contributorName: t.contributorName,
  contributorType: t.contributorType ?? null,
  image: t.image && typeof t.image === 'object' ? t.image : null,
})

/** The public testimonials of a site, in their order, then newest first. */
export async function listTestimonials(
  payload: Payload,
  site: Id,
  limit = 24,
): Promise<TestimonialSummary[]> {
  const found = await payload.find({
    collection: 'testimonials',
    where: { site: { equals: site } },
    sort: ['order', '-createdAt'],
    limit,
    depth: 1,
    overrideAccess: false,
  })
  return found.docs.map(toSummary)
}

/** A page's blocks with each testimonial-list block's testimonials attached. */
export async function withTestimonialLists<B extends { blockType: string }>(
  payload: Payload,
  site: Id,
  blocks: B[],
): Promise<Array<B & { testimonials?: TestimonialSummary[] }>> {
  return Promise.all(
    blocks.map(async (block) => {
      if (block.blockType !== 'testimonialList') return block
      const limit = (block as unknown as { limit?: number | null }).limit ?? 24
      return { ...block, testimonials: await listTestimonials(payload, site, limit) }
    }),
  )
}
