// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T18:30Z | Version: 1
// Messages waiting for, or past, delivery (F-026, MG-008, D-025). Append-only (D-049): written
// only by src/modules/notify/outbox.ts, and the database refuses UPDATE and DELETE. A message's
// state is its latest attempt (outbox-attempts). Personal data (the recipient, the text): only
// those who may read the audit log see it (R-042). Retention is the owner's (U-013).
import type { CollectionConfig } from 'payload'

import { never, requires } from '../modules/access/payload-access'

export const OutboxMessages: CollectionConfig = {
  slug: 'outbox-messages',
  admin: {
    useAsTitle: 'subject',
    defaultColumns: ['createdAt', 'recipient', 'template', 'subject'],
    description: 'Outgoing email, newest first. Its delivery is under Outbox attempts.',
  },
  access: { read: requires('audit.read'), create: never, update: never, delete: never },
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
