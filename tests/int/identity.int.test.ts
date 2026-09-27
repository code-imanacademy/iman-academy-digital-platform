// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:30Z | Version: 4 (2026-09-27T11:35Z: a failed creation does not block a retry)
// Integration tests of staff sign-in against the local database (F-021). Proves assumption A-040
// (the Better Auth to Payload bridge) and the backup-code half of A-043, and covers AC-025,
// AC-026, AC-027 and AC-187 at the service level. Every account here is synthetic (R-041).
import { createHmac, randomUUID } from 'node:crypto'

import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

type Auth = import('../../src/modules/identity/auth').Auth

let payload: Payload
let auth: Auth
let localMessages: typeof import('../../src/modules/identity/local-mailbox').localMessages
let resetSecondFactor: typeof import('../../src/modules/identity/accounts').resetSecondFactor

const password = 'correct horse battery staple'

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  auth = (await import('../../src/modules/identity/auth')).getAuth()
  localMessages = (await import('../../src/modules/identity/local-mailbox')).localMessages
  resetSecondFactor = (await import('../../src/modules/identity/accounts')).resetSecondFactor
})

afterAll(async () => {
  await payload?.destroy()
})

/** RFC 6238 authenticator code for a base32 secret, as a phone app computes it. */
function totp(base32Secret: string, at = Date.now()): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let bits = ''
  for (const c of base32Secret.replace(/=+$/, '').toUpperCase()) {
    bits += alphabet.indexOf(c).toString(2).padStart(5, '0')
  }
  const key = Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)))
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(Math.floor(at / 1000 / 30)))
  const mac = createHmac('sha1', key).update(counter).digest()
  const offset = mac[mac.length - 1]! & 0xf
  const code = (mac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000
  return code.toString().padStart(6, '0')
}

/** Turns the Set-Cookie headers of a response into a Cookie request header. */
function cookieFrom(response: Response, previous = ''): Headers {
  const jar = new Map(
    previous
      .split('; ')
      .filter(Boolean)
      .map((c) => c.split('=') as [string, string]),
  )
  for (const line of response.headers.getSetCookie()) {
    const [pair] = line.split(';')
    const [name, ...rest] = pair!.split('=')
    const value = rest.join('=')
    if (value === '' || /max-age=0/i.test(line)) jar.delete(name!)
    else jar.set(name!, value)
  }
  return new Headers({ cookie: [...jar].map(([k, v]) => `${k}=${v}`).join('; ') })
}

/**
 * A synthetic staff account. By default it holds the publisher role, which is privileged (A-006),
 * so the second-factor rules apply to it.
 */
async function createStaff(
  signInMethod: 'password' | 'google' = 'password',
  roleKey = 'publisher',
) {
  const email = `staff-${randomUUID()}@example.test`
  const role = await payload.find({
    collection: 'roles',
    where: { key: { equals: roleKey } },
    limit: 1,
    overrideAccess: true,
  })
  const user = await payload.create({
    collection: 'users',
    data: {
      email,
      name: 'Synthetic Staff',
      signInMethod,
      status: 'active',
      roles: [{ role: role.docs[0]!.id }],
    },
    overrideAccess: true,
  })
  return { email, user }
}

async function setPasswordFromLink(email: string) {
  const message = [...localMessages()].reverse().find((m) => m.to === email)
  expect(message, 'a set-password link was sent').toBeDefined()
  const token = new URL(message!.link!).pathname.split('/').pop()!
  await auth.api.resetPassword({ body: { newPassword: password, token } })
}

async function signIn(email: string) {
  return auth.api.signInEmail({ body: { email, password }, asResponse: true })
}

async function payloadUser(headers: Headers) {
  return (await payload.auth({ headers })).user
}

/** A staff member who set a password and enrolled an authenticator. Returns a verified session. */
async function enrolledStaff() {
  const { email, user } = await createStaff()
  await setPasswordFromLink(email)
  let headers = cookieFrom(await signIn(email))
  const enable = await auth.api.enableTwoFactor({ body: { password }, headers })
  if (!('totpURI' in enable)) throw new Error('expected authenticator enrolment')
  const secret = new URL(enable.totpURI).searchParams.get('secret')!
  const confirm = await auth.api.verifyTOTP({
    body: { code: totp(secret) },
    headers,
    asResponse: true,
  })
  expect(confirm.status).toBe(200)
  headers = cookieFrom(confirm, headers.get('cookie')!)
  return { email, user, secret, backupCodes: enable.backupCodes, headers }
}

describe('staff accounts (AC-025)', () => {
  it('an administrator-created account receives a set-password link and can sign in', async () => {
    const { email, user } = await createStaff()
    expect(user.authUserId).toBeTruthy()
    await setPasswordFromLink(email)
    const response = await signIn(email)
    expect(response.status).toBe(200)
  })

  it('refuses self sign-up', async () => {
    await expect(
      auth.api.signUpEmail({
        body: { email: `self-${randomUUID()}@example.test`, password, name: 'Nobody' },
      }),
    ).rejects.toThrow()
  })

  it('a creation that failed after the identity was made does not block a retry (2026-09-27)', async () => {
    // What a failed creation leaves: an identity with no staff record (staging, set-password
    // email refused by the allowlist).
    const { provisionAuthUser } = await import('../../src/modules/identity/accounts')
    const email = `retry-${randomUUID()}@example.test`
    const orphan = await provisionAuthUser({
      email,
      name: 'Left Behind',
      signInMethod: 'password',
      isLinked: async () => false,
    })
    const retried = await payload.create({
      collection: 'users',
      data: { email, name: 'Synthetic Staff', signInMethod: 'password', status: 'active' },
      overrideAccess: true,
    })
    expect(retried.authUserId).toBe(orphan)
    await setPasswordFromLink(email)
    expect((await signIn(email)).status).toBe(200)
    // An identity a staff record links to is still refused.
    await expect(
      payload.create({
        collection: 'users',
        data: { email, name: 'Duplicate', signInMethod: 'password', status: 'active' },
        overrideAccess: true,
      }),
    ).rejects.toThrow()
  })

  it('a re-used identity keeps no sign-in account, second factor or session it gained meanwhile', async () => {
    const { provisionAuthUser } = await import('../../src/modules/identity/accounts')
    const email = `adopt-${randomUUID()}@example.test`
    const orphan = await provisionAuthUser({
      email,
      name: 'Left Behind',
      signInMethod: 'password',
      isLinked: async () => false,
    })
    // Whatever someone could have attached to it before the retry.
    const ctx = await auth.$context
    await ctx.internalAdapter.linkAccount({
      userId: orphan,
      providerId: 'credential',
      accountId: orphan,
      password: await ctx.password.hash('planted password 12345'),
    })
    await ctx.internalAdapter.createSession(orphan)
    await ctx.adapter.create({
      model: 'twoFactor',
      data: { userId: orphan, secret: 'planted', backupCodes: 'planted' },
    })
    await ctx.internalAdapter.updateUser(orphan, { twoFactorEnabled: true })

    await payload.create({
      collection: 'users',
      data: { email, name: 'Synthetic Staff', signInMethod: 'password', status: 'active' },
      overrideAccess: true,
    })
    const where = [{ field: 'userId', value: orphan }]
    expect(await ctx.adapter.findMany({ model: 'account', where })).toHaveLength(0)
    expect(await ctx.adapter.findMany({ model: 'twoFactor', where })).toHaveLength(0)
    expect(await ctx.internalAdapter.listSessions(orphan)).toHaveLength(0)
    const adopted = (await ctx.internalAdapter.findUserById(orphan)) as {
      twoFactorEnabled?: boolean
    }
    expect(adopted?.twoFactorEnabled).toBeFalsy()
    await expect(
      auth.api.signInEmail({ body: { email, password: 'planted password 12345' } }),
    ).rejects.toThrow()
  })

  it('sends no set-password link to a Google Workspace account', async () => {
    const before = localMessages().length
    await createStaff('google')
    expect(localMessages().length).toBe(before)
  })
})

describe('second factor (AC-026, R-306)', () => {
  it('a contributor, who is not privileged, needs no second factor (A-006)', async () => {
    const { email } = await createStaff('password', 'content-contributor')
    await setPasswordFromLink(email)
    const headers = cookieFrom(await signIn(email))
    expect((await payloadUser(headers))?.email).toBe(email)
  })

  it('a signed-in user with no second factor gets no admin access until they enrol', async () => {
    const { email } = await createStaff()
    await setPasswordFromLink(email)
    const headers = cookieFrom(await signIn(email))
    expect((await auth.api.getSession({ headers }))?.user.email).toBe(email)
    expect(await payloadUser(headers)).toBeNull()
  })

  it('enrolling and confirming an authenticator grants access on that session', async () => {
    const { email, headers } = await enrolledStaff()
    expect((await payloadUser(headers))?.email).toBe(email)
  })

  it('a password sign-in of an enrolled user issues no session before the code', async () => {
    const { email } = await enrolledStaff()
    const response = await signIn(email)
    const body = (await response.json()) as { twoFactorRedirect?: boolean }
    expect(body.twoFactorRedirect).toBe(true)
    const headers = cookieFrom(response)
    expect(await auth.api.getSession({ headers })).toBeNull()
    expect(await payloadUser(headers)).toBeNull()
  })

  it('the authenticator code completes the sign-in', async () => {
    const { email, secret } = await enrolledStaff()
    const challenge = cookieFrom(await signIn(email))
    const verified = await auth.api.verifyTOTP({
      body: { code: totp(secret) },
      headers: challenge,
      asResponse: true,
    })
    expect(verified.status).toBe(200)
    const headers = cookieFrom(verified, challenge.get('cookie')!)
    expect((await payloadUser(headers))?.email).toBe(email)
  })

  it('a wrong code does not complete the sign-in', async () => {
    const { email } = await enrolledStaff()
    const challenge = cookieFrom(await signIn(email))
    await expect(
      auth.api.verifyTOTP({ body: { code: '000000' }, headers: challenge }),
    ).rejects.toThrow()
  })

  it('a backup code completes the sign-in once (A-043)', async () => {
    const { email, backupCodes } = await enrolledStaff()
    const code = backupCodes[0]!
    const challenge = cookieFrom(await signIn(email))
    const verified = await auth.api.verifyBackupCode({
      body: { code },
      headers: challenge,
      asResponse: true,
    })
    expect(verified.status).toBe(200)
    const headers = cookieFrom(verified, challenge.get('cookie')!)
    expect((await payloadUser(headers))?.email).toBe(email)

    const again = cookieFrom(await signIn(email))
    await expect(auth.api.verifyBackupCode({ body: { code }, headers: again })).rejects.toThrow()
  })

  it('a session created without the challenge, as Google sign-in does, must step up', async () => {
    const { user, secret } = await enrolledStaff()
    const ctx = await auth.$context
    const session = await ctx.internalAdapter.createSession(user.authUserId!, false)
    const signed = await signCookie(session.token)
    const headers = new Headers({ cookie: `iadp.session_token=${signed}` })
    expect(await auth.api.getSession({ headers })).not.toBeNull()
    expect(await payloadUser(headers)).toBeNull()

    await auth.api.verifyTOTP({ body: { code: totp(secret) }, headers })
    expect((await payloadUser(headers))?.email).toBe(user.email)
  })

  it('refuses "trust this device", which would skip later challenges', async () => {
    const { email, secret } = await enrolledStaff()
    const challenge = cookieFrom(await signIn(email))
    await expect(
      auth.api.verifyTOTP({ body: { code: totp(secret), trustDevice: true }, headers: challenge }),
    ).rejects.toThrow()
  })

  it('refuses self-service removal of the second factor (D-034)', async () => {
    const { headers } = await enrolledStaff()
    await expect(auth.api.disableTwoFactor({ body: { password }, headers })).rejects.toThrow()
  })

  it('an administrator reset removes the second factor and ends the sessions', async () => {
    const { user, headers } = await enrolledStaff()
    await resetSecondFactor(user.authUserId!)
    expect(await auth.api.getSession({ headers })).toBeNull()
    const ctx = await auth.$context
    const authUser = (await ctx.internalAdapter.findUserById(user.authUserId!)) as {
      twoFactorEnabled?: boolean
    } | null
    expect(authUser?.twoFactorEnabled).toBe(false)
  })
})

describe('suspension (AC-027, R-043)', () => {
  it("suspending an account refuses the person's next request and ends their sessions", async () => {
    const { user, headers } = await enrolledStaff()
    expect(await payloadUser(headers)).not.toBeNull()
    await payload.update({
      collection: 'users',
      id: user.id,
      data: { status: 'suspended' },
      overrideAccess: true,
    })
    expect(await payloadUser(headers)).toBeNull()
    expect(await auth.api.getSession({ headers })).toBeNull()
  })
})

describe('one sign-in method per account (review RV-1, D-034)', () => {
  it('a password account never gains a Google sign-in, even with a matching email', async () => {
    const { user } = await createStaff('password')
    const ctx = await auth.$context
    await expect(
      ctx.internalAdapter.linkAccount({
        userId: user.authUserId!,
        providerId: 'google',
        accountId: `google-subject-${randomUUID()}`,
      }),
    ).rejects.toThrow()
    const accounts = await ctx.internalAdapter.findAccounts(user.authUserId!)
    expect(accounts.some((a) => a.providerId === 'google')).toBe(false)
  })

  it('a Google account never gains a password', async () => {
    const { user } = await createStaff('google')
    const ctx = await auth.$context
    await expect(
      ctx.internalAdapter.linkAccount({
        userId: user.authUserId!,
        providerId: 'credential',
        accountId: user.authUserId!,
        password: 'not-allowed-here',
      }),
    ).rejects.toThrow()
  })

  it('a reset request for a Google account sends nothing', async () => {
    const { email } = await createStaff('google')
    const before = localMessages().length
    await auth.api.requestPasswordReset({ body: { email, redirectTo: '/staff/reset-password' } })
    expect(localMessages().length).toBe(before)
  })

  it('switching an account to Google removes its password and ends its sessions', async () => {
    const { user, headers } = await enrolledStaff()
    await payload.update({
      collection: 'users',
      id: user.id,
      data: { signInMethod: 'google' },
      overrideAccess: true,
    })
    const ctx = await auth.$context
    const accounts = await ctx.internalAdapter.findAccounts(user.authUserId!)
    expect(accounts.some((a) => a.providerId === 'credential')).toBe(false)
    expect(await auth.api.getSession({ headers })).toBeNull()
  })
})

describe('step-up limits (review RV-4, RV-5, RV-8)', () => {
  async function sessionWithoutSecondFactor(authUserId: string) {
    const ctx = await auth.$context
    const session = await ctx.internalAdapter.createSession(authUserId, false)
    return {
      session,
      headers: new Headers({ cookie: `iadp.session_token=${await signCookie(session.token)}` }),
    }
  }

  it('pauses step-up after too many wrong codes, even for the right one', async () => {
    const { STEP_UP_MAX_FAILURES } = await import('../../src/modules/identity/auth')
    const { user, secret } = await enrolledStaff()
    const { headers } = await sessionWithoutSecondFactor(user.authUserId!)
    for (let i = 0; i < STEP_UP_MAX_FAILURES; i++) {
      await expect(auth.api.verifyTOTP({ body: { code: '000000' }, headers })).rejects.toThrow()
    }
    await expect(auth.api.verifyTOTP({ body: { code: totp(secret) }, headers })).rejects.toThrow(
      /Too many wrong codes/,
    )
    expect(await payloadUser(headers)).toBeNull()
  })

  it('an expired second-factor check is renewed by a fresh code on the same session', async () => {
    const { PRIVILEGED_SESSION_MAX_AGE_MS } = await import('../../src/modules/identity/policy')
    const { user, secret } = await enrolledStaff()
    const { session, headers } = await sessionWithoutSecondFactor(user.authUserId!)
    const ctx = await auth.$context
    await ctx.internalAdapter.updateSession(session.token, {
      secondFactorAt: new Date(Date.now() - PRIVILEGED_SESSION_MAX_AGE_MS - 60_000),
    })
    expect(await payloadUser(headers)).toBeNull()
    await auth.api.verifyTOTP({ body: { code: totp(secret) }, headers })
    expect((await payloadUser(headers))?.email).toBe(user.email)
  })

  it('email and text-message codes are closed', async () => {
    const { user } = await enrolledStaff()
    const { headers } = await sessionWithoutSecondFactor(user.authUserId!)
    await expect(auth.api.sendTwoFactorOTP({ headers })).rejects.toThrow()
    await expect(
      auth.api.verifyTwoFactorOTP({ body: { code: '123456' }, headers }),
    ).rejects.toThrow()
  })
})

describe("Payload's own login is off (AC-187)", () => {
  it('the built-in login issues no session', async () => {
    const { email } = await enrolledStaff()
    await expect(
      payload.login({ collection: 'users', data: { email, password } }),
    ).rejects.toThrow()
  })

  it('the built-in forgot-password sends nothing', async () => {
    const { email } = await enrolledStaff()
    const before = localMessages().length
    await expect(
      payload.forgotPassword({ collection: 'users', data: { email }, disableEmail: false }),
    ).rejects.toThrow()
    expect(localMessages().length).toBe(before)
  })
})

/** Signs a session token the way Better Auth's cookie does (HMAC-SHA256, base64). */
async function signCookie(token: string): Promise<string> {
  const secret = process.env.AUTH_SECRET!
  const signature = createHmac('sha256', secret).update(token).digest('base64')
  return encodeURIComponent(`${token}.${signature}`)
}

describe('sign-in in the audit log (F-027, R-087)', () => {
  const events = async (action: string, staffId: number | null) =>
    (
      await payload.find({
        collection: 'audit-events',
        where: {
          and: [
            { action: { equals: action } },
            staffId == null
              ? { subjectId: { exists: false } }
              : { subjectId: { equals: String(staffId) } },
          ],
        },
        sort: 'occurredAt',
        depth: 0,
        pagination: false,
        overrideAccess: true,
      })
    ).docs

  it('a password sign-in without a second factor is recorded, attributed to the person', async () => {
    const { email, user } = await createStaff('password', 'content-contributor')
    await setPasswordFromLink(email)
    expect((await signIn(email)).status).toBe(200)
    const [event] = await events('identity.sign-in', user.id)
    expect(event).toMatchObject({
      actor: user.id,
      actorLabel: `staff:${user.id}`,
      after: { method: 'password', secondFactor: false },
    })
  })

  it('an enrolled person is recorded once the code completes the sign-in, not before', async () => {
    const { email, user, secret } = await enrolledStaff()
    const before = (await events('identity.sign-in', user.id)).length
    const challenge = cookieFrom(await signIn(email))
    expect((await events('identity.sign-in', user.id)).length).toBe(before)
    await auth.api.verifyTOTP({ body: { code: totp(secret) }, headers: challenge })
    const after = await events('identity.sign-in', user.id)
    expect(after.length).toBe(before + 1)
    expect(after.at(-1)?.after).toEqual({ method: 'password', secondFactor: true })
  })

  it('a step-up on an existing session is not recorded as a sign-in', async () => {
    const { user, secret, headers } = await enrolledStaff()
    const before = (await events('identity.sign-in', user.id)).length
    await auth.api.verifyTOTP({ body: { code: totp(secret, Date.now() + 30_000) }, headers })
    expect((await events('identity.sign-in', user.id)).length).toBe(before)
  })

  it('a wrong password is recorded against the account, without the address or the password', async () => {
    const { email, user } = await createStaff('password', 'content-contributor')
    await setPasswordFromLink(email)
    await expect(
      auth.api.signInEmail({ body: { email, password: 'not the right password' } }),
    ).rejects.toThrow()
    const [event] = await events('identity.sign-in-failed', user.id)
    expect(event).toMatchObject({
      actor: null,
      actorLabel: 'system',
      after: { method: 'password', reason: 'invalid-credentials' },
    })
    expect(JSON.stringify(event)).not.toContain(email)
    expect(JSON.stringify(event)).not.toContain('not the right password')
  })

  it('repeated failures on one account within a minute are recorded once', async () => {
    const { email, user } = await createStaff('password', 'content-contributor')
    await setPasswordFromLink(email)
    for (let i = 0; i < 3; i++) {
      await expect(
        auth.api.signInEmail({ body: { email, password: `wrong password ${i}` } }),
      ).rejects.toThrow()
    }
    expect(await events('identity.sign-in-failed', user.id)).toHaveLength(1)
  })

  it('an unknown address is recorded with no subject and without the address', async () => {
    const email = `nobody-${randomUUID()}@example.test`
    await expect(
      auth.api.signInEmail({ body: { email, password: 'whatever it may be' } }),
    ).rejects.toThrow()
    const recent = await events('identity.sign-in-failed', null)
    expect(recent.length).toBeGreaterThanOrEqual(1)
    expect(recent.map((e) => JSON.stringify(e)).join()).not.toContain(email)
  })

  it('a wrong password and then a wrong code within the minute are both recorded', async () => {
    const { email, user } = await enrolledStaff()
    await expect(
      auth.api.signInEmail({ body: { email, password: 'not the right password' } }),
    ).rejects.toThrow()
    const challenge = cookieFrom(await signIn(email))
    await expect(
      auth.api.verifyTOTP({ body: { code: '000000' }, headers: challenge }),
    ).rejects.toThrow()
    const reasons = (await events('identity.sign-in-failed', user.id)).map(
      (e) => (e.after as { reason?: string }).reason,
    )
    expect(reasons.sort()).toEqual(['invalid-credentials', 'wrong-code'])
  })

  it('a wrong code at the sign-in challenge is recorded against the account', async () => {
    const { email, user } = await enrolledStaff()
    const challenge = cookieFrom(await signIn(email))
    await expect(
      auth.api.verifyTOTP({ body: { code: '000000' }, headers: challenge }),
    ).rejects.toThrow()
    const [event] = await events('identity.sign-in-failed', user.id)
    expect(event?.after).toEqual({ method: 'password', reason: 'wrong-code' })
  })
})
