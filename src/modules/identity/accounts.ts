// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:15Z | Version: 4 (2026-09-27T14:00Z: a re-used identity starts from nothing, review finding 1)
// Staff account operations on the identity side (F-021, D-034, D-046). Called by the users
// collection's hooks and by the administrator scripts, never from the browser.
import { withDirectResult } from '../notify/mailer'
import { getAuth } from './auth'
import { providerForSignInMethod, type SignInMethod } from './policy'

/**
 * Creates the Better Auth user behind a new staff account. Returns its id. The identity lives in its
 * own store, outside Payload's transaction, so a staff creation that fails after this step (the
 * set-password email refused, the database refusing the record) leaves the identity behind with no
 * staff record. Such an identity is re-used by the next attempt instead of blocking it. One that a
 * staff record links to is refused.
 */
export async function provisionAuthUser(input: {
  email: string
  name: string
  signInMethod: SignInMethod
  /** Whether a staff record already links to this identity id. */
  isLinked: (authUserId: string) => Promise<boolean>
}): Promise<string> {
  const ctx = await getAuth().$context
  const email = input.email.trim().toLowerCase()
  const existing = await ctx.internalAdapter.findUserByEmail(email, { includeAccounts: false })
  if (existing) {
    if (await input.isLinked(existing.user.id)) {
      throw new Error('A sign-in account with this email address already exists.')
    }
    // Left by a failed creation: take it over with this attempt's details, from nothing. The
    // identity could be signed in to meanwhile (a Google account of that address), so every
    // sign-in account of any kind, every second factor and every session it gained is removed:
    // the person sets a password or links Google, and enrols, afresh (review of 2026-09-27,
    // finding 1).
    const id = existing.user.id
    await ctx.adapter.deleteMany({ model: 'account', where: [{ field: 'userId', value: id }] })
    await ctx.adapter.deleteMany({ model: 'twoFactor', where: [{ field: 'userId', value: id }] })
    await ctx.internalAdapter.updateUser(id, {
      name: input.name,
      emailVerified: true,
      signInMethod: input.signInMethod,
      twoFactorEnabled: false,
    })
    await ctx.internalAdapter.deleteUserSessions(id)
    return id
  }
  const user = await ctx.internalAdapter.createUser(
    {
      email,
      name: input.name,
      // The address is the one an administrator entered for a member of staff (AC-025).
      emailVerified: true,
      signInMethod: input.signInMethod,
    },
    { method: 'admin' },
  )
  return user.id
}

export async function updateAuthUserEmail(authUserId: string, email: string): Promise<void> {
  const ctx = await getAuth().$context
  await ctx.internalAdapter.updateUser(authUserId, { email: email.trim().toLowerCase() })
}

/**
 * Changes how a person signs in. Their sign-in accounts of the other method are removed and their
 * sessions end, so the old method stops working at once (D-034: one sign-in path per account).
 */
export async function setSignInMethod(authUserId: string, method: SignInMethod): Promise<void> {
  const ctx = await getAuth().$context
  await ctx.internalAdapter.updateUser(authUserId, { signInMethod: method })
  const keep = providerForSignInMethod(method)
  for (const account of await ctx.internalAdapter.findAccounts(authUserId)) {
    if (account.providerId !== keep) await ctx.internalAdapter.deleteAccount(account.id)
  }
  await ctx.internalAdapter.deleteUserSessions(authUserId)
}

/** Sends the single-use, expiring link with which a new or locked-out person sets a password. */
export async function sendSetPasswordLink(email: string): Promise<void> {
  const auth = getAuth()
  const ctx = await auth.$context
  const { result } = await withDirectResult(() =>
    auth.api.requestPasswordReset({
      body: {
        email,
        redirectTo: `${ctx.baseURL.replace(/\/api\/auth$/, '')}/staff/reset-password`,
      },
    }),
  )
  // The administrator is told when the link did not leave (F-026): an address off the staging
  // allowlist, or no mail credential. The message is never stored, so it cannot be resent later.
  if (result && result.outcome !== 'sent') {
    throw new Error(
      result.outcome === 'blocked'
        ? 'The set-password email was not sent: the address is not on the staging allowlist (EMAIL_ALLOWLIST).'
        : `The set-password email was not sent (${result.errorClass}). Send the link again once mail works.`,
    )
  }
}

/** Ends every session of one account at once (D-046). The next request of each is refused. */
export async function endAllSessions(authUserId: string): Promise<void> {
  const ctx = await getAuth().$context
  await ctx.internalAdapter.deleteUserSessions(authUserId)
}

/**
 * Removes a person's second factor so they can enrol again, and ends their sessions (D-034).
 * Only a system administrator may call this. The second administrator's approval for privileged
 * accounts and the audit event (AC-186) arrive with the audit log in slice S2 (F-027).
 */
export async function resetSecondFactor(authUserId: string): Promise<void> {
  const ctx = await getAuth().$context
  await ctx.adapter.deleteMany({
    model: 'twoFactor',
    where: [{ field: 'userId', value: authUserId }],
  })
  await ctx.internalAdapter.updateUser(authUserId, { twoFactorEnabled: false })
  await ctx.internalAdapter.deleteUserSessions(authUserId)
}
