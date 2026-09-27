// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-27T12:05Z | Version: 2 (2026-09-27T14:15Z: kinds of failure kept apart, review finding 3)
// Sign-in and failed sign-in in the audit log (F-027, R-087, R-030). A Better Auth plugin that looks
// at the outcome of each sign-in endpoint and writes one audit event through the audit module:
// identity.sign-in when a session was created (password without a second factor, a completed
// second-factor challenge, or Google), identity.sign-in-failed when it was refused. The event names
// the staff account when one is known, never the email address typed, the password or the IP
// address (D-049). Failed attempts are written about once a minute per account and kind of failure
// (and once a minute for all unknown addresses together, since no address is stored), so guessing
// cannot flood the log. A step-up or enrolment on an
// existing session is not a sign-in and writes nothing here. Writing never blocks a sign-in: a
// failed write is logged by error class.
import type { BetterAuthPlugin } from 'better-auth'
import { createAuthMiddleware, getSessionFromCtx } from 'better-auth/api'

import { auditPayload, recordAuditUnbound } from '../audit/audit'

export const SECOND_FACTOR_SIGN_IN_PATHS = new Set([
  '/two-factor/verify-totp',
  '/two-factor/verify-backup-code',
])
const WATCHED = new Set(['/sign-in/email', '/callback/:id', ...SECOND_FACTOR_SIGN_IN_PATHS])

/** Failed attempts on one account are written at most once in this window. */
export const FAILED_SIGN_IN_WINDOW_MS = 60_000

export type SignInEvent =
  | { kind: 'sign-in'; method: 'password' | 'google'; secondFactor: boolean }
  | {
      kind: 'failed'
      method: 'password' | 'google'
      reason: 'invalid-credentials' | 'wrong-code' | 'refused'
      /** Where to find the account: the address typed, or the pending second-factor challenge. */
      subjectFrom: 'email' | 'challenge' | 'none'
    }
  | null

/** What one sign-in request amounted to. Pure. */
export function classifySignIn(input: {
  path: string
  /** The request carried a session already (a step-up or enrolment, not a sign-in). */
  hadSession: boolean
  /** A session was created by this request. */
  newSession: boolean
  /** The endpoint answered with an error (a redirect counts only for Google, below). */
  error: { status?: number | string } | null
  /** Password correct; the second factor is still to come. */
  twoFactorPending: boolean
}): SignInEvent {
  const { path, newSession, error } = input
  if (path === '/sign-in/email') {
    if (newSession) return { kind: 'sign-in', method: 'password', secondFactor: false }
    if (input.twoFactorPending) return null
    if (!error) return null
    const status = String(error.status ?? '')
    const unauthorised = status === '401' || status === 'UNAUTHORIZED'
    return {
      kind: 'failed',
      method: 'password',
      reason: unauthorised ? 'invalid-credentials' : 'refused',
      subjectFrom: 'email',
    }
  }
  if (SECOND_FACTOR_SIGN_IN_PATHS.has(path)) {
    if (input.hadSession) return null
    if (newSession) return { kind: 'sign-in', method: 'password', secondFactor: true }
    if (!error) return null
    return { kind: 'failed', method: 'password', reason: 'wrong-code', subjectFrom: 'challenge' }
  }
  if (path === '/callback/:id') {
    // Google answers with a redirect either way; only a created session means success.
    if (newSession) return { kind: 'sign-in', method: 'google', secondFactor: false }
    return { kind: 'failed', method: 'google', reason: 'refused', subjectFrom: 'none' }
  }
  return null
}

type Ctx = Parameters<Parameters<typeof createAuthMiddleware>[0]>[0]

/** The identity id a failed attempt was about, if it can be told without trusting the request. */
async function failedSubject(ctx: Ctx, from: 'email' | 'challenge' | 'none') {
  if (from === 'email') {
    const email = typeof ctx.body?.email === 'string' ? ctx.body.email.trim().toLowerCase() : ''
    if (!email) return null
    const found = await ctx.context.internalAdapter.findUserByEmail(email, {
      includeAccounts: false,
    })
    return found?.user.id ?? null
  }
  if (from === 'challenge') {
    // The pending challenge, as Better Auth 1.7.5 reads it (plugins/two-factor/verify-two-factor):
    // a signed cookie naming a verification row whose value is the identity id. The row is
    // consumed only on success, so it is still there after a wrong code. Re-check on upgrade.
    const cookie = ctx.context.createAuthCookie('two_factor')
    const identifier = await ctx.getSignedCookie(cookie.name, ctx.context.secret)
    if (!identifier) return null
    const row = await ctx.context.internalAdapter.findVerificationValue(identifier)
    return row?.value ?? null
  }
  return null
}

/** The staff account behind an identity, or null. */
async function staffIdOf(authUserId: string | null): Promise<number | null> {
  const payload = auditPayload()
  if (!payload || !authUserId) return null
  const found = await payload.find({
    collection: 'users',
    where: { authUserId: { equals: authUserId } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const id = found.docs[0]?.id
  return typeof id === 'number' ? id : null
}

export function signInAudit(): BetterAuthPlugin {
  return {
    id: 'iadp-sign-in-audit',
    hooks: {
      after: [
        {
          matcher: (ctx) => WATCHED.has(ctx.path ?? ''),
          handler: createAuthMiddleware(async (ctx) => {
            try {
              const returned = ctx.context.returned as
                | (Error & { status?: number | string; statusCode?: number })
                | { twoFactorRedirect?: boolean }
                | undefined
              const error =
                returned instanceof Error
                  ? { status: (returned as { statusCode?: number }).statusCode ?? returned.status }
                  : null
              const newSession = ctx.context.newSession ?? null
              const hadSession = SECOND_FACTOR_SIGN_IN_PATHS.has(ctx.path ?? '')
                ? Boolean(await getSessionFromCtx(ctx).catch(() => null))
                : false
              const event = classifySignIn({
                path: ctx.path ?? '',
                hadSession,
                newSession: Boolean(newSession),
                error,
                twoFactorPending: Boolean(
                  returned && !(returned instanceof Error) && returned.twoFactorRedirect,
                ),
              })
              if (!event) return
              if (event.kind === 'sign-in') {
                const staff = await staffIdOf(newSession!.user.id)
                await recordAuditUnbound({
                  action: 'identity.sign-in',
                  subjectType: 'users',
                  subjectId: staff,
                  actor: staff,
                  after: { method: event.method, secondFactor: event.secondFactor },
                })
                return
              }
              const staff = await staffIdOf(await failedSubject(ctx, event.subjectFrom))
              await recordAuditUnbound(
                {
                  action: 'identity.sign-in-failed',
                  subjectType: 'users',
                  subjectId: staff,
                  actor: null,
                  after: { method: event.method, reason: event.reason },
                },
                // A wrong password and a wrong code are different steps: each is kept (review).
                { onceEvery: FAILED_SIGN_IN_WINDOW_MS, sameAfter: ['method', 'reason'] },
              )
            } catch (error) {
              auditPayload()?.logger.error(
                `audit: sign-in event not written (${(error as Error).name})`,
              )
            }
          }),
        },
      ],
    },
  }
}
