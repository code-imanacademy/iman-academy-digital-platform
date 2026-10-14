// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T12:10Z | Version: 2 (2026-09-24T13:45Z: isPrivileged documented as status-blind, review W1)
// The one authorisation decision of the platform (F-022, D-018): can(user, permission, scope).
// Deny by default. A person holds several role assignments; each gives a role's permissions either
// on every site or on one site (D-023). Pure, so it is tested without a database, and called from
// every Payload access function and module service on the server (R-042). No rule names a person
// (R-005).
import { PERMISSIONS, isPermission, type Permission } from './permissions'

type Id = number | string

export interface RoleLike {
  id?: Id
  key?: string | null
  permissions?: ReadonlyArray<string> | null
}

export interface AssignmentLike {
  /** The role, populated. An unpopulated id grants nothing (fail closed). */
  role?: RoleLike | Id | null
  /** The site the assignment is limited to; empty means every site. */
  site?: { id: Id } | Id | null
}

export interface PrincipalLike {
  status?: string | null
  roles?: ReadonlyArray<AssignmentLike> | null
}

const idOf = (value: { id: Id } | Id | null | undefined): Id | null =>
  value == null ? null : typeof value === 'object' ? value.id : value

function grants(assignment: AssignmentLike, permission: Permission): boolean {
  const role = assignment.role
  if (!role || typeof role !== 'object') return false
  return Boolean(role.permissions?.includes(permission))
}

/**
 * Whether the user may use the permission. With a site, only assignments for every site or for
 * that site count. Without one, any assignment counts (the answer to "anywhere?"); a site-limited
 * grant is then narrowed per record with sitesFor().
 */
export function can(
  user: PrincipalLike | null | undefined,
  permission: string,
  scope: { site?: Id | null } = {},
): boolean {
  if (!user || user.status !== 'active' || !isPermission(permission)) return false
  return (user.roles ?? []).some((a) => {
    if (!grants(a, permission)) return false
    const limitedTo = idOf(a.site)
    return limitedTo == null || scope.site == null || String(limitedTo) === String(scope.site)
  })
}

/** The sites a permission reaches: 'all', a list of site ids, or none (an empty list). */
export function sitesFor(user: PrincipalLike | null | undefined, permission: string): 'all' | Id[] {
  if (!user || user.status !== 'active' || !isPermission(permission)) return []
  const sites = new Set<Id>()
  for (const a of user.roles ?? []) {
    if (!grants(a, permission)) continue
    const limitedTo = idOf(a.site)
    if (limitedTo == null) return 'all'
    sites.add(limitedTo)
  }
  return [...sites]
}

/** Every permission the user holds anywhere. */
export function permissionsOf(user: PrincipalLike | null | undefined): Set<Permission> {
  const held = new Set<Permission>()
  if (!user || user.status !== 'active') return held
  for (const a of user.roles ?? []) {
    const role = a.role
    if (!role || typeof role !== 'object') continue
    for (const code of role.permissions ?? []) if (isPermission(code)) held.add(code)
  }
  return held
}

/**
 * Privileged: the account's roles include a permission marked privileged (A-006: administrators,
 * publishers, anyone who can grant roles or change configuration). It describes the roles only and
 * ignores the account's status on purpose: a suspended account is refused before this is asked
 * (identity/policy.ts evaluateSession), and whether to act for someone is always can(), which does
 * check status. A role whose details could not be read counts as privileged, so a missing lookup
 * never lowers the bar for the second factor.
 */
export function isPrivileged(user: PrincipalLike | null | undefined): boolean {
  if (!user) return true
  for (const a of user.roles ?? []) {
    if (a.role && typeof a.role !== 'object') return true
  }
  return [...permissionsOf({ ...user, status: 'active' })].some((p) => PERMISSIONS[p].privileged)
}
