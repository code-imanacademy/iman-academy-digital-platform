// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T12:15Z | Version: 1
// Roles (F-022, R-082, D-018): reusable permission bundles that administrators edit without a code
// change. The permissions are chosen from the vocabulary in src/modules/access/permissions.ts. A
// locked role (the system administrator) keeps its permissions and cannot be deleted, so account
// and role management can never be edited away. Every change is audited.
import { APIError, type CollectionConfig } from 'payload'

import { requires } from '../modules/access/payload-access'
import { PERMISSIONS, PERMISSION_CODES } from '../modules/access/permissions'
import { changedFields, recordAudit } from '../modules/audit/audit'

export const Roles: CollectionConfig = {
  slug: 'roles',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'key', 'locked'] },
  access: {
    read: requires('access.roles.manage'),
    create: requires('access.roles.manage'),
    update: requires('access.roles.manage'),
    delete: requires('access.roles.manage'),
  },
  fields: [
    {
      name: 'key',
      type: 'text',
      required: true,
      unique: true,
      admin: { description: 'Short fixed identifier, such as "publisher".' },
    },
    { name: 'name', type: 'text', required: true },
    { name: 'description', type: 'textarea' },
    {
      name: 'permissions',
      type: 'select',
      hasMany: true,
      options: PERMISSION_CODES.map((code) => ({
        value: code,
        label: `${PERMISSIONS[code].label}${PERMISSIONS[code].privileged ? ' (privileged: second factor required)' : ''}`,
      })),
    },
    {
      name: 'locked',
      type: 'checkbox',
      defaultValue: false,
      access: { create: () => false, update: () => false },
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'A locked role keeps its key and permissions and cannot be deleted.',
      },
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc, operation }) => {
        if (operation === 'update' && originalDoc?.locked) {
          const same = (a: unknown, b: unknown) =>
            JSON.stringify([...((a as string[]) ?? [])].sort()) ===
            JSON.stringify([...((b as string[]) ?? [])].sort())
          if (
            (data.key !== undefined && data.key !== originalDoc.key) ||
            (data.permissions !== undefined && !same(data.permissions, originalDoc.permissions))
          ) {
            throw new APIError(
              'This role is locked: its key and permissions cannot change.',
              400,
              null,
              true,
            )
          }
        }
        return data
      },
    ],
    beforeDelete: [
      async ({ id, req }) => {
        const role = await req.payload.findByID({ collection: 'roles', id, depth: 0, req })
        if (role.locked) {
          throw new APIError('This role is locked and cannot be deleted.', 400, null, true)
        }
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        const change = changedFields(operation === 'create' ? null : previousDoc, doc, [
          'key',
          'name',
          'permissions',
        ])
        if (change) {
          await recordAudit(req, {
            action: `role.${operation}`,
            subjectType: 'roles',
            subjectId: doc.id,
            ...change,
          })
        }
        return doc
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await recordAudit(req, {
          action: 'role.delete',
          subjectType: 'roles',
          subjectId: doc.id,
          before: { key: doc.key, name: doc.name, permissions: doc.permissions },
        })
      },
    ],
  },
}
