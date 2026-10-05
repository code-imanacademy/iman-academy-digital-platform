// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T18:30Z | Version: 2 (2026-10-05: the client-address header in the base environment, F-028)
// Unit tests of the email channel's rules and the outbox retry schedule (F-026; D-025, D-077,
// R-052; environments.md section 1).
import { describe, expect, it } from 'vitest'

import { parseEnv } from '../system/env'
import {
  classifyError,
  deliveryMode,
  recipientAllowed,
  sendDirect,
  withDirectResult,
} from './mailer'
import { decideAttempt, MAX_ATTEMPTS } from './outbox'
import { renderTemplate } from './templates'

const base = {
  DATABASE_HOST: 'h',
  DATABASE_NAME: 'n',
  DATABASE_USER: 'u',
  DB_APP_PASSWORD: 'x'.repeat(40),
  PAYLOAD_SECRET: 'y'.repeat(40),
  AUTH_SECRET: 'z'.repeat(40),
  SITE_URL_MAIN: 'http://staging.example.test',
  // Production names the proxy's client-address header (F-028); harmless elsewhere.
  IADP_CLIENT_IP_HEADER: 'x-real-ip',
}
const env = (over: Record<string, string>) => parseEnv({ ...base, ...over })

describe('delivery mode and the staging allowlist', () => {
  it('captures in local development and tests, and needs the credential elsewhere', () => {
    expect(deliveryMode(env({ IADP_ENV: 'local' }))).toBe('capture')
    expect(deliveryMode(env({ IADP_ENV: 'test', EMAIL_PROVIDER_CREDENTIAL: 'k' }))).toBe('capture')
    expect(deliveryMode(env({ IADP_ENV: 'staging' }))).toBe('unconfigured')
    expect(deliveryMode(env({ IADP_ENV: 'staging', EMAIL_PROVIDER_CREDENTIAL: 'k' }))).toBe('smtp')
  })

  it('lets staging reach only the listed addresses, and nothing when the list is empty', () => {
    const staging = env({
      IADP_ENV: 'staging',
      EMAIL_ALLOWLIST: ' A@Example.test, b@example.test ',
    })
    expect(recipientAllowed('a@example.test', staging)).toBe(true)
    expect(recipientAllowed('parent@example.org', staging)).toBe(false)
    expect(recipientAllowed('a@example.test', env({ IADP_ENV: 'staging' }))).toBe(false)
    expect(recipientAllowed('anyone@example.org', env({ IADP_ENV: 'production' }))).toBe(true)
  })

  it('classifies errors without keeping their text', () => {
    expect(classifyError({ responseCode: 550, response: 'mailbox x@y unknown' })).toEqual({
      retryable: false,
      errorClass: 'smtp-550',
    })
    expect(classifyError({ responseCode: 421 })).toEqual({
      retryable: true,
      errorClass: 'smtp-421',
    })
    expect(classifyError({ code: 'EAUTH' })).toEqual({ retryable: false, errorClass: 'auth' })
    expect(classifyError({ code: 'ETIMEDOUT' })).toEqual({
      retryable: true,
      errorClass: 'network-etimedout',
    })
  })
})

describe('decideAttempt', () => {
  const now = new Date('2026-09-26T12:00:00Z')
  const retryable = { outcome: 'failed' as const, retryable: true, errorClass: 'network-x' }

  it('retries a passing failure on the schedule, then dead-letters it', () => {
    expect(decideAttempt(retryable, 1, now)).toEqual({
      outcome: 'retry',
      errorClass: 'network-x',
      nextAttemptAt: '2026-09-26T12:01:00.000Z',
    })
    expect(decideAttempt(retryable, 2, now).nextAttemptAt).toBe('2026-09-26T12:05:00.000Z')
    expect(decideAttempt(retryable, MAX_ATTEMPTS, now)).toMatchObject({ outcome: 'dead-lettered' })
  })

  it('dead-letters a permanent failure at once, and records a block as final', () => {
    expect(
      decideAttempt({ outcome: 'failed', retryable: false, errorClass: 'smtp-550' }, 1, now),
    ).toMatchObject({ outcome: 'dead-lettered', errorClass: 'smtp-550' })
    expect(decideAttempt({ outcome: 'blocked', reason: 'not-on-allowlist' }, 1, now)).toMatchObject(
      { outcome: 'blocked', nextAttemptAt: null },
    )
    expect(decideAttempt({ outcome: 'sent' }, 3, now)).toMatchObject({ outcome: 'sent' })
  })
})

describe('templates', () => {
  it('renders plain text with its version', () => {
    const r = renderTemplate('identity.set-password', { link: 'https://x.example.test/r/abc' })
    expect(r.version).toBe(1)
    expect(r.text).toContain('https://x.example.test/r/abc')
    expect(r.text).not.toMatch(/<[a-z]/i)
  })
})

describe('direct sends report to their own call only (review finding 1)', () => {
  it('gives each overlapping call its own result, and nothing to a call that sent nothing', async () => {
    const one = withDirectResult(async () => {
      await new Promise((r) => setTimeout(r, 20))
      await sendDirect({ to: 'one@example.test', subject: 's', text: 't' })
    })
    const none = withDirectResult(async () => {
      await new Promise((r) => setTimeout(r, 10))
    })
    const [a, b] = await Promise.all([one, none])
    expect(a.result).toEqual({ outcome: 'sent' })
    expect(b.result).toBeUndefined()
  })

  it('sends in the background, without reporting, outside an administrator call', async () => {
    await expect(
      sendDirect({ to: 'public@example.test', subject: 's', text: 't' }),
    ).resolves.toBeUndefined()
  })
})
