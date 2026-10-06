// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T14:20Z | Version: 1
// Documents and downloads (F-018, R-078, AC-022; A-054): policies, forms and other downloads, each
// with a category, an effective date, a visibility and its current file, one of its stored
// versions (src/collections/DocumentFiles.ts). Its public address, /en/documents/<slug>, never
// changes and serves the current file. It moves through the editorial workflow like a page
// (F-024): only the workflow service publishes (R-046), and a document is not published without a
// current file. Its history, every version ever uploaded, is listed for staff on the document.
import { APIError, type CollectionBeforeChangeHook, type CollectionConfig } from 'payload'

import { userOf } from '../modules/access/payload-access'
import { can } from '../modules/access/policy'
import { DOCUMENT_CATEGORIES } from '../modules/cms/documents'
import {
  bySite,
  readPublishedOrCovered,
  readVersionsCovered,
  workflowEndpoints,
  workflowGuard,
  workflowStateField,
} from '../modules/workflow/collection'

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const idOf = (v: unknown) =>
  v == null
    ? null
    : typeof v === 'object'
      ? (v as { id?: number | string }).id
      : (v as number | string)

/** The current file is one of this document's own versions; a published document has one. */
const currentFile: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const current = data.current !== undefined ? data.current : originalDoc?.current
  if (data._status === 'published' && idOf(current) == null)
    throw new APIError('A document needs a current file before it is published.', 400, null, true)
  if (data.current === undefined || idOf(data.current) == null) return data
  const found = await req.payload.find({
    collection: 'document-files',
    where: {
      and: [
        { id: { equals: idOf(data.current) } },
        { document: { equals: originalDoc?.id ?? -1 } },
      ],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  if (!found.docs.length)
    throw new APIError('Choose one of this document’s own versions.', 400, null, true)
  return data
}

export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: 'Document', plural: 'Documents' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'effectiveDate', 'visibility', 'site', '_status'],
    group: 'Documents',
    components: {
      edit: {
        // The workflow panel stands where Payload's Publish button was (R-046).
        PublishButton: '/modules/workflow/admin/WorkflowPanel#WorkflowPanel',
      },
    },
  },
  versions: { drafts: true, maxPerDoc: 50 },
  defaultSort: 'title',
  indexes: [{ fields: ['site', 'slug'], unique: true }],
  access: {
    read: readPublishedOrCovered,
    readVersions: readVersionsCovered,
    create: ({ req }) => can(userOf(req), 'cms.content.create'),
    update: ({ req }) => bySite(userOf(req), 'cms.content.edit'),
    // Archived through the workflow, never deleted, so the address and history survive.
    delete: () => false,
  },
  endpoints: workflowEndpoints('documents'),
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 120 },
    {
      name: 'slug',
      type: 'text',
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'The document\'s address after /en/documents/, such as "admission-form". It never changes once published.',
      },
      validate: (value: unknown) =>
        typeof value === 'string' && SLUG.test(value)
          ? true
          : 'Use lower-case words joined by hyphens.',
    },
    {
      name: 'site',
      type: 'relationship',
      relationTo: 'sites',
      required: true,
      admin: { position: 'sidebar' },
    },
    workflowStateField,
    {
      name: 'category',
      type: 'select',
      required: true,
      defaultValue: 'other',
      options: DOCUMENT_CATEGORIES.map((c) => ({ ...c })),
      admin: { position: 'sidebar' },
    },
    {
      name: 'visibility',
      type: 'select',
      required: true,
      defaultValue: 'listed',
      options: [
        { label: 'Listed: in document lists and at its address', value: 'listed' },
        { label: 'Unlisted: only at its address', value: 'unlisted' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'effectiveDate',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' },
        description: 'The date the current version applies from.',
      },
    },
    { name: 'summary', type: 'textarea', maxLength: 300 },
    {
      name: 'current',
      label: 'Current file',
      type: 'relationship',
      relationTo: 'document-files',
      filterOptions: ({ id }) => ({ document: { equals: id ?? -1 } }),
      admin: {
        description:
          'The version the public address serves once published. Upload a new version under Document versions first.',
      },
    },
    {
      name: 'history',
      label: 'Every version',
      type: 'join',
      collection: 'document-files',
      on: 'document',
      defaultSort: '-createdAt',
      admin: { description: 'Every file ever uploaded for this document, newest first.' },
    },
  ],
  hooks: {
    beforeChange: [
      workflowGuard('documents', 'Another document on this site uses that address.'),
      currentFile,
    ],
  },
}
