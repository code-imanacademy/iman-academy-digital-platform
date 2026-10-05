// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-05T09:45Z | Version: 1
// Form submissions (F-028, R-088, R-054, D-092; screen SCR-054, the enquiry inbox). One row per
// accepted submission, written only by the submission service (src/modules/cms/form-submit.ts),
// never through the API. The enquiry compartment: only holders of enquiries.handle for the
// submission's site read them, and the only change anyone makes is marking one handled, which is
// audited without personal values. Nothing is deleted until the retention period is decided (U-013).
import { APIError, type Access, type CollectionConfig, type Where } from 'payload'

import { never, userOf } from '../modules/access/payload-access'
import { can, sitesFor } from '../modules/access/policy'
import { recordAudit } from '../modules/audit/audit'

export const ENQUIRY_PERMISSION = 'enquiries.handle'

type Id = number | string

const idOf = (v: unknown): Id | null =>
  v == null ? null : typeof v === 'object' ? ((v as { id?: Id }).id ?? null) : (v as Id)

const refuse = (message: string, status = 400) => new APIError(message, status, null, true)

const bySite: Access = ({ req }) => {
  const sites = sitesFor(userOf(req), ENQUIRY_PERMISSION)
  if (sites === 'all') return true
  return sites.length ? ({ site: { in: sites } } as Where) : false
}

const fixed = { readOnly: true } as const

export const FormSubmissions: CollectionConfig = {
  slug: 'form-submissions',
  labels: { singular: 'Enquiry', plural: 'Enquiries' },
  admin: {
    useAsTitle: 'formTitle',
    defaultColumns: ['formTitle', 'status', 'createdAt', 'site'],
    group: 'Enquiries',
    description:
      'What visitors sent through the site’s forms, newest first. Open one to read it, reply from your own mailbox, then mark it handled.',
  },
  defaultSort: '-createdAt',
  timestamps: true,
  indexes: [{ fields: ['sourceHash', 'createdAt'] }],
  access: {
    read: bySite,
    create: never,
    update: bySite,
    delete: never,
  },
  fields: [
    {
      name: 'formTitle',
      type: 'text',
      label: 'Form',
      required: true,
      admin: fixed,
    },
    {
      name: 'answers',
      type: 'array',
      admin: { ...fixed, initCollapsed: false },
      labels: { singular: 'Answer', plural: 'Answers' },
      fields: [
        { name: 'label', type: 'text', required: true, admin: fixed },
        { name: 'name', type: 'text', required: true, admin: { ...fixed, hidden: true } },
        { name: 'value', type: 'textarea', admin: fixed },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Handled', value: 'handled' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'handledBy',
      type: 'relationship',
      relationTo: 'users',
      admin: { ...fixed, position: 'sidebar' },
    },
    { name: 'handledAt', type: 'date', admin: { ...fixed, position: 'sidebar' } },
    {
      name: 'form',
      type: 'relationship',
      relationTo: 'forms',
      required: true,
      admin: { ...fixed, position: 'sidebar' },
    },
    {
      name: 'site',
      type: 'relationship',
      relationTo: 'sites',
      required: true,
      admin: { ...fixed, position: 'sidebar' },
    },
    {
      name: 'noticeVersion',
      type: 'number',
      required: true,
      label: 'Privacy notice version shown',
      admin: { ...fixed, position: 'sidebar' },
    },
    {
      // A keyed hash of the visitor's address, for the rate limit only (AC-039); never shown.
      name: 'sourceHash',
      type: 'text',
      required: true,
      access: { read: () => false, update: () => false },
      admin: { hidden: true },
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc, operation, req }) => {
        if (operation === 'create') return data
        // A person changes one thing: the handling state. Everything else is as it arrived.
        if (req.user) {
          const site = idOf(originalDoc.site)
          if (!can(userOf(req), ENQUIRY_PERMISSION, { site }))
            throw refuse('Your roles do not cover this site.', 403)
        }
        const status = data.status ?? originalDoc.status
        if (status !== 'new' && status !== 'handled') throw refuse('Choose New or Handled.')
        for (const field of ['formTitle', 'answers', 'form', 'site', 'noticeVersion'] as const)
          data[field] = originalDoc[field]
        data.status = status
        if (status === originalDoc.status) {
          data.handledBy = originalDoc.handledBy ?? null
          data.handledAt = originalDoc.handledAt ?? null
        } else {
          data.handledBy = status === 'handled' && req.user ? req.user.id : null
          data.handledAt = status === 'handled' ? new Date().toISOString() : null
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        if (operation === 'update' && previousDoc?.status !== doc.status) {
          await recordAudit(req, {
            action: 'enquiry.status',
            subjectType: 'form-submissions',
            subjectId: doc.id,
            site: idOf(doc.site),
            before: { status: previousDoc?.status ?? null },
            after: { status: doc.status },
          })
        }
        return doc
      },
    ],
  },
}
