// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T10:00Z | Version: 1
// Legal entities (D-037, A-068): who receives money. Iman Academy and Iman Academy Trust, each the
// entity of one site, created at start-up (src/modules/payments/entities.ts). Funds, payments,
// payment events and receipts carry their entity, so the two are never commingled
// (platform-guardrails.md). Names, registration details and receipt wording are "[TO CONFIRM]"
// until the owner answers U-032, U-034 and U-048. Never deleted: money records point at them.
import type { CollectionConfig } from 'payload'

import { never, requires, signedIn } from '../modules/access/payload-access'
import { changedFields, recordAudit } from '../modules/audit/audit'

export const LEGAL_ENTITIES = 'legal-entities'

export const LegalEntities: CollectionConfig = {
  slug: LEGAL_ENTITIES,
  labels: { singular: 'Legal entity', plural: 'Legal entities' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'key', 'site', 'receiptPrefix'],
    group: 'Money',
    description:
      'Who receives money. Every fund, payment and receipt belongs to exactly one (A-068). The legal details are to be confirmed by the owner.',
  },
  access: {
    read: signedIn,
    create: never,
    // A change of name or wording reaches receipts: a configuration manager's, audited.
    update: requires('config.manage'),
    delete: never,
  },
  fields: [
    {
      name: 'key',
      type: 'text',
      required: true,
      unique: true,
      admin: { readOnly: true, description: 'Fixed identifier used by the code.' },
    },
    { name: 'name', type: 'text', required: true, maxLength: 120 },
    {
      name: 'site',
      type: 'relationship',
      relationTo: 'sites',
      required: true,
      unique: true,
      admin: { readOnly: true, description: 'The site whose funds this entity receives (A-068).' },
    },
    {
      name: 'receiptPrefix',
      type: 'text',
      required: true,
      maxLength: 8,
      admin: {
        readOnly: true,
        description: 'Starts each receipt number of this entity; each entity numbers its own.',
      },
    },
    {
      name: 'issuerDetails',
      type: 'textarea',
      maxLength: 600,
      admin: {
        description:
          'Printed on receipts: legal name, registration and address. "[TO CONFIRM]" until U-034 and U-048.',
      },
    },
  ],
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        const change = changedFields(operation === 'create' ? null : previousDoc, doc, [
          'name',
          'issuerDetails',
        ])
        if (change)
          await recordAudit(req, {
            action: `legal-entity.${operation}`,
            subjectType: LEGAL_ENTITIES,
            subjectId: doc.id,
            ...change,
          })
        return doc
      },
    ],
  },
}
