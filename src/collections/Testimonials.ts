// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-15T09:10Z | Version: 1
// Testimonials (F-015, R-075, AC-019; D-094, A-059): one record per quote, with the quote, who gave
// it, the state of their consent and an optional image. Each belongs to a site (D-023) and moves
// through the editorial workflow like a page (F-024): only the workflow service publishes (R-046),
// and a testimonial is not published unless its consent is recorded. The public reads one only
// while it is published and its consent is recorded. When consent is withdrawn, a publisher
// unpublishes it from the workflow panel, and the consent state keeps it from being published
// again. The image is of the media library of the same site.
import {
  APIError,
  type CollectionAfterChangeHook,
  type CollectionBeforeChangeHook,
  type CollectionConfig,
} from 'payload'

import { userOf } from '../modules/access/payload-access'
import { can } from '../modules/access/policy'
import { changedFields, recordAudit } from '../modules/audit/audit'
import { mediaOfOwnSite } from '../modules/cms/media'
import { CONSENT_STATES, CONTRIBUTOR_TYPES, consentProblem } from '../modules/cms/testimonials'
import {
  bySite,
  readVersionsCovered,
  readWhereOrCovered,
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

/** A testimonial is published only with its consent recorded (AC-019). */
const consentBeforePublishing: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  if (data._status !== 'published') return data
  const state = data.consentState !== undefined ? data.consentState : originalDoc?.consentState
  const problem = consentProblem(state)
  if (problem) throw new APIError(problem, 400, null, true)
  return data
}

/**
 * Every change to a testimonial's consent is audited (platform-guardrails.md; review of 5653ccc).
 * The note may name a person, so the audit says only that it changed.
 */
const auditConsent: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req }) => {
  const change = changedFields(
    operation === 'create' ? null : previousDoc,
    doc,
    ['consentState', 'consentNote'],
    ['consentNote'],
  )
  if (change)
    await recordAudit(req, {
      action: 'testimonials.consent',
      subjectType: 'testimonials',
      subjectId: doc.id,
      site: idOf(doc.site) as number | null,
      ...change,
    })
  return doc
}

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  labels: { singular: 'Testimonial', plural: 'Testimonials' },
  admin: {
    useAsTitle: 'contributorName',
    defaultColumns: ['contributorName', 'contributorType', 'consentState', 'site', '_status'],
    group: 'News and stories',
    components: {
      edit: {
        // The workflow panel stands where Payload's Publish button was (R-046).
        PublishButton: '/modules/workflow/admin/WorkflowPanel#WorkflowPanel',
      },
    },
  },
  versions: { drafts: true, maxPerDoc: 50 },
  defaultSort: 'order',
  indexes: [{ fields: ['site', 'slug'], unique: true }],
  access: {
    // The public: published with consent recorded (AC-019). Staff: the sites their roles cover.
    read: readWhereOrCovered({
      and: [{ _status: { equals: 'published' } }, { consentState: { equals: 'recorded' } }],
    }),
    readVersions: readVersionsCovered,
    create: ({ req }) => can(userOf(req), 'cms.content.create'),
    update: ({ req }) => bySite(userOf(req), 'cms.content.edit'),
    // A testimonial is unpublished or archived, never deleted, so its consent history survives.
    delete: () => false,
  },
  endpoints: workflowEndpoints('testimonials'),
  fields: [
    {
      name: 'quote',
      type: 'textarea',
      required: true,
      maxLength: 1200,
      admin: { description: 'The words as the contributor gave them.' },
    },
    {
      name: 'contributorName',
      label: 'Shown as',
      type: 'text',
      required: true,
      maxLength: 100,
      admin: {
        description:
          'How the contributor is named publicly, as they agreed, such as "Parent of a Year 4 student".',
      },
    },
    {
      name: 'contributorType',
      label: 'Given by',
      type: 'select',
      required: true,
      defaultValue: 'parent',
      options: CONTRIBUTOR_TYPES.map((t) => ({ ...t })),
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'A short name for the record, such as "parent-year-4-2025". Not shown publicly.',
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
      name: 'consentState',
      label: 'Consent',
      type: 'select',
      required: true,
      defaultValue: 'not-recorded',
      index: true,
      options: CONSENT_STATES.map((s) => ({ ...s })),
      admin: {
        position: 'sidebar',
        description:
          'Only a testimonial with consent recorded can be published. If consent is withdrawn, set it here and ask a publisher to unpublish it at once.',
      },
    },
    {
      name: 'consentNote',
      label: 'How consent was given',
      type: 'text',
      maxLength: 200,
      admin: {
        position: 'sidebar',
        description:
          'Such as "Given by the parent with the testimonial (D-094)" or the date of a signed form.',
      },
    },
    {
      name: 'order',
      type: 'number',
      min: 0,
      max: 999,
      admin: {
        position: 'sidebar',
        description: 'Lists show testimonials from the lowest number up.',
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      filterOptions: ({ data }) => (data?.site ? { site: { equals: idOf(data.site) } } : true),
      admin: {
        description: 'Optional. Shown only once the image is ready for the public (D-089).',
      },
    },
  ],
  hooks: {
    beforeChange: [
      workflowGuard('testimonials', 'Another testimonial on this site uses that short name.'),
      consentBeforePublishing,
      // An image of the testimonial's own site only (D-023).
      mediaOfOwnSite,
    ],
    afterChange: [auditConsent],
  },
}
