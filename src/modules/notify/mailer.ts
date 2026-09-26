// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T18:30Z | Version: 1
// The email channel (F-026; D-025, D-063, D-072, D-077). One place decides how a message leaves:
//   capture       local development and tests: kept in this process, never delivered
//   smtp          staging and production with the credential set: sent through Payload's SMTP
//                 adapter as no-reply@iman.academy
//   unconfigured  staging or production without the credential: nothing is sent, visibly
// On staging only the addresses in EMAIL_ALLOWLIST are reachable (environments.md section 1);
// any other recipient is blocked, never silently dropped. Message text is never logged.
import type { Payload } from 'payload'

import { sendLocalMessage } from '../identity/local-mailbox'
import { getEnv, type Env } from '../system/env'

export type DeliveryMode = 'capture' | 'smtp' | 'unconfigured'

export type SendResult =
  | { outcome: 'sent' }
  | { outcome: 'blocked'; reason: 'not-on-allowlist' }
  | { outcome: 'failed'; retryable: boolean; errorClass: string }

export interface OutgoingEmail {
  to: string
  subject: string
  text: string
  /** A link the message carries, kept by the local capture for tests. */
  link?: string
}

let registered: Payload | undefined

/** Called once at start-up, so code outside a Payload request (Better Auth) can send. */
export function registerMailer(payload: Payload): void {
  registered = payload
}

export function deliveryMode(env: Env = getEnv()): DeliveryMode {
  if (env.IADP_ENV === 'local' || env.IADP_ENV === 'test') return 'capture'
  return env.EMAIL_PROVIDER_CREDENTIAL ? 'smtp' : 'unconfigured'
}

/** Whether mail may reach this address here. Only staging restricts (fail closed when empty). */
export function recipientAllowed(to: string, env: Env = getEnv()): boolean {
  if (env.IADP_ENV !== 'staging') return true
  const allowed = (env.EMAIL_ALLOWLIST ?? '')
    .split(',')
    .map((a) => a.trim().toLowerCase())
    .filter(Boolean)
  return allowed.includes(to.trim().toLowerCase())
}

/** Sorts a sending error into a class that says whether trying again can help. Never its text. */
export function classifyError(error: unknown): { retryable: boolean; errorClass: string } {
  const e = error as { code?: string; responseCode?: number } | null
  if (e?.responseCode && e.responseCode >= 500 && e.responseCode < 600) {
    return { retryable: false, errorClass: `smtp-${e.responseCode}` }
  }
  if (e?.responseCode) return { retryable: true, errorClass: `smtp-${e.responseCode}` }
  if (e?.code === 'EAUTH') return { retryable: false, errorClass: 'auth' }
  if (e?.code) return { retryable: true, errorClass: `network-${String(e.code).toLowerCase()}` }
  return { retryable: true, errorClass: 'unknown' }
}

export async function sendEmail(message: OutgoingEmail): Promise<SendResult> {
  const env = getEnv()
  if (!recipientAllowed(message.to, env)) return { outcome: 'blocked', reason: 'not-on-allowlist' }
  const mode = deliveryMode(env)
  if (mode === 'capture') {
    sendLocalMessage(message)
    return { outcome: 'sent' }
  }
  if (mode === 'unconfigured' || !registered) {
    return { outcome: 'failed', retryable: true, errorClass: 'no-provider' }
  }
  try {
    await registered.sendEmail({ to: message.to, subject: message.subject, text: message.text })
    return { outcome: 'sent' }
  } catch (error) {
    return { outcome: 'failed', ...classifyError(error) }
  }
}

/**
 * The last direct send per address in this process. A callback that must not reveal whether an
 * account exists (Better Auth's password reset) records its result here instead of throwing; the
 * administrator's own call reads it back and reports a failure (src/modules/identity/accounts.ts).
 */
const lastDirect = new Map<string, SendResult>()

export function recordDirectResult(to: string, result: SendResult): void {
  lastDirect.set(to.trim().toLowerCase(), result)
}

export function takeDirectResult(to: string): SendResult | undefined {
  const key = to.trim().toLowerCase()
  const result = lastDirect.get(key)
  lastDirect.delete(key)
  return result
}
