// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T06:50Z | Version: 4 (2026-09-24T11:20Z: last-administrator guard)
// Staff accounts (F-021). Sign-in belongs to Better Auth (D-017): Payload's own password login and
// forgot-password endpoints are switched off (D-034, AC-187), and the only way in is the
// better-auth strategy, which requires the second factor (src/modules/identity/payload-strategy.ts).
// An administrator creates each account (AC-025); the person then sets a password from an emailed
// link, or signs in with Google when their account is an Academy Workspace one (D-058).
//
// Access, interim until roles and can() arrive with F-022: only a system administrator creates,
// lists and changes accounts. Anyone else sees and edits only their own name. The flag below is a
// stopgap, replaced by the system administrator role; checks run on the server (R-042).
import { APIError, type Access, type CollectionConfig, type FieldAccess } from 'payload'

import {
  endAllSessions,
  provisionAuthUser,
  sendSetPasswordLink,
  setSignInMethod,
  updateAuthUserEmail,
} from '../modules/identity/accounts'
import { betterAuthStrategy } from '../modules/identity/payload-strategy'

const isSystemAdministrator = (user: unknown): boolean =>
  Boolean((user as { systemAdministrator?: boolean } | null)?.systemAdministrator)

const administratorOnly: Access = ({ req }) => isSystemAdministrator(req.user)
const administratorOrSelf: Access = ({ req }) => {
  if (!req.user) return false
  if (isSystemAdministrator(req.user)) return true
  return { id: { equals: req.user.id } }
}
const administratorField: FieldAccess = ({ req }) => isSystemAdministrator(req.user)

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'signInMethod', 'status', 'systemAdministrator'],
  },
  auth: {
    disableLocalStrategy: true,
    strategies: [betterAuthStrategy],
  },
  access: {
    create: administratorOnly,
    read: administratorOrSelf,
    update: administratorOrSelf,
    // Accounts are suspended, never deleted, so their history stays attributable (R-043).
    delete: () => false,
  },
  fields: [
    {
      name: 'email',
      type: 'email',
      required: true,
      unique: true,
      index: true,
      access: { update: administratorField },
    },
    { name: 'name', type: 'text', required: true },
    {
      name: 'signInMethod',
      type: 'select',
      required: true,
      defaultValue: 'password',
      options: [
        { label: 'Password (a set-password link is emailed)', value: 'password' },
        { label: 'Google Workspace', value: 'google' },
      ],
      access: { update: administratorField },
      admin: {
        description: 'The only way this person can sign in. Changing it ends their sessions.',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'active',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Suspended', value: 'suspended' },
      ],
      access: { update: administratorField },
      admin: { description: 'Suspending ends every session at once (AC-027).' },
    },
    {
      name: 'systemAdministrator',
      type: 'checkbox',
      defaultValue: false,
      access: { create: administratorField, update: administratorField },
      admin: {
        position: 'sidebar',
        description: 'May create and change staff accounts. Interim until roles (F-022).',
      },
    },
    {
      name: 'authUserId',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'The sign-in account (Better Auth).',
      },
      access: { create: () => false, update: () => false },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        if (typeof data.email === 'string') data.email = data.email.trim().toLowerCase()
        // The last active system administrator can be neither demoted nor suspended, or nobody
        // could manage accounts any more (A-045).
        const losesAdministration =
          operation === 'update' &&
          originalDoc?.systemAdministrator &&
          originalDoc.status === 'active' &&
          (data.systemAdministrator === false || data.status === 'suspended')
        if (losesAdministration) {
          const others = await req.payload.count({
            collection: 'users',
            where: {
              and: [
                { systemAdministrator: { equals: true } },
                { status: { equals: 'active' } },
                { id: { not_equals: originalDoc.id } },
              ],
            },
            overrideAccess: true,
            req,
          })
          if (others.totalDocs === 0) {
            throw new APIError(
              'At least one active system administrator must remain.',
              400,
              null,
              true,
            )
          }
        }
        if (operation === 'create') {
          data.authUserId = await provisionAuthUser({
            email: data.email,
            name: data.name,
            signInMethod: data.signInMethod ?? 'password',
          })
        }
        return data
      },
    ],
    // The identity side changes only after Payload's own write succeeded. An error here rolls
    // Payload's transaction back, so the two stores never disagree silently.
    afterChange: [
      async ({ doc, previousDoc, operation }) => {
        if (operation === 'create') {
          if (doc.signInMethod === 'password') await sendSetPasswordLink(doc.email)
          return doc
        }
        if (!doc.authUserId) return doc
        if (doc.email !== previousDoc?.email) await updateAuthUserEmail(doc.authUserId, doc.email)
        if (doc.signInMethod !== previousDoc?.signInMethod) {
          await setSignInMethod(doc.authUserId, doc.signInMethod)
          if (doc.signInMethod === 'password') await sendSetPasswordLink(doc.email)
        }
        if (doc.status === 'suspended' && previousDoc?.status !== 'suspended') {
          await endAllSessions(doc.authUserId)
        }
        return doc
      },
    ],
  },
}
