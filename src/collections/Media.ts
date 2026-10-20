// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-01T07:10Z | Version: 5 (2026-10-20: the assumed consent and description of development, A-062, A-066)
// The media library (F-020, D-086, R-080; SCR-052): one record per image, of one site (D-023),
// with its alternative text and whether it shows a student. The files sit in IADP_MEDIA_DIR until
// F-006 chooses a store. Payload checks this collection's read access on every file request, so
// an image the public may not see is refused by the server, not hidden by the page (R-045, D-047).
// A file is never replaced or deleted: a new file is a new record (D-022). Every image also gets
// smaller WebP copies (src/modules/cms/image-sizes.ts, D-087), served by the same checked route.
import path from 'node:path'

import {
  APIError,
  type Access,
  type CollectionAfterChangeHook,
  type CollectionBeforeChangeHook,
  type CollectionBeforeOperationHook,
  type CollectionConfig,
  type FieldAccess,
  type TextField,
  type Where,
} from 'payload'
import sharp from 'sharp'

import { userOf } from '../modules/access/payload-access'
import { can } from '../modules/access/policy'
import { changedFields, recordAudit } from '../modules/audit/audit'
import { legacySourceField, legacySourceIndex } from '../modules/cms/legacy-source'
import { payloadImageSizes } from '../modules/cms/image-sizes'
import {
  ASSUME_DEV_CONTEXT,
  ASSUMED_ALT,
  ASSUMED_CONSENT,
  IMPORT_CONTEXT,
  MEDIA_TYPES,
  SHOWS_STUDENT,
  SIZES_CONTEXT,
  assumedConsentAllowed,
  publicMedia,
} from '../modules/cms/media'
import { getEnv } from '../modules/system/env'
import { STAFF_CONTENT, bySite } from '../modules/workflow/collection'

const MEDIA_ROLES = [...STAFF_CONTENT, 'cms.media.manage']

/** The public sees images ready for it; staff see every image of the sites their roles cover. */
const readMedia: Access = ({ req }) => {
  const user = userOf(req)
  const reach = MEDIA_ROLES.map((p) => bySite(user, p))
  if (reach.includes(true)) return true
  const limited = reach.filter((r): r is Where => typeof r === 'object')
  const publicRule = publicMedia(assumedConsentAllowed(getEnv()))
  return limited.length ? { or: [publicRule, ...limited] } : publicRule
}

/** Consent and import details are for staff only; the public API never shows them. */
const staffOnly: FieldAccess = ({ req }) => Boolean(req.user)

const siteOf = (v: unknown) =>
  v && typeof v === 'object' ? (v as { id?: number | string }).id : (v as number | string)

const guard: CollectionBeforeChangeHook = async ({
  context,
  data,
  operation,
  originalDoc,
  req,
}) => {
  if (typeof data.consentReference === 'string')
    data.consentReference = data.consentReference.trim() || null
  // An empty text is no text, so the public rule (alt text present) cannot be met by spaces.
  if (typeof data.alt === 'string') data.alt = data.alt.trim() || null
  if (operation === 'update' && req.file)
    throw new APIError(
      'A file is never replaced. Upload the new image as a new item.',
      400,
      null,
      true,
    )
  // Only the import (F-032) runs with no signed-in person, and it says so (review finding 2);
  // any other write without a person is refused below, since no one's roles cover it.
  if (!req.user && context[IMPORT_CONTEXT] === true) return data
  // The assumed consent of A-062 and alternative text of A-066 are never written where they would
  // not count, so production holds only real consents and descriptions, whoever types them.
  const allowAssumed = assumedConsentAllowed(getEnv())
  if (data.consentReference === ASSUMED_CONSENT && !allowAssumed)
    throw new APIError('An assumed consent is for development only (A-062).', 400, null, true)
  if (data.alt === ASSUMED_ALT && !allowAssumed)
    throw new APIError('An assumed description is for development only (A-066).', 400, null, true)
  // `pnpm media:assume-dev` (A-062, A-066), outside production only: an unchecked image gets
  // "shows a student" with the assumed consent, an image with no alternative text the assumed
  // one, and nothing else changes.
  if (!req.user && context[ASSUME_DEV_CONTEXT] === true) {
    const was = (k: string) => (originalDoc as Record<string, unknown> | undefined)?.[k] ?? null
    const changed = Object.keys(data).filter(
      (k) => k !== 'updatedAt' && JSON.stringify(data[k] ?? null) !== JSON.stringify(was(k)),
    )
    const consentOk =
      was('showsStudent') === 'unchecked' &&
      data.showsStudent === 'yes' &&
      data.consentReference === ASSUMED_CONSENT
    const altOk = !was('alt') && data.alt === ASSUMED_ALT
    if (
      operation !== 'update' ||
      !allowAssumed ||
      !changed.length ||
      changed.some((k) =>
        k === 'alt' ? !altOk : k === 'showsStudent' || k === 'consentReference' ? !consentOk : true,
      )
    )
      throw new APIError('Only the assumed values may be written this way.', 400, null, true)
    return data
  }
  // `pnpm media:sizes` adds the copies of an image stored before them, and nothing else.
  if (!req.user && context[SIZES_CONTEXT] === true) {
    // Payload hands this hook the whole record, so the rule is on values: nothing but sizes changes.
    const same = (k: string) =>
      JSON.stringify(data[k] ?? null) === JSON.stringify(originalDoc?.[k] ?? null)
    if (operation !== 'update' || Object.keys(data).some((k) => k !== 'sizes' && !same(k)))
      throw new APIError('Only image sizes may be added this way.', 400, null, true)
    return data
  }
  const site = siteOf(data.site ?? originalDoc?.site)
  const user = userOf(req)
  const mayEdit =
    can(user, 'cms.media.manage', { site }) ||
    (operation === 'update' && can(user, 'cms.content.publish', { site }))
  if (!mayEdit) throw new APIError('Your roles do not cover this site.', 403, null, true)
  // Publishers decide what goes public (D-086, D-089): answering "shows a student", which puts a
  // ready image on live pages at once, and recording or removing a consent, need the publish
  // permission of the image's site. Contributors upload and describe; the answer starts unchecked.
  const consentChanged =
    (data.consentReference ?? null) !== (originalDoc?.consentReference ?? null) &&
    data.consentReference !== undefined
  const answerChanged =
    data.showsStudent !== undefined &&
    data.showsStudent !== (originalDoc?.showsStudent ?? 'unchecked')
  if ((consentChanged || answerChanged) && !can(userOf(req), 'cms.content.publish', { site }))
    throw new APIError(
      'Only a publisher of this site can say whether an image shows a student, or record a consent.',
      403,
      null,
      true,
    )
  return data
}

/** Every change to whether an image shows a student, or to its consent, is audited (D-086). */
const audit: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req }) => {
  if (operation === 'create' && doc.showsStudent === 'unchecked' && !doc.consentReference)
    return doc
  const change = changedFields(
    operation === 'create' ? null : previousDoc,
    doc,
    ['showsStudent', 'consentReference'],
    ['consentReference'],
  )
  if (change)
    await recordAudit(req, {
      action: 'media.consent',
      subjectType: 'media',
      subjectId: doc.id,
      site: siteOf(doc.site) ?? null,
      ...change,
    })
  return doc
}

/**
 * A phone photo stored sideways with a rotation flag is turned upright before Payload measures it.
 * Payload decides which copies to skip from the unrotated size, so a portrait photo could otherwise
 * get a copy wider than itself (review of 2026-10-01, finding 1). Rotating also drops the photo's
 * metadata, such as where it was taken.
 */
const straighten: CollectionBeforeOperationHook = async ({ args, operation, req }) => {
  const file = req.file
  if (operation !== 'create' || !file) return args
  const input = file.tempFilePath || file.data
  const { orientation } = await sharp(input).metadata()
  if (!orientation || orientation === 1) return args
  const data = await sharp(input).rotate().toBuffer()
  req.file = { ...file, data, size: data.length, tempFilePath: undefined }
  return args
}

const importedFrom = legacySourceField as TextField

export const mediaDir = () => getEnv().IADP_MEDIA_DIR ?? path.resolve(process.cwd(), 'media')

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Image', plural: 'Media library' },
  admin: {
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'alt', 'showsStudent', 'site', 'updatedAt'],
    description:
      'An image appears on the public site only once it has alternative text (or is decorative) and a publisher has answered "Shows a student"; a student image also needs a consent reference. Until then, pages that use it are published without it.',
  },
  upload: {
    staticDir: mediaDir(),
    mimeTypes: MEDIA_TYPES,
    imageSizes: payloadImageSizes,
    adminThumbnail: 'thumbnail',
    // No server-side fetch of a file from a URL (D-086).
    pasteURL: false,
    // No shared cache keeps an image after it is withdrawn (D-047), until a CDN arrives (U-094).
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'private, max-age=60')
      headers.set('X-Content-Type-Options', 'nosniff')
      return headers
    },
  },
  indexes: [legacySourceIndex],
  access: {
    read: readMedia,
    create: ({ req }) => can(userOf(req), 'cms.media.manage'),
    // Media managers describe images; publishers answer "shows a student" and record consent
    // (D-089), so either may edit an image of a site their role covers (review finding 2).
    update: ({ req }) => {
      const reach = ['cms.media.manage', 'cms.content.publish'].map((p) => bySite(userOf(req), p))
      if (reach.includes(true)) return true
      const limited = reach.filter((r): r is Where => typeof r === 'object')
      return limited.length ? { or: limited } : false
    },
    // Never deleted (D-022): an image used by old versions of a page stays available to them.
    delete: () => false,
  },
  fields: [
    {
      name: 'site',
      type: 'relationship',
      relationTo: 'sites',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'alt',
      label: 'Alternative text',
      type: 'text',
      maxLength: 200,
      admin: {
        description:
          'What the image shows, for people who cannot see it. Required before the image is published, unless it is decorative.',
      },
    },
    {
      name: 'decorative',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Only decoration: screen readers skip it.' },
    },
    {
      name: 'showsStudent',
      label: 'Shows a student',
      type: 'select',
      required: true,
      defaultValue: 'unchecked',
      options: [...SHOWS_STUDENT],
      access: { read: staffOnly },
      admin: {
        position: 'sidebar',
        description:
          'Not public until a publisher answers this, and the image has alternative text.',
      },
    },
    {
      name: 'consentReference',
      type: 'text',
      maxLength: 120,
      access: { read: staffOnly },
      admin: {
        position: 'sidebar',
        condition: (data) => data?.showsStudent === 'yes',
        description:
          'The consent form version and date, such as "Photo consent v2, 2026-09-01". Never a name. Publishers only.',
      },
    },
    { ...importedFrom, access: { ...importedFrom.access, read: staffOnly } },
  ],
  hooks: {
    beforeOperation: [straighten],
    beforeChange: [guard],
    afterChange: [audit],
  },
}
