// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-27T12:20Z | Version: 1
// Unit tests of what a sign-in request amounts to for the audit log (F-027, R-087). The Google
// callback is covered here only: Google sign-in is not configured in tests or on staging yet.
import { describe, expect, it } from 'vitest'

import { classifySignIn } from './sign-in-audit'

const base = { hadSession: false, newSession: false, error: null, twoFactorPending: false }

describe('classifySignIn', () => {
  it('password sign-in: a session is a sign-in, a pending second factor is nothing yet', () => {
    expect(classifySignIn({ ...base, path: '/sign-in/email', newSession: true })).toEqual({
      kind: 'sign-in',
      method: 'password',
      secondFactor: false,
    })
    expect(classifySignIn({ ...base, path: '/sign-in/email', twoFactorPending: true })).toBeNull()
  })

  it('password sign-in: a 401 is invalid credentials, any other refusal is refused', () => {
    expect(
      classifySignIn({ ...base, path: '/sign-in/email', error: { status: 'UNAUTHORIZED' } }),
    ).toMatchObject({ kind: 'failed', reason: 'invalid-credentials', subjectFrom: 'email' })
    expect(
      classifySignIn({ ...base, path: '/sign-in/email', error: { status: 403 } }),
    ).toMatchObject({ kind: 'failed', reason: 'refused' })
  })

  it('second factor: completes a sign-in only without an existing session', () => {
    const path = '/two-factor/verify-totp'
    expect(classifySignIn({ ...base, path, newSession: true })).toEqual({
      kind: 'sign-in',
      method: 'password',
      secondFactor: true,
    })
    expect(classifySignIn({ ...base, path, error: { status: 401 } })).toMatchObject({
      kind: 'failed',
      reason: 'wrong-code',
      subjectFrom: 'challenge',
    })
    expect(classifySignIn({ ...base, path, hadSession: true, newSession: true })).toBeNull()
    expect(classifySignIn({ ...base, path, hadSession: true, error: { status: 401 } })).toBeNull()
  })

  it('Google: a created session is a sign-in; a redirect without one is a refusal', () => {
    const path = '/callback/:id'
    expect(classifySignIn({ ...base, path, newSession: true, error: { status: 302 } })).toEqual({
      kind: 'sign-in',
      method: 'google',
      secondFactor: false,
    })
    expect(classifySignIn({ ...base, path, error: { status: 302 } })).toMatchObject({
      kind: 'failed',
      method: 'google',
      reason: 'refused',
    })
  })

  it('other endpoints are not sign-ins', () => {
    expect(classifySignIn({ ...base, path: '/get-session', newSession: true })).toBeNull()
  })
})
