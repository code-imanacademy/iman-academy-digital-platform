// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T12:15Z | Version: 3 (2026-09-24T13:45Z: one refusal entry per person per minute, review W4)
// The audit log (F-027 core, D-021, R-087). Read by roles holding audit.read (AC-029: never by a
// content role). Nobody creates, edits or deletes an entry through the interface or the API, a
// system administrator included; an attempt to edit or delete is refused and itself logged
// (AC-037). Entries are written only by src/modules/audit/audit.ts.
import type { Access, CollectionConfig } from 'payload'

import { requires } from '../modules/access/payload-access'
import { AUDIT_COLLECTION, recordAudit } from '../modules/audit/audit'

const refuseAndLog =
  (operation: 'update' | 'delete'): Access =>
  async ({ req, id }) => {
    // Payload also asks this on ordinary page loads (GET), to decide which buttons to show. Only a
    // real attempt is logged, and in its own transaction, because the refused one is rolled back.
    if (req.user && req.method !== 'GET') {
      // One entry per person, action and minute, so repeated attempts cannot flood the log.
      const recent = await req.payload.count({
        collection: AUDIT_COLLECTION,
        where: {
          and: [
            { actor: { equals: req.user.id } },
            { action: { equals: `audit.${operation}-refused` } },
            { occurredAt: { greater_than: new Date(Date.now() - 60_000).toISOString() } },
          ],
        },
        overrideAccess: true,
      })
      if (recent.totalDocs > 0) return false
      await recordAudit(
        req,
        {
          action: `audit.${operation}-refused`,
          subjectType: AUDIT_COLLECTION,
          subjectId: id ?? null,
        },
        { independent: true },
      )
    }
    return false
  }

export const AuditEvents: CollectionConfig = {
  slug: AUDIT_COLLECTION,
  admin: {
    useAsTitle: 'action',
    defaultColumns: ['occurredAt', 'actorLabel', 'action', 'subjectType', 'subjectId'],
    description: 'Append-only. Entries cannot be edited or deleted by anyone.',
  },
  access: {
    read: requires('audit.read'),
    create: () => false,
    update: refuseAndLog('update'),
    delete: refuseAndLog('delete'),
  },
  timestamps: false,
  defaultSort: '-occurredAt',
  fields: [
    { name: 'occurredAt', type: 'date', required: true, index: true, admin: { readOnly: true } },
    { name: 'actor', type: 'relationship', relationTo: 'users', admin: { readOnly: true } },
    {
      name: 'actorLabel',
      type: 'text',
      required: true,
      admin: {
        readOnly: true,
        description: 'staff:<account id> or system. No personal data is stored here (D-049).',
      },
    },
    { name: 'action', type: 'text', required: true, index: true, admin: { readOnly: true } },
    { name: 'subjectType', type: 'text', required: true, index: true, admin: { readOnly: true } },
    { name: 'subjectId', type: 'text', index: true, admin: { readOnly: true } },
    { name: 'site', type: 'relationship', relationTo: 'sites', admin: { readOnly: true } },
    { name: 'before', type: 'json', admin: { readOnly: true } },
    { name: 'after', type: 'json', admin: { readOnly: true } },
  ],
}
