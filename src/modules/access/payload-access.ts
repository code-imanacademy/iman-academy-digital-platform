// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T12:15Z | Version: 1
// Payload access functions built on can() (F-022, D-018). Every collection uses these instead of
// writing its own rules, so the decision lives in one place (R-042).
import type { Access, FieldAccess } from 'payload'

import { can } from './policy'
import type { Permission } from './permissions'

type AnyUser = Parameters<typeof can>[0]

export const userOf = (req: { user?: unknown }): AnyUser => req.user as AnyUser

/** Collection access: allowed when the signed-in user holds the permission anywhere. */
export const requires =
  (permission: Permission): Access =>
  ({ req }) =>
    can(userOf(req), permission)

/** Field access: the same rule for one field. */
export const fieldRequires =
  (permission: Permission): FieldAccess =>
  ({ req }) =>
    can(userOf(req), permission)

/** Any signed-in staff user. For reference data every screen needs, such as the list of sites. */
export const signedIn: Access = ({ req }) => Boolean(req.user)

export const never: Access = () => false
