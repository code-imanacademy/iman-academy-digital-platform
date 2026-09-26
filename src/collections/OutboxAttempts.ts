// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T18:30Z | Version: 1
// Every delivery attempt of an outbox message (F-026, MG-008, R-052): sent, retry with its next
// time, blocked by the staging allowlist, or dead-lettered after the last retry or a permanent
// error. Filter by outcome "dead-lettered" for the messages that need a person. Append-only
// (D-049); the error is a class (smtp-550, auth, no-provider), never provider text or content.
import type { CollectionConfig } from 'payload'

import { never, requires } from '../modules/access/payload-access'

export const OutboxAttempts: CollectionConfig = {
  slug: 'outbox-attempts',
  admin: {
    useAsTitle: 'outcome',
    defaultColumns: ['occurredAt', 'message', 'attempt', 'outcome', 'errorClass', 'nextAttemptAt'],
    description: 'Delivery attempts. Dead-lettered ones were not delivered and need a person.',
  },
  access: { read: requires('audit.read'), create: never, update: never, delete: never },
  timestamps: false,
  defaultSort: '-occurredAt',
  fields: [
    {
      name: 'message',
      type: 'relationship',
      relationTo: 'outbox-messages',
      required: true,
      index: true,
      admin: { readOnly: true },
    },
    { name: 'attempt', type: 'number', required: true, admin: { readOnly: true } },
    {
      name: 'outcome',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'Sent', value: 'sent' },
        { label: 'Will retry', value: 'retry' },
        { label: 'Blocked (staging allowlist)', value: 'blocked' },
        { label: 'Dead-lettered: not delivered', value: 'dead-lettered' },
      ],
      admin: { readOnly: true },
    },
    { name: 'errorClass', type: 'text', admin: { readOnly: true } },
    { name: 'nextAttemptAt', type: 'date', index: true, admin: { readOnly: true } },
    { name: 'occurredAt', type: 'date', required: true, admin: { readOnly: true } },
  ],
}
