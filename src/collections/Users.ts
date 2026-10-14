// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T06:50Z | Version: 7 (2026-09-27T11:30Z: a failed creation no longer blocks a retry)
// Staff accounts (F-021, F-022). Sign-in belongs to Better Auth (D-017): Payload's own password
// login and forgot-password endpoints are switched off (D-034, AC-187), and the only way in is the
// better-auth strategy, which requires the second factor for privileged roles
// (src/modules/identity/payload-strategy.ts). An administrator creates each account (AC-025).
//
// Access (D-018, R-042): identity.users.manage creates accounts and changes their email, sign-in
// method and status; access.roles.manage assigns roles. Everyone else reads and edits only their
// own name. Every change is audited (D-021), with email and name recorded only as changed (D-049).
// The last active system administrator can be neither suspended nor lose that role: this check
// gives the clear message, and the database enforces it for every path, bulk and concurrent
// updates included (src/modules/access/protection.ts).
import { APIError, type Access, type CollectionConfig, type PayloadRequest } from 'payload'

import { SYSTEM_ADMINISTRATOR_ROLE } from '../modules/access/defaults'
import { checkAdministrationNow } from '../modules/access/protection'
import { fieldRequires, requires, userOf } from '../modules/access/payload-access'
import { can } from '../modules/access/policy'
import { changedFields, recordAudit } from '../modules/audit/audit'
import {
  endAllSessions,
  provisionAuthUser,
  sendSetPasswordLink,
  setSignInMethod,
  updateAuthUserEmail,
} from '../modules/identity/accounts'
import { betterAuthStrategy } from '../modules/identity/payload-strategy'

type Id = number | string
type Assignment = { role?: unknown; site?: unknown }

const idOf = (value: unknown): Id | null =>
  value == null
    ? null
    : typeof value === 'object'
      ? ((value as { id?: Id }).id ?? null)
      : (value as Id)

/** Role assignments as plain ids, for comparison and for the audit log. */
const normaliseAssignments = (roles: unknown): Array<{ role: Id | null; site: Id | null }> =>
  ((roles as Assignment[] | null | undefined) ?? []).map((a) => ({
    role: idOf(a.role),
    site: idOf(a.site),
  }))

const managerOrSelf: Access = ({ req }) => {
  if (!req.user) return false
  if (can(userOf(req), 'identity.users.manage')) return true
  return { id: { equals: req.user.id } }
}

async function assertAdministrationRemains(
  req: PayloadRequest,
  originalDoc: Record<string, unknown>,
  data: Record<string, unknown>,
) {
  const found = await req.payload.find({
    collection: 'roles',
    where: { key: { equals: SYSTEM_ADMINISTRATOR_ROLE } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  const adminRole = found.docs[0]?.id
  if (adminRole == null) return
  const holds = (roles: unknown, status: unknown) =>
    status === 'active' &&
    normaliseAssignments(roles).some((a) => String(a.role) === String(adminRole) && a.site == null)
  const before = holds(originalDoc.roles, originalDoc.status)
  const after = holds(data.roles ?? originalDoc.roles, data.status ?? originalDoc.status)
  if (!before || after) return
  // Candidates by role, then the same rule as above (every site, active), so the two agree.
  const candidates = await req.payload.find({
    collection: 'users',
    where: {
      and: [
        { 'roles.role': { equals: adminRole } },
        { status: { equals: 'active' } },
        { id: { not_equals: originalDoc.id } },
      ],
    },
    depth: 0,
    pagination: false,
    overrideAccess: true,
    req,
  })
  if (!candidates.docs.some((u) => holds(u.roles, u.status))) {
    throw new APIError('At least one active system administrator must remain.', 400, null, true)
  }
}

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'signInMethod', 'status'],
  },
  auth: {
    disableLocalStrategy: true,
    strategies: [betterAuthStrategy],
  },
  access: {
    create: requires('identity.users.manage'),
    read: managerOrSelf,
    update: managerOrSelf,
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
      access: { update: fieldRequires('identity.users.manage') },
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
      access: { update: fieldRequires('identity.users.manage') },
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
      access: { update: fieldRequires('identity.users.manage') },
      admin: { description: 'Suspending ends every session at once (AC-027).' },
    },
    {
      name: 'roles',
      type: 'array',
      labels: { singular: 'Role', plural: 'Roles' },
      access: {
        create: fieldRequires('access.roles.manage'),
        update: fieldRequires('access.roles.manage'),
      },
      admin: {
        description:
          'What this person may do. A role without a site applies to every site; with a site, only there.',
      },
      fields: [
        { name: 'role', type: 'relationship', relationTo: 'roles', required: true },
        {
          name: 'site',
          type: 'relationship',
          relationTo: 'sites',
          admin: { description: 'Leave empty for every site.' },
        },
      ],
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
        if (operation === 'update' && originalDoc) {
          await assertAdministrationRemains(req, originalDoc, data)
        }
        if (operation === 'create') {
          data.authUserId = await provisionAuthUser({
            email: data.email,
            name: data.name,
            signInMethod: data.signInMethod ?? 'password',
            isLinked: async (authUserId) =>
              (
                await req.payload.find({
                  collection: 'users',
                  where: { authUserId: { equals: authUserId } },
                  limit: 1,
                  depth: 0,
                  overrideAccess: true,
                  req,
                })
              ).docs.length > 0,
          })
        }
        return data
      },
    ],
    // The identity side changes only after Payload's own write succeeded. An error here rolls
    // Payload's transaction back, the audit event included, so the stores never disagree silently.
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        // The database's last-administrator rule, checked before anything else happens (C2).
        if (operation === 'update') await checkAdministrationNow(req)
        const view = (d: Record<string, unknown> | null | undefined) =>
          d ? { ...d, roles: normaliseAssignments(d.roles) } : null
        const change = changedFields(
          operation === 'create' ? null : view(previousDoc),
          view(doc)!,
          ['email', 'name', 'signInMethod', 'status', 'roles'],
          ['email', 'name'],
        )
        if (change) {
          await recordAudit(req, {
            action: operation === 'create' ? 'user.create' : 'user.update',
            subjectType: 'users',
            subjectId: doc.id,
            ...change,
          })
        }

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
