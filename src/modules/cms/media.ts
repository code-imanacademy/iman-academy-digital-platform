// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-01T07:00Z | Version: 5 (2026-10-20: a product's images, F-045; 2026-10-20: a consent and an alternative text assumed for development count outside production only, A-062, A-066)
// The rules of the media library (F-020, D-086, D-089, R-080, AC-024): which images are ready for
// the public, and which alternative text is real. An image is ready once it has alternative text
// (or is marked decorative) and a publisher has said whether it shows a student, with a consent
// reference for a student. Until then it is never public (D-047, D-050), and a published page
// simply leaves it out; it appears by itself once ready (D-089). Pure, except imagesNotShown.
import { APIError, type CollectionBeforeChangeHook, type PayloadRequest, type Where } from 'payload'

/** The accepted file types. SVG can carry script and HEIC does not show in browsers (D-086). */
export const MEDIA_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

/** The answers to "does this image show a student?". Imported and new images start unchecked. */
export const SHOWS_STUDENT = [
  { label: 'Not checked yet', value: 'unchecked' },
  { label: 'No', value: 'no' },
  { label: 'Yes', value: 'yes' },
] as const

export type ShowsStudent = (typeof SHOWS_STUDENT)[number]['value']

/**
 * The images the public may see: with alternative text or marked decorative (AC-024), and checked,
 * a student image only with a consent reference (D-086, D-089). `exists` is "not null" in
 * Postgres, so an empty text is refused here as well, not only trimmed away on save (review of
 * 2026-10-01, D-089 finding 1).
 */
const filled = (field: string): Where => ({
  and: [{ [field]: { exists: true } }, { [field]: { not_equals: '' } }],
})

/**
 * The consent reference `pnpm media:assume-dev` writes in local development and staging (A-062):
 * consent assumed so the site can be built, never a consent given. It counts only where
 * assumedConsentAllowed says so, and never in production, so no assumed image reaches the public.
 */
export const ASSUMED_CONSENT = 'Assumed for development (A-062), not a real consent'

/**
 * The alternative text `pnpm media:assume-dev` writes on an image with none (A-066): a marked
 * placeholder that counts as alternative text only where ASSUMED_CONSENT counts, never in
 * production, where the image stays off the public pages until it is described (D-089, AC-024).
 */
export const ASSUMED_ALT = 'Description pending (A-066)'

/** Whether the assumed values count here: local development, tests and staging only. */
export function assumedConsentAllowed(env: { IADP_ENV: string }): boolean {
  return env.IADP_ENV === 'local' || env.IADP_ENV === 'test' || env.IADP_ENV === 'staging'
}

const isAssumed = (ref: string | null | undefined) => ref?.trim() === ASSUMED_CONSENT
const isAssumedAlt = (alt: string | null | undefined) => alt?.trim() === ASSUMED_ALT

/** The rule for the public read. `allowAssumed` is assumedConsentAllowed(getEnv()) on the server. */
export function publicMedia(allowAssumed: boolean): Where {
  const consent: Where[] = [{ showsStudent: { equals: 'yes' } }, filled('consentReference')]
  if (!allowAssumed) consent.push({ consentReference: { not_equals: ASSUMED_CONSENT } })
  const described: Where = allowAssumed
    ? filled('alt')
    : { and: [filled('alt'), { alt: { not_equals: ASSUMED_ALT } }] }
  return {
    and: [
      { or: [{ decorative: { equals: true } }, described] },
      { or: [{ showsStudent: { equals: 'no' } }, { and: consent }] },
    ],
  }
}

export interface MediaLike {
  id: number | string
  alt?: string | null
  decorative?: boolean | null
  showsStudent?: string | null
  consentReference?: string | null
}

/** The same rule as publicMedia, for one record. */
export function isPublicMedia(m: MediaLike, allowAssumed = false): boolean {
  return mediaIssue(m, allowAssumed) === null
}

/**
 * Alternative text worth keeping, or null. WordPress fills it with "Image" or a file name far more
 * often than with a description (ux audit section 6: 204 of 216 sampled said "Image").
 */
export function realAltText(value: unknown): string | null {
  const text = typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : ''
  if (!text) return null
  if (/^(?:image|img|photo|picture|pic|untitled|thumbnail)[\s_-]*\d*$/i.test(text)) return null
  if (/\.(?:jpe?g|png|gif|webp|heic|svg|bmp|tiff?)$/i.test(text)) return null
  if (/^(?:img|dsc|dscn|dcim|pxl|wa)[\s_-]*[\d_ .-]+$/i.test(text)) return null
  if (/^(?:whatsapp image|screenshot)\b[\s\d_.:-]*(?:at\b[\s\d_.:-]*)?$/i.test(text)) return null
  if (/^[\d\s_.-]+$/.test(text)) return null
  return text.slice(0, 200)
}

export type MediaIssue = 'missing' | 'no-alt' | 'not-checked' | 'no-consent'

/**
 * Why an image is not shown to the public yet, or null when it is ready (AC-024, D-089). An assumed
 * consent (A-062) is no consent, and an assumed alternative text (A-066) no text, unless
 * `allowAssumed`, which fails closed when left out.
 */
export function mediaIssue(
  m: MediaLike | null | undefined,
  allowAssumed = false,
): MediaIssue | null {
  if (!m) return 'missing'
  if (!m.decorative && (!m.alt?.trim() || (isAssumedAlt(m.alt) && !allowAssumed))) return 'no-alt'
  if (m.showsStudent !== 'no' && m.showsStudent !== 'yes') return 'not-checked'
  if (m.showsStudent === 'yes' && !m.consentReference?.trim()) return 'no-consent'
  if (m.showsStudent === 'yes' && isAssumed(m.consentReference) && !allowAssumed)
    return 'no-consent'
  return null
}

const idOf = (v: unknown): number | string | null =>
  v == null
    ? null
    : typeof v === 'object'
      ? ((v as { id?: number | string }).id ?? null)
      : (v as number | string)

/** Every image a page or story uses: Image and Gallery blocks, and a story's featured image. */
export function mediaIdsOf(doc: {
  layout?: unknown
  featuredImage?: unknown
  programme?: { cardImage?: unknown } | null
  image?: unknown
  cover?: unknown
  images?: unknown
}): (number | string)[] {
  const ids: (number | string)[] = []
  const add = (v: unknown) => {
    const id = idOf(v)
    if (id != null && !ids.some((x) => String(x) === String(id))) ids.push(id)
  }
  for (const block of (doc.layout ?? []) as Record<string, unknown>[]) {
    if (block?.blockType === 'image') add(block.image)
    if (block?.blockType === 'gallery')
      for (const image of (block.images ?? []) as unknown[]) add(image)
  }
  add(doc.featuredImage)
  add(doc.programme?.cardImage)
  add(doc.image)
  add(doc.cover)
  // A product's images (F-045).
  for (const image of (Array.isArray(doc.images) ? doc.images : []) as unknown[]) add(image)
  return ids
}

/**
 * The images an item uses that the public does not see yet (D-089), for the workflow panel: the
 * item publishes anyway, and each appears once it is ready in the media library.
 */
export async function imagesNotShown(
  req: PayloadRequest,
  doc: Parameters<typeof mediaIdsOf>[0],
  allowAssumed = false,
): Promise<{ id: number | string; issue: MediaIssue }[]> {
  const ids = mediaIdsOf(doc)
  if (!ids.length) return []
  const found = await req.payload.find({
    collection: 'media',
    where: { id: { in: ids } },
    limit: ids.length,
    depth: 0,
    overrideAccess: true,
    req,
  })
  const byId = new Map(found.docs.map((d) => [String(d.id), d as unknown as MediaLike]))
  return ids
    .map((id) => ({ id, issue: mediaIssue(byId.get(String(id)), allowAssumed) }))
    .filter((i): i is { id: number | string; issue: MediaIssue } => i.issue !== null)
}

/** Set by the WordPress import (F-032), the one writer of media that runs with no signed-in person. */
export const IMPORT_CONTEXT = 'iadpWordPressImport'

/** Set by `pnpm media:sizes`, which only adds the smaller copies of images stored before them. */
export const SIZES_CONTEXT = 'iadpMediaSizes'

/** Set by `pnpm media:assume-dev` (A-062, A-066), which writes only the assumed values, outside production. */
export const ASSUME_DEV_CONTEXT = 'iadpAssumeDev'

/**
 * An item uses only images of its own site (D-023), checked on the server on every save that names
 * images: the editor's picker shows only them, but the API does not go through the picker
 * (review of 2026-10-01, finding 1).
 */
export const mediaOfOwnSite: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  if (
    data.layout === undefined &&
    data.featuredImage === undefined &&
    data.programme === undefined &&
    data.image === undefined &&
    data.cover === undefined &&
    data.images === undefined
  )
    return data
  const ids = mediaIdsOf({
    layout: data.layout ?? originalDoc?.layout,
    featuredImage:
      data.featuredImage !== undefined ? data.featuredImage : originalDoc?.featuredImage,
    // A programme's card image (F-011).
    programme: data.programme !== undefined ? data.programme : originalDoc?.programme,
    // A profile's image (F-014).
    image: data.image !== undefined ? data.image : originalDoc?.image,
    // A publication's cover (F-017).
    cover: data.cover !== undefined ? data.cover : originalDoc?.cover,
    // A product's images (F-045).
    images: data.images !== undefined ? data.images : originalDoc?.images,
  })
  if (!ids.length) return data
  const site = idOf(data.site ?? originalDoc?.site)
  const found = await req.payload.find({
    collection: 'media',
    where: { and: [{ id: { in: ids } }, { site: { equals: site } }] },
    limit: ids.length,
    depth: 0,
    overrideAccess: true,
    req,
  })
  if (found.docs.length !== ids.length)
    throw new APIError('Use images of this site only.', 400, null, true)
  return data
}
