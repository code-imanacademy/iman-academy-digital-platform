// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T15:00Z | Version: 2 (2026-09-24T17:15Z: at least one review, review note 5)
// Workflow definitions (F-024, D-019): states, transitions, the permission each transition needs,
// how many reviews publication requires, and whether reviewer and publisher are separated. They
// are data, changed by a person holding config.manage without a deployment (R-084, AC-034), and
// every change is audited (R-048). The default editorial workflow is created when missing (A-004).
import { APIError, type CollectionConfig } from 'payload'

import { requires, signedIn } from '../modules/access/payload-access'
import { PERMISSION_CODES } from '../modules/access/permissions'
import { changedFields, recordAudit } from '../modules/audit/audit'

const PHASES = [
  { label: 'Draft (not public)', value: 'draft' },
  { label: 'In review (not public)', value: 'review' },
  { label: 'Approved (not public)', value: 'approved' },
  { label: 'Published (public)', value: 'published' },
  { label: 'Archived (not public)', value: 'archived' },
]

export const Workflows: CollectionConfig = {
  slug: 'workflows',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'key', 'requiredApprovals', 'separateReviewerAndPublisher'],
    description: 'How content moves from draft to published. Changes apply to the next step taken.',
  },
  access: {
    read: signedIn,
    create: requires('config.manage'),
    update: requires('config.manage'),
    delete: () => false,
  },
  fields: [
    { name: 'key', type: 'text', required: true, unique: true, admin: { readOnly: true } },
    { name: 'name', type: 'text', required: true },
    {
      name: 'requiredApprovals',
      type: 'number',
      required: true,
      // At least one: zero would switch review off (A-004, R-046).
      min: 1,
      max: 5,
      defaultValue: 1,
      admin: { description: 'How many different reviewers must approve before publication.' },
    },
    {
      name: 'separateReviewerAndPublisher',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'When on, someone who approved an item cannot also publish it.' },
    },
    {
      name: 'states',
      type: 'array',
      required: true,
      minRows: 2,
      fields: [
        { name: 'key', type: 'text', required: true },
        { name: 'label', type: 'text', required: true },
        { name: 'phase', type: 'select', required: true, options: PHASES },
      ],
    },
    {
      name: 'transitions',
      type: 'array',
      required: true,
      fields: [
        { name: 'key', type: 'text', required: true },
        { name: 'label', type: 'text', required: true },
        {
          name: 'from',
          type: 'text',
          hasMany: true,
          required: true,
          admin: { description: 'State keys this step starts from.' },
        },
        {
          name: 'to',
          type: 'text',
          required: true,
          admin: { description: 'The state key it leads to.' },
        },
        {
          name: 'permission',
          type: 'select',
          required: true,
          options: PERMISSION_CODES.map((code) => ({ label: code, value: code })),
        },
        {
          name: 'approval',
          type: 'checkbox',
          defaultValue: false,
          admin: { description: 'Counts as a review towards the required approvals.' },
        },
        { name: 'requiresComment', type: 'checkbox', defaultValue: false },
      ],
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (!data) return data
        const states = new Set(((data.states as Array<{ key?: string }>) ?? []).map((s) => s.key))
        for (const t of (data.transitions as Array<{
          key?: string
          from?: string[]
          to?: string
        }>) ?? []) {
          for (const s of [...(t.from ?? []), t.to]) {
            if (s && !states.has(s)) {
              throw new APIError(
                `Step "${t.key}" names a state "${s}" that the workflow does not have.`,
                400,
                null,
                true,
              )
            }
          }
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        const change = changedFields(operation === 'create' ? null : previousDoc, doc, [
          'name',
          'requiredApprovals',
          'separateReviewerAndPublisher',
          'states',
          'transitions',
        ])
        if (change) {
          await recordAudit(req, {
            action: `workflow.${operation}`,
            subjectType: 'workflows',
            subjectId: doc.id,
            ...change,
          })
        }
        return doc
      },
    ],
  },
}
