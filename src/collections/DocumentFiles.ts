// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T14:10Z | Version: 1
// The stored versions of documents (F-018, R-078, AC-022; A-054): one record per uploaded file,
// of one document and one site. A file is never replaced or deleted (PRD 3.3, D-022): a new version
// is a new record, and the document names which one is current. Staff of the site read them, with
// the document's history; the public never reads this collection, and Payload checks this read
// access on every file request. The public gets a document's current file only through its
// address (src/app/(frontend)/en/documents/[slug]/route.ts).
import { APIError, type CollectionBeforeChangeHook, type CollectionConfig } from 'payload'

import { userOf } from '../modules/access/payload-access'
import { can } from '../modules/access/policy'
import { DOCUMENT_TYPES, documentsDir } from '../modules/cms/documents'
import { STAFF_CONTENT, bySite } from '../modules/workflow/collection'
import { mediaDir } from './Media'

const idOf = (v: unknown) =>
  v == null
    ? null
    : typeof v === 'object'
      ? (v as { id?: number | string }).id
      : (v as number | string)

const guard: CollectionBeforeChangeHook = async ({ data, operation, originalDoc, req }) => {
  if (operation === 'update' && req.file)
    throw new APIError(
      'A version is never replaced. Upload the new file as a new version.',
      400,
      null,
      true,
    )
  if (operation === 'update') {
    // Only the note may change: the file, its document and its site are fixed once stored.
    for (const key of ['document', 'site'] as const)
      if (data[key] !== undefined && String(idOf(data[key])) !== String(idOf(originalDoc?.[key])))
        throw new APIError('A stored version stays with its document.', 400, null, true)
  }
  const site = idOf(data.site ?? originalDoc?.site)
  if (!can(userOf(req), 'cms.content.edit', { site }))
    throw new APIError('Your roles do not cover this site.', 403, null, true)
  // The document must be of the same site (D-023).
  const document = idOf(data.document ?? originalDoc?.document)
  const found = await req.payload.find({
    collection: 'documents',
    where: { and: [{ id: { equals: document } }, { site: { equals: site } }] },
    limit: 1,
    depth: 0,
    draft: true,
    overrideAccess: true,
    req,
  })
  if (!found.docs.length)
    throw new APIError('A version belongs to a document of the same site.', 400, null, true)
  return data
}

export const DocumentFiles: CollectionConfig = {
  slug: 'document-files',
  labels: { singular: 'Document version', plural: 'Document versions' },
  admin: {
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'document', 'note', 'site', 'createdAt'],
    group: 'Documents',
    description:
      'Every uploaded file is kept. To change a document, upload a new version here, then choose it as the current file on the document and publish the document.',
  },
  defaultSort: '-createdAt',
  access: {
    // Staff of the sites their content roles cover; never the public.
    read: ({ req }) => {
      const reach = STAFF_CONTENT.map((p) => bySite(userOf(req), p))
      if (reach.includes(true)) return true
      const limited = reach.filter((r) => typeof r === 'object')
      return limited.length ? { or: limited } : false
    },
    create: ({ req }) => can(userOf(req), 'cms.content.edit'),
    update: ({ req }) => bySite(userOf(req), 'cms.content.edit'),
    delete: () => false,
  },
  upload: {
    staticDir: documentsDir(mediaDir()),
    mimeTypes: DOCUMENT_TYPES,
    pasteURL: false,
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'private, no-store')
      headers.set('X-Content-Type-Options', 'nosniff')
      return headers
    },
  },
  fields: [
    {
      name: 'document',
      type: 'relationship',
      relationTo: 'documents',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'site',
      type: 'relationship',
      relationTo: 'sites',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'note',
      label: 'What changed',
      type: 'text',
      maxLength: 200,
      admin: { description: 'Such as "2027 fees". Shown to staff in the history.' },
    },
  ],
  hooks: { beforeChange: [guard] },
}
