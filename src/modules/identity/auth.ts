// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:10Z | Version: 3 (2026-09-27T12:10Z: sign-in and failed sign-in audited, F-027)
// The identity engine (F-021, D-017, D-034, D-058): Better Auth for staff sign-in, sessions, the
// authenticator-app second factor, backup codes and Google sign-in. Its tables live in their own
// PostgreSQL schema, `identity`, so Payload's schema management never touches them.
//
// Second factor, fail closed. Better Auth challenges for a second factor only on password sign-in.
// Every session therefore starts without `secondFactorAt`, and only a successful authenticator or
// backup-code check on that session sets it. The Payload strategy (payload-strategy.ts) refuses a
// privileged user whose session lacks it, so Google sign-in and any other path must step up first.
//
// One sign-in method per account (D-034). Each account's method (password or Google) is held on
// the identity user, and a sign-in account of any other kind is refused at creation, so a Google
// identity can never attach itself to a password account, nor a password to a Google account.
import { betterAuth, type BetterAuthPlugin } from 'better-auth'
import { APIError, createAuthMiddleware, getSessionFromCtx } from 'better-auth/api'
import { nextCookies } from 'better-auth/next-js'
import { twoFactor } from 'better-auth/plugins/two-factor'
import { Pool } from 'pg'

import { databaseConnectionString, getEnv, type Env } from '../system/env'
import { sendDirect } from '../notify/mailer'
import { renderTemplate } from '../notify/templates'
import { isWorkspaceProfile, providerForSignInMethod, type SignInMethod } from './policy'
import { signInAudit } from './sign-in-audit'

export const IDENTITY_SCHEMA = 'identity'

const SECOND_FACTOR_PATHS = new Set(['/two-factor/verify-totp', '/two-factor/verify-backup-code'])
// Email and text-message codes are not offered as a second factor; their endpoints are closed.
const CLOSED_PATHS = new Set([
  '/two-factor/disable',
  '/two-factor/send-otp',
  '/two-factor/verify-otp',
])

/** Failed step-up codes allowed per account before a pause (the library locks only at sign-in). */
export const STEP_UP_MAX_FAILURES = 10
const STEP_UP_LOCK_MS = 15 * 60 * 1000
const stepUpKey = (userId: string) => `iadp-step-up-failures-${userId}`

/**
 * Marks a session as having passed the second factor, and closes the ways around it: "trust this
 * device" (which would skip the challenge on later sign-ins), self-service removal of the second
 * factor (D-034: only an administrator resets it), email codes, and unlimited guessing of a code on
 * an existing session.
 */
function secondFactorGuard(): BetterAuthPlugin {
  return {
    id: 'iadp-second-factor-guard',
    hooks: {
      before: [
        {
          matcher: (ctx) => CLOSED_PATHS.has(ctx.path ?? ''),
          handler: createAuthMiddleware(async () => {
            throw new APIError('FORBIDDEN', {
              message:
                'This is not offered. A second factor is reset only by a system administrator.',
            })
          }),
        },
        {
          matcher: (ctx) => SECOND_FACTOR_PATHS.has(ctx.path ?? ''),
          handler: createAuthMiddleware(async (ctx) => {
            if (ctx.body?.trustDevice) {
              throw new APIError('BAD_REQUEST', { message: 'Trusted devices are not offered.' })
            }
            const session = await getSessionFromCtx(ctx)
            if (!session) return
            const failures = await ctx.context.internalAdapter.findVerificationValue(
              stepUpKey(session.user.id),
            )
            if (
              failures &&
              failures.expiresAt > new Date() &&
              Number(failures.value) >= STEP_UP_MAX_FAILURES
            ) {
              throw new APIError('TOO_MANY_REQUESTS', {
                message: 'Too many wrong codes. Wait 15 minutes, or ask a system administrator.',
              })
            }
          }),
        },
      ],
      after: [
        {
          matcher: (ctx) => SECOND_FACTOR_PATHS.has(ctx.path ?? ''),
          handler: createAuthMiddleware(async (ctx) => {
            const returned = ctx.context.returned as { token?: unknown } | undefined
            const session = ctx.context.session ?? (await getSessionFromCtx(ctx))
            if (!returned || returned instanceof Error) {
              // A wrong code on an existing session counts towards the step-up pause.
              if (session) await recordStepUpFailure(ctx.context.internalAdapter, session.user.id)
              return
            }
            if (session) {
              await ctx.context.internalAdapter.deleteVerificationByIdentifier(
                stepUpKey(session.user.id),
              )
            }
            // The session this request created, if any: the challenge at sign-in, or enrolment,
            // where Better Auth 1.7.5 replaces the session but still returns the old, deleted
            // token (plugins/two-factor/totp/index.mjs). Otherwise a step-up on the existing
            // session, whose token is returned. Each followed a correct code.
            const token =
              ctx.context.newSession?.session.token ??
              (typeof returned.token === 'string' ? returned.token : undefined)
            if (!token) return
            await ctx.context.internalAdapter.updateSession(token, { secondFactorAt: new Date() })
          }),
        },
      ],
    },
  }
}

type InternalAdapter = Parameters<
  Parameters<typeof createAuthMiddleware>[0]
>[0]['context']['internalAdapter']

async function recordStepUpFailure(adapter: InternalAdapter, userId: string) {
  const key = stepUpKey(userId)
  const current = await adapter.findVerificationValue(key)
  if (current && current.expiresAt > new Date()) {
    await adapter.updateVerificationByIdentifier(key, { value: String(Number(current.value) + 1) })
    return
  }
  if (current) await adapter.deleteVerificationByIdentifier(key)
  await adapter.createVerificationValue({
    identifier: key,
    value: '1',
    expiresAt: new Date(Date.now() + STEP_UP_LOCK_MS),
  })
}

function createAuth(env: Env) {
  const pool = new Pool({
    connectionString: databaseConnectionString(env),
    options: `-c search_path=${IDENTITY_SCHEMA}`,
    max: 5,
  })
  const secure = env.IADP_ENV !== 'local' && env.IADP_ENV !== 'test'
  const google =
    env.GOOGLE_CLIENT_ID && env.GOOGLE_OAUTH_CLIENT_SECRET && env.GOOGLE_WORKSPACE_DOMAIN
      ? {
          id: env.GOOGLE_CLIENT_ID,
          secret: env.GOOGLE_OAUTH_CLIENT_SECRET,
          domain: env.GOOGLE_WORKSPACE_DOMAIN,
        }
      : null

  async function signInMethodOf(userId: string): Promise<SignInMethod | null> {
    const result = await pool.query<{ signInMethod: string | null }>(
      'SELECT "signInMethod" FROM "user" WHERE id = $1',
      [userId],
    )
    const method = result.rows[0]?.signInMethod
    return method === 'password' || method === 'google' ? method : null
  }

  return betterAuth({
    appName: 'Iman Academy',
    baseURL: env.SITE_URL_MAIN,
    basePath: '/api/auth',
    secret: env.AUTH_SECRET,
    trustedOrigins: [env.SITE_URL_MAIN],
    database: pool,
    user: {
      additionalFields: {
        // Set by the staff record (src/collections/Users.ts); never from a request.
        signInMethod: { type: 'string', required: false, input: false },
      },
    },
    databaseHooks: {
      account: {
        create: {
          // The only sign-in account an identity may gain is the one of its own method. This
          // refuses Google linking into a password account and a password on a Google account.
          before: async (account) => {
            const method = await signInMethodOf(account.userId)
            if (!method || providerForSignInMethod(method) !== account.providerId) {
              throw new APIError('FORBIDDEN', {
                message: 'This account does not sign in this way. Ask a system administrator.',
              })
            }
          },
        },
      },
    },
    emailAndPassword: {
      enabled: true,
      // Accounts are created by an administrator (AC-025), never by self sign-up.
      disableSignUp: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      resetPasswordTokenExpiresIn: 60 * 60,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        // Google accounts have no password; the request is answered the same way (no enumeration).
        if ((await signInMethodOf(user.id)) !== 'password') return
        // Sent directly, never through the outbox: the link is a live credential and must not be
        // stored (R-040). Never thrown: the public endpoint answers the same way, and as fast,
        // whether or not mail works (no enumeration); an administrator's call gets the result.
        const { subject, text } = renderTemplate('identity.set-password', { link: url })
        await sendDirect({ to: user.email, subject, text, link: url })
      },
    },
    socialProviders: google
      ? {
          google: {
            clientId: google.id,
            clientSecret: google.secret,
            hd: google.domain,
            prompt: 'select_account',
            // Only accounts an administrator created may sign in with Google.
            disableSignUp: true,
            disableImplicitSignUp: true,
            mapProfileToUser: (profile) => {
              if (!isWorkspaceProfile(profile, google.domain)) {
                throw new APIError('FORBIDDEN', {
                  message: 'Only Academy Workspace accounts may sign in with Google.',
                })
              }
              return {}
            },
          },
        }
      : {},
    account: {
      // A Google identity links by email only to an account whose method is Google (the account
      // hook above refuses every other link).
      accountLinking: { enabled: true, trustedProviders: google ? ['google'] : [] },
    },
    session: {
      // Non-privileged limits (D-034 defaults). A privileged session needs a fresh second factor
      // every 12 hours (the session policy). The session is read from the database on every
      // request (no cookie cache), so ending it takes effect on the next request (AC-027).
      expiresIn: 7 * 24 * 60 * 60,
      updateAge: 24 * 60 * 60,
      additionalFields: {
        secondFactorAt: { type: 'date', required: false, input: false },
      },
    },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 100,
      customRules: {
        '/sign-in/email': { window: 60, max: 5 },
        '/sign-in/social': { window: 60, max: 10 },
        '/two-factor/*': { window: 60, max: 5 },
        '/request-password-reset': { window: 300, max: 3 },
      },
    },
    advanced: {
      cookiePrefix: 'iadp',
      useSecureCookies: secure,
      defaultCookieAttributes: { httpOnly: true, sameSite: 'lax', secure },
    },
    plugins: [
      twoFactor({
        issuer: 'Iman Academy',
        // Google-only staff have no password, so enrolment cannot ask for one.
        allowPasswordless: true,
        backupCodeOptions: { amount: 10, length: 10 },
      }),
      secondFactorGuard(),
      // Sign-in and failed sign-in in the audit log (F-027, R-087).
      signInAudit(),
      // Must stay last: lets server actions set cookies (Better Auth Next.js integration).
      nextCookies(),
    ],
  })
}

export type Auth = ReturnType<typeof createAuth>

const globalForAuth = globalThis as unknown as { iadpAuth?: Auth }

/** The one Better Auth instance of this process (kept across hot reloads in development). */
export function getAuth(): Auth {
  globalForAuth.iadpAuth ??= createAuth(getEnv())
  return globalForAuth.iadpAuth
}
