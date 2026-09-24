// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:10Z | Version: 2 (2026-09-24T12:25Z: roles decide the second factor, F-022)
// The bridge from a Better Auth session to a Payload staff user (D-017, assumption A-040). Payload's
// own password login is disabled on the users collection (D-034, AC-187), so this strategy is the
// only way into the admin panel and the API. It runs on every request and reads the session and the
// staff record from the database each time, so suspension takes effect on the next request (AC-027).
import type { AuthStrategy } from 'payload'

import { isPrivileged } from '../access/policy'
import { getAuth } from './auth'
import { evaluateSession } from './policy'

export const BETTER_AUTH_STRATEGY = 'better-auth'

export const betterAuthStrategy: AuthStrategy = {
  name: BETTER_AUTH_STRATEGY,
  authenticate: async ({ headers, payload }) => {
    const result = await getAuth().api.getSession({ headers, query: { disableCookieCache: true } })
    if (!result) return { user: null }

    const found = await payload.find({
      collection: 'users',
      where: { authUserId: { equals: result.user.id } },
      limit: 1,
      // The role assignments are populated, so can() and the second-factor rule see permissions.
      depth: 1,
      overrideAccess: true,
    })
    const staff = found.docs[0]

    const decision = evaluateSession({
      staff: staff && { status: staff.status, privileged: isPrivileged(staff) },
      authUser: result.user,
      session: result.session,
      now: new Date(),
    })
    if (!decision.allowed || !staff) return { user: null }

    return { user: { ...staff, collection: 'users', _strategy: BETTER_AUTH_STRATEGY } }
  },
}
