// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:05Z | Version: 2 (2026-09-24T10:40Z: review fixes RV-2, RV-5)
// Unit tests for the session policy (F-021: AC-026, AC-027; R-306; D-034; D-058).
import { describe, expect, it } from 'vitest'

import {
  PRIVILEGED_SESSION_MAX_AGE_MS,
  evaluateSession,
  isWorkspaceProfile,
  safeRedirectPath,
} from './policy'

const now = new Date('2026-09-24T12:00:00Z')
const fresh = { createdAt: new Date(now.getTime() - 60_000), secondFactorAt: now }
const active = { status: 'active' as const }
const enrolled = { twoFactorEnabled: true }

describe('evaluateSession', () => {
  it('allows an active, enrolled staff account whose session passed the second factor', () => {
    expect(evaluateSession({ staff: active, authUser: enrolled, session: fresh, now })).toEqual({
      allowed: true,
    })
  })

  it('refuses a session with no staff account', () => {
    expect(evaluateSession({ staff: null, authUser: enrolled, session: fresh, now })).toEqual({
      allowed: false,
      reason: 'no-staff-account',
    })
  })

  it('refuses a suspended account even with a valid session (AC-027)', () => {
    const decision = evaluateSession({
      staff: { status: 'suspended' },
      authUser: enrolled,
      session: fresh,
      now,
    })
    expect(decision).toEqual({ allowed: false, reason: 'suspended' })
  })

  it('refuses a privileged user with no second factor enrolled (AC-026)', () => {
    const decision = evaluateSession({
      staff: active,
      authUser: { twoFactorEnabled: false },
      session: fresh,
      now,
    })
    expect(decision).toEqual({ allowed: false, reason: 'second-factor-enrolment-required' })
  })

  it('refuses a session that skipped the second factor, such as a Google sign-in (R-306)', () => {
    const decision = evaluateSession({
      staff: active,
      authUser: enrolled,
      session: { createdAt: fresh.createdAt, secondFactorAt: null },
      now,
    })
    expect(decision).toEqual({ allowed: false, reason: 'second-factor-required' })
  })

  it('refuses a privileged session whose second-factor check is too old (D-034)', () => {
    const old = new Date(now.getTime() - PRIVILEGED_SESSION_MAX_AGE_MS - 1)
    const decision = evaluateSession({
      staff: active,
      authUser: enrolled,
      session: { createdAt: old, secondFactorAt: old },
      now,
    })
    expect(decision).toEqual({ allowed: false, reason: 'second-factor-expired' })
  })

  it('a fresh check on an old session allows it again, so there is no step-up loop', () => {
    const old = new Date(now.getTime() - 3 * PRIVILEGED_SESSION_MAX_AGE_MS)
    const decision = evaluateSession({
      staff: active,
      authUser: enrolled,
      session: { createdAt: old, secondFactorAt: now },
      now,
    })
    expect(decision).toEqual({ allowed: true })
  })
})

describe('isWorkspaceProfile', () => {
  const ok = { hd: 'iman.academy', email: 'teacher@iman.academy', email_verified: true }

  it('accepts a verified address in the Workspace domain', () => {
    expect(isWorkspaceProfile(ok, 'iman.academy')).toBe(true)
  })

  it('refuses a personal Google account (no hd claim)', () => {
    expect(isWorkspaceProfile({ ...ok, hd: undefined }, 'iman.academy')).toBe(false)
  })

  it('refuses another Workspace domain', () => {
    expect(isWorkspaceProfile({ ...ok, hd: 'example.org' }, 'iman.academy')).toBe(false)
  })

  it('refuses an unverified address', () => {
    expect(isWorkspaceProfile({ ...ok, email_verified: false }, 'iman.academy')).toBe(false)
  })

  it('refuses an address outside the domain even when hd matches', () => {
    expect(isWorkspaceProfile({ ...ok, email: 'x@evil.test' }, 'iman.academy')).toBe(false)
  })
})

describe('safeRedirectPath (open redirects)', () => {
  it.each(['/admin', '/admin/collections/users?page=2', '/staff/security?next=%2Fadmin#top'])(
    'keeps the site path %s',
    (path) => {
      expect(safeRedirectPath(path)).toBe(path)
    },
  )

  it.each([
    null,
    '',
    'admin',
    '//evil.test',
    '/\\evil.test',
    '/\\/evil.test',
    '/admin\\..\\..\\evil.test',
    'https://evil.test',
    '/ad\tmin',
    '/ad\nmin',
    'javascript:alert(1)',
  ])('refuses %j and falls back', (value) => {
    expect(safeRedirectPath(value)).toBe('/admin')
  })
})
