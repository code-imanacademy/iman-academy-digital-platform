// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T15:00Z | Version: 2 (2026-09-24T17:15Z: read limited to the sites a person covers, review finding 2)
// The history of every workflow step (F-024, D-019): who moved which item from which state to
// which, with any comment (AC-033). Append-only (D-049): written only by
// src/modules/workflow/service.ts, and the database refuses UPDATE and DELETE.
import type { Access, CollectionConfig, Where } from 'payload'

import { userOf } from '../modules/access/payload-access'
import { sitesFor } from '../modules/access/policy'

const CONTENT = [
  'cms.content.create',
  'cms.content.edit',
  'cms.content.review',
  'cms.content.publish',
]

/** The history of the sites a person's content roles cover, and no other (R-042, D-023). */
const read: Access = ({ req }) => {
  const user = userOf(req)
  const sites = new Set<number | string>()
  for (const permission of CONTENT) {
    const reach = sitesFor(user, permission)
    if (reach === 'all') return true
    reach.forEach((s) => sites.add(s))
  }
  return sites.size ? ({ site: { in: [...sites] } } as Where) : false
}

export const WorkflowEvents: CollectionConfig = {
  slug: 'workflow-events',
  admin: {
    useAsTitle: 'transition',
    defaultColumns: ['occurredAt', 'collectionSlug', 'documentId', 'transition', 'to'],
    description: 'Append-only history of workflow steps.',
  },
  access: {
    read,
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  timestamps: false,
  defaultSort: '-occurredAt',
  fields: [
    { name: 'occurredAt', type: 'date', required: true, index: true, admin: { readOnly: true } },
    {
      name: 'collectionSlug',
      type: 'text',
      required: true,
      index: true,
      admin: { readOnly: true },
    },
    { name: 'documentId', type: 'text', required: true, index: true, admin: { readOnly: true } },
    { name: 'site', type: 'relationship', relationTo: 'sites', admin: { readOnly: true } },
    { name: 'workflow', type: 'text', required: true, admin: { readOnly: true } },
    { name: 'transition', type: 'text', required: true, admin: { readOnly: true } },
    { name: 'from', type: 'text', required: true, admin: { readOnly: true } },
    { name: 'to', type: 'text', required: true, admin: { readOnly: true } },
    { name: 'actor', type: 'relationship', relationTo: 'users', admin: { readOnly: true } },
    { name: 'comment', type: 'textarea', admin: { readOnly: true } },
  ],
}
