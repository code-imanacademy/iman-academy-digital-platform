// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-01T07:00Z | Version: 1
// The rules of the media library (F-020, D-086, R-080, AC-024; U-083's recommendation): which
// images the public may see, which alternative text is real, and whether content may be published
// with the images it uses. A person decides whether an image shows a student; until then it is
// never public (D-047, D-050). Pure, except the publish check, which reads the images it names.
import { APIError, type CollectionBeforeChangeHook, type Where } from 'payload'

import { WORKFLOW_CONTEXT } from '../workflow/service'

/** The accepted file types. SVG can carry script and HEIC does not show in browsers (D-086). */
export const MEDIA_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

/** The answers to "does this image show a student?". Imported and new images start unchecked. */
export const SHOWS_STUDENT = [
  { label: 'Not checked yet', value: 'unchecked' },
  { label: 'No', value: 'no' },
  { label: 'Yes', value: 'yes' },
] as const

export type ShowsStudent = (typeof SHOWS_STUDENT)[number]['value']

/** The images the public may see: checked, and a student image only with a consent reference. */
export const PUBLIC_MEDIA: Where = {
  or: [
    { showsStudent: { equals: 'no' } },
    { and: [{ showsStudent: { equals: 'yes' } }, { consentReference: { exists: true } }] },
  ],
}

export interface MediaLike {
  id: number | string
  alt?: string | null
  decorative?: boolean | null
  showsStudent?: string | null
  consentReference?: string | null
}

/** The same rule as PUBLIC_MEDIA, for one record. */
export function isPublicMedia(m: MediaLike): boolean {
  return m.showsStudent === 'no' || (m.showsStudent === 'yes' && !!m.consentReference?.trim())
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

/** Why an image cannot appear in published content, or null when it can (AC-024, U-083). */
export function mediaIssue(m: MediaLike | null | undefined): MediaIssue | null {
  if (!m) return 'missing'
  if (!m.decorative && !m.alt?.trim()) return 'no-alt'
  if (m.showsStudent !== 'no' && m.showsStudent !== 'yes') return 'not-checked'
  if (m.showsStudent === 'yes' && !m.consentReference?.trim()) return 'no-consent'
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
  return ids
}

/** What is wrong, said of one image and of several. */
const ISSUE_TEXT: Record<MediaIssue, [string, string]> = {
  missing: ['no longer exists', 'no longer exist'],
  'no-alt': [
    'has no alternative text (or the decorative mark)',
    'have no alternative text (or the decorative mark)',
  ],
  'not-checked': [
    'is not yet checked for whether it shows a student',
    'are not yet checked for whether they show a student',
  ],
  'no-consent': [
    'shows a student and has no consent reference',
    'show a student and have no consent reference',
  ],
}

/** The refusal message: what is wrong, with the image numbers of each kind. Pure. */
export function publishRefusal(
  issues: { id: number | string; issue: MediaIssue }[],
): string | null {
  if (!issues.length) return null
  const parts = (Object.keys(ISSUE_TEXT) as MediaIssue[])
    .map((kind) => {
      const ids = issues.filter((i) => i.issue === kind).map((i) => i.id)
      if (!ids.length) return null
      const [one, many] = ISSUE_TEXT[kind]
      return ids.length === 1 ? `image ${ids[0]} ${one}` : `images ${ids.join(', ')} ${many}`
    })
    .filter(Boolean)
  return `This cannot be published yet: ${parts.join('; ')}. Fix them in the media library.`
}

/**
 * On publishing through the workflow (the only way to publish, R-046): refused while any image the
 * item uses is not ready for the public, naming which (AC-024, U-083).
 */
export const mediaReadyToPublish: CollectionBeforeChangeHook = async ({ data, req, context }) => {
  if (context[WORKFLOW_CONTEXT] !== true || data._status !== 'published') return data
  const ids = mediaIdsOf(data)
  if (!ids.length) return data
  const found = await req.payload.find({
    collection: 'media',
    where: { id: { in: ids } },
    limit: ids.length,
    depth: 0,
    overrideAccess: true,
    req,
  })
  const byId = new Map(found.docs.map((d) => [String(d.id), d as unknown as MediaLike]))
  const issues = ids
    .map((id) => ({ id, issue: mediaIssue(byId.get(String(id))) }))
    .filter((i): i is { id: number | string; issue: MediaIssue } => i.issue !== null)
  const refusal = publishRefusal(issues)
  if (refusal) throw new APIError(refusal, 400, null, true)
  return data
}

/** Set by the WordPress import (F-032), the one writer of media that runs with no signed-in person. */
export const IMPORT_CONTEXT = 'iadpWordPressImport'

/** Set by `pnpm media:sizes`, which only adds the smaller copies of images stored before them. */
export const SIZES_CONTEXT = 'iadpMediaSizes'

/**
 * An item uses only images of its own site (D-023), checked on the server on every save that names
 * images: the editor's picker shows only them, but the API does not go through the picker
 * (review of 2026-10-01, finding 1).
 */
export const mediaOfOwnSite: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  if (data.layout === undefined && data.featuredImage === undefined) return data
  const ids = mediaIdsOf({
    layout: data.layout ?? originalDoc?.layout,
    featuredImage:
      data.featuredImage !== undefined ? data.featuredImage : originalDoc?.featuredImage,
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
