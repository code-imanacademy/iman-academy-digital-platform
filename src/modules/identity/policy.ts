// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:05Z | Version: 3 (2026-09-24T12:25Z: the second factor follows privileged roles, F-022, A-006)
// The session policy of the identity module (F-021, D-017, D-034): whether a signed-in Better Auth
// session may act as a staff user. Pure, so every rule is tested without a database. It fails
// closed: anything it cannot prove (no staff record, a suspended account, a missing second factor,
// an expired privileged session) is refused.

export type StaffStatus = 'active' | 'suspended'

export interface StaffAccount {
  status: StaffStatus
  /** Holds a privileged role (src/modules/access/policy.ts isPrivileged). Unknown counts as yes. */
  privileged?: boolean
}

export interface AuthUser {
  twoFactorEnabled?: boolean | null
}

export interface AuthSession {
  createdAt: Date
  /** Set by the identity module only after a successful second-factor check on this session. */
  secondFactorAt?: Date | null
}

export type SessionDecision =
  | { allowed: true }
  | {
      allowed: false
      reason:
        | 'no-staff-account'
        | 'suspended'
        | 'second-factor-enrolment-required'
        | 'second-factor-required'
        | 'second-factor-expired'
    }

/**
 * How long a second-factor check lasts on a privileged session (D-034 design default: 12 hours).
 * After it, the person confirms a fresh code on the same session. It becomes a configuration key
 * when the configuration service exists (F-023, D-020).
 */
export const PRIVILEGED_SESSION_MAX_AGE_MS = 12 * 60 * 60 * 1000

/**
 * Whether this staff account needs a second factor. A-006 makes administrators, publishers and
 * anyone who can grant roles or change configuration privileged; contributors and reviewers are
 * not. When the answer is not known, the second factor is required.
 */
export function requiresSecondFactor(staff: StaffAccount): boolean {
  return staff.privileged !== false
}

export function evaluateSession(input: {
  staff: StaffAccount | null | undefined
  authUser: AuthUser
  session: AuthSession
  now: Date
}): SessionDecision {
  const { staff, authUser, session, now } = input
  if (!staff) return { allowed: false, reason: 'no-staff-account' }
  if (staff.status !== 'active') return { allowed: false, reason: 'suspended' }
  if (!requiresSecondFactor(staff)) return { allowed: true }
  if (!authUser.twoFactorEnabled) {
    return { allowed: false, reason: 'second-factor-enrolment-required' }
  }
  if (!session.secondFactorAt) return { allowed: false, reason: 'second-factor-required' }
  if (now.getTime() - session.secondFactorAt.getTime() > PRIVILEGED_SESSION_MAX_AGE_MS) {
    return { allowed: false, reason: 'second-factor-expired' }
  }
  return { allowed: true }
}

/**
 * Google sign-in is limited to the Academy's Workspace domain (D-058). The `hd` claim is checked
 * on the server; the `hd` request parameter only filters Google's account chooser.
 */
export function isWorkspaceProfile(
  profile: { hd?: unknown; email?: unknown; email_verified?: unknown },
  domain: string,
): boolean {
  const expected = domain.trim().toLowerCase()
  if (typeof profile.hd !== 'string' || profile.hd.toLowerCase() !== expected) return false
  if (profile.email_verified !== true || typeof profile.email !== 'string') return false
  return profile.email.toLowerCase().endsWith(`@${expected}`)
}

export type SignInMethod = 'password' | 'google'

/** The Better Auth account provider that each sign-in method allows, and no other (D-034). */
export function providerForSignInMethod(method: SignInMethod): 'credential' | 'google' {
  return method === 'password' ? 'credential' : 'google'
}

/**
 * A path on this site to go to after sign-in, or the fallback. Only a single leading slash
 * followed by a path is accepted: "//host", "/\host" (which browsers read as "//host"), schemes,
 * control characters and backslashes anywhere are refused, so the value can never leave the site.
 */
export function safeRedirectPath(next: string | null | undefined, fallback = '/admin'): string {
  if (!next || !/^\/(?![/\\])/.test(next) || /[\\\s\u0000-\u001f]/.test(next)) return fallback
  const base = 'https://site.invalid'
  let url: URL
  try {
    url = new URL(next, base)
  } catch {
    return fallback
  }
  return url.origin === base ? `${url.pathname}${url.search}${url.hash}` : fallback
}
