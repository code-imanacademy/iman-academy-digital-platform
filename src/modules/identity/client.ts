// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:45Z | Version: 2 (2026-09-24T10:30Z: redirect rule moved to policy.ts, RV-2)
// The browser side of staff sign-in (src/modules/identity/auth.ts). Same origin, so no base URL.
import { twoFactorClient } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient({
  basePath: '/api/auth',
  plugins: [twoFactorClient()],
})

/** A user-facing message for a Better Auth error, without internal detail. */
export function errorMessage(error: { message?: string; status?: number } | null | undefined) {
  if (!error) return 'Something went wrong. Try again.'
  if (error.status === 429) return 'Too many attempts. Wait a minute and try again.'
  return error.message || 'Something went wrong. Try again.'
}

/** Where to go after sign-in: a path on this site only (src/modules/identity/policy.ts). */
export { safeRedirectPath as safeNext } from './policy'
