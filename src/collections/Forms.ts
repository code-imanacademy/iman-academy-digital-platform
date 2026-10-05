// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-05T09:30Z | Version: 1
// Forms (F-028, R-088, D-092): the public forms of a site, as data that holders of
// cms.forms.manage for the site configure without a deployment: the fields, the role whose work
// queue receives a submission, the mailbox notified, the confirmation and the privacy notice. The
// notice's version rises whenever its text changes, so each submission names the text the visitor
// was shown. A form is placed on a page with the Form block. Every change is audited. A form is
// never deleted, so its submissions keep their form; it is closed instead.
import { APIError, type Access, type CollectionConfig, type Where } from 'payload'

import { fieldRequires, userOf } from '../modules/access/payload-access'
import { can, sitesFor } from '../modules/access/policy'
import { changedFields, recordAudit } from '../modules/audit/audit'
import { FIELD_NAME, FIELD_TYPES, HONEYPOT_FIELD, MAX_FIELD_LENGTH } from '../modules/cms/forms'

const PERMISSION = 'cms.forms.manage'
const AUDITED = [
  'title',
  'key',
  'status',
  'intro',
  'formFields',
  'handlerRole',
  'mailbox',
  'confirmation',
  'privacyNotice',
  'noticeVersion',
] as const

type Id = number | string

const idOf = (v: unknown): Id | null =>
  v == null ? null : typeof v === 'object' ? ((v as { id?: Id }).id ?? null) : (v as Id)

const refuse = (message: string, status = 400) => new APIError(message, status, null, true)

/** The public reads open forms (a page shows them); form managers read their sites' forms. */
const readForms: Access = ({ req }) => {
  const open: Where = { status: { equals: 'open' } }
  const sites = sitesFor(userOf(req), PERMISSION)
  if (sites === 'all') return true
  return sites.length ? { or: [open, { site: { in: sites } }] } : open
}

const bySite: Access = ({ req }) => {
  const sites = sitesFor(userOf(req), PERMISSION)
  if (sites === 'all') return true
  return sites.length ? ({ site: { in: sites } } as Where) : false
}

/** Where a submission goes is for form managers only; the public never reads it. */
const managersOnly = fieldRequires(PERMISSION)

export const Forms: CollectionConfig = {
  slug: 'forms',
  labels: { singular: 'Form', plural: 'Forms' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'key', 'status', 'site', 'updatedAt'],
    group: 'Site',
    description:
      'The forms visitors fill in, such as the contact and enquiry form. Place one on a page with the Form block. Forms are never deleted: close one to stop it taking submissions.',
  },
  indexes: [{ fields: ['site', 'key'], unique: true }],
  access: {
    read: readForms,
    // Creation cannot be limited by a query; the beforeChange hook checks the record's site.
    create: ({ req }) => can(userOf(req), PERMISSION),
    update: bySite,
    delete: () => false,
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 80 },
    {
      name: 'key',
      type: 'text',
      required: true,
      maxLength: 40,
      admin: {
        description:
          'A short name for the form, unique on its site, such as "enquiry". Lower case letters, digits and hyphens.',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'open',
      options: [
        { label: 'Open: takes submissions', value: 'open' },
        { label: 'Closed: shown nowhere, takes none', value: 'closed' },
      ],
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
      name: 'intro',
      type: 'textarea',
      maxLength: 500,
      admin: { description: 'Shown above the fields. Optional.' },
    },
    {
      name: 'formFields',
      type: 'array',
      label: 'Fields',
      required: true,
      minRows: 1,
      maxRows: 20,
      labels: { singular: 'Field', plural: 'Fields' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true, maxLength: 60 },
            {
              name: 'name',
              type: 'text',
              required: true,
              maxLength: 40,
              admin: {
                description: 'Stored with each answer, such as "email". Lower case, unique.',
              },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'type',
              type: 'select',
              required: true,
              defaultValue: 'text',
              options: [
                { label: 'Short text', value: 'text' },
                { label: 'Email address', value: 'email' },
                { label: 'Telephone number', value: 'tel' },
                { label: 'Long text', value: 'textarea' },
              ],
            },
            { name: 'required', type: 'checkbox', defaultValue: false },
            {
              name: 'maxLength',
              type: 'number',
              label: 'Longest answer',
              min: 1,
              max: MAX_FIELD_LENGTH,
              admin: { description: 'In characters. Empty uses the type’s own limit.' },
            },
          ],
        },
      ],
    },
    {
      name: 'confirmation',
      type: 'textarea',
      required: true,
      maxLength: 500,
      defaultValue: 'Thank you. We have received your message and will reply soon.',
      admin: { description: 'Shown to the visitor in place of the form once it is sent.' },
    },
    {
      name: 'privacyNotice',
      type: 'textarea',
      required: true,
      maxLength: 2000,
      admin: {
        description:
          'Shown with the form: what is collected, why, and who reads it. Changing it raises the notice version that each new submission records.',
      },
    },
    {
      name: 'noticeVersion',
      type: 'number',
      defaultValue: 1,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Raised when the notice changes.',
      },
    },
    {
      name: 'handlerRole',
      type: 'relationship',
      relationTo: 'roles',
      required: true,
      label: 'Handled by role',
      access: { read: managersOnly },
      admin: {
        position: 'sidebar',
        description:
          'Submissions appear in the work queue of people with this role who may handle enquiries for the site.',
      },
    },
    {
      name: 'mailbox',
      type: 'email',
      required: true,
      label: 'Mailbox notified',
      access: { read: managersOnly },
      admin: {
        position: 'sidebar',
        description:
          'A role address such as admissions@iman.academy, never a personal inbox. It is told that an enquiry arrived, not what it says.',
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, req }) => {
        const siteId = idOf(originalDoc?.site ?? data.site)
        if (siteId == null) throw refuse('Choose the site.')
        if (originalDoc && data.site != null && String(idOf(data.site)) !== String(siteId))
          throw refuse('A form cannot move to another site.')
        if (req.user && !can(userOf(req), PERMISSION, { site: siteId }))
          throw refuse('Your roles do not cover this site.', 403)

        const key = String(data.key ?? originalDoc?.key ?? '')
          .trim()
          .toLowerCase()
        if (!FIELD_NAME.test(key))
          throw refuse(
            'The key uses lower case letters, digits and hyphens, starting with a letter.',
          )
        data.key = key
        const clash = await req.payload.find({
          collection: 'forms',
          where: {
            and: [
              { site: { equals: siteId } },
              { key: { equals: key } },
              ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : []),
            ],
          },
          limit: 1,
          depth: 0,
          overrideAccess: true,
          req,
        })
        if (clash.docs.length) throw refuse(`This site already has a form with the key "${key}".`)

        const fields = (data.formFields ?? originalDoc?.formFields ?? []) as Array<{
          name?: string
          type?: string
        }>
        const seen = new Set<string>()
        for (const f of fields) {
          const name = String(f.name ?? '')
            .trim()
            .toLowerCase()
          if (!FIELD_NAME.test(name))
            throw refuse(
              `The field name "${f.name ?? ''}" must use lower case letters, digits and hyphens, starting with a letter.`,
            )
          if (name === HONEYPOT_FIELD) throw refuse(`"${name}" is reserved. Choose another name.`)
          if (seen.has(name)) throw refuse(`Two fields are named "${name}". Names must differ.`)
          if (!(FIELD_TYPES as readonly string[]).includes(String(f.type)))
            throw refuse('Choose a type for every field.')
          seen.add(name)
          f.name = name
        }

        // The notice's version names the exact text a submission was shown (D-092).
        const before = (originalDoc?.noticeVersion as number | undefined) ?? 0
        if (!originalDoc) data.noticeVersion = 1
        else if ((data.privacyNotice ?? originalDoc.privacyNotice) !== originalDoc.privacyNotice)
          data.noticeVersion = before + 1
        else data.noticeVersion = before
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        const change = changedFields(operation === 'create' ? null : previousDoc, doc, AUDITED)
        if (change) {
          await recordAudit(req, {
            action: `form.${operation}`,
            subjectType: 'forms',
            subjectId: doc.id,
            site: idOf(doc.site),
            ...change,
          })
        }
        return doc
      },
    ],
  },
}
