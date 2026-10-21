// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T18:30Z | Version: 2 (2026-10-20: donor receipts only for the donor-data compartment, second review of fundraising)
// Messages waiting for, or past, delivery (F-026, MG-008, D-025). Append-only (D-049): written
// only by src/modules/notify/outbox.ts, and the database refuses UPDATE and DELETE. A message's
// state is its latest attempt (outbox-attempts). Personal data (the recipient, the text): only
// those who may read the audit log see it (R-042). A donor's receipt (fundraising.*) names the
// donor and the gift, so it is seen only by those who also hold fundraising.donations.read (the
// donor compartment, D-098); a buyer's order confirmation (shop.*) only with shop.orders.read.
// Retention is the owner's (U-013).
import type { Access, CollectionConfig, Where } from 'payload'

import { never, userOf } from '../modules/access/payload-access'
import { can } from '../modules/access/policy'
import { TEMPLATES } from '../modules/notify/templates'

/** Templates whose text names a donor or a buyer, and the compartment that may read them. */
const COMPARTMENTS = [
  { prefix: 'fundraising.', permission: 'fundraising.donations.read' },
  { prefix: 'shop.', permission: 'shop.orders.read' },
] as const

const read: Access = ({ req }) => {
  const user = userOf(req)
  if (!can(user, 'audit.read')) return false
  const hidden = COMPARTMENTS.filter((c) => !can(user, c.permission)).flatMap((c) =>
    Object.keys(TEMPLATES).filter((k) => k.startsWith(c.prefix)),
  )
  return hidden.length ? ({ template: { not_in: hidden } } as Where) : true
}

export const OutboxMessages: CollectionConfig = {
  slug: 'outbox-messages',
  admin: {
    useAsTitle: 'subject',
    defaultColumns: ['createdAt', 'recipient', 'template', 'subject'],
    description: 'Outgoing email, newest first. Its delivery is under Outbox attempts.',
  },
  access: { read, create: never, update: never, delete: never },
  timestamps: true,
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'idempotencyKey',
      type: 'text',
      required: true,
      unique: true,
      admin: { readOnly: true },
    },
    {
      name: 'channel',
      type: 'select',
      required: true,
      options: ['email'],
      admin: { readOnly: true },
    },
    { name: 'recipient', type: 'email', required: true, admin: { readOnly: true } },
    { name: 'template', type: 'text', required: true, index: true, admin: { readOnly: true } },
    { name: 'templateVersion', type: 'number', required: true, admin: { readOnly: true } },
    { name: 'subject', type: 'text', required: true, admin: { readOnly: true } },
    { name: 'body', type: 'textarea', required: true, admin: { readOnly: true } },
  ],
}
