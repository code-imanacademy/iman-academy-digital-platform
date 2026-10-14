// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T12:15Z | Version: 1
// Sites (D-023): iman.academy and trust.iman.academy, modelled from the first migration so content,
// navigation and role assignments can carry a site. Whether the Trust site is published in
// Milestone 1 or 2 is the owner's decision (U-052); the model does not wait for it.
import type { CollectionConfig } from 'payload'

import { requires, signedIn } from '../modules/access/payload-access'
import { changedFields, recordAudit } from '../modules/audit/audit'

export const Sites: CollectionConfig = {
  slug: 'sites',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'key', 'domain'] },
  access: {
    read: signedIn,
    create: requires('access.sites.manage'),
    update: requires('access.sites.manage'),
    // A site is never deleted: content, roles and later money records point at it.
    delete: () => false,
  },
  fields: [
    {
      name: 'key',
      type: 'text',
      required: true,
      unique: true,
      admin: { readOnly: true, description: 'Fixed identifier used by the code, such as "main".' },
    },
    { name: 'name', type: 'text', required: true },
    {
      name: 'domain',
      type: 'text',
      admin: { description: 'The public host name, such as iman.academy. Set per environment.' },
    },
  ],
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        const change = changedFields(operation === 'create' ? null : previousDoc, doc, [
          'key',
          'name',
          'domain',
        ])
        if (change) {
          await recordAudit(req, {
            action: `site.${operation}`,
            subjectType: 'sites',
            subjectId: doc.id,
            ...change,
          })
        }
        return doc
      },
    ],
  },
}
