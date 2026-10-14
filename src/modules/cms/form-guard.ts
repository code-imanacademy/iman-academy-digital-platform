// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-05T09:00Z | Version: 1
// The server's guards on a public form submission (F-028, D-092, AC-039): the bot traps (a hidden
// field a person never fills, and a signed render time) and the keyed hash of the source address
// that the rate limit counts. Server only: it signs with the server's secret.
import { createHmac, timingSafeEqual } from 'node:crypto'

export const MIN_FILL_MS = 3_000
export const MAX_FILL_MS = 24 * 60 * 60 * 1000

const sign = (secret: string, text: string) =>
  createHmac('sha256', secret).update(text).digest('base64url')

/** A token naming the form and the time it was shown, signed so it cannot be forged. */
export function renderToken(secret: string, formId: number | string, now = Date.now()): string {
  const body = `${formId}.${now}`
  return `${body}.${sign(secret, `form-render:${body}`)}`
}

export type TrapResult =
  { ok: true } | { ok: false; reason: 'honeypot' | 'token' | 'too-fast' | 'expired' }

/** Whether a submission passes the traps. A failure is answered like a success (D-092). */
export function checkTraps(
  secret: string,
  input: { formId: number | string; token: unknown; honeypot: unknown },
  now = Date.now(),
): TrapResult {
  if (typeof input.honeypot === 'string' && input.honeypot.trim() !== '')
    return { ok: false, reason: 'honeypot' }
  if (typeof input.token !== 'string') return { ok: false, reason: 'token' }
  const parts = input.token.split('.')
  if (parts.length !== 3) return { ok: false, reason: 'token' }
  const [formId, time, mac] = parts as [string, string, string]
  const expected = Buffer.from(sign(secret, `form-render:${formId}.${time}`))
  const given = Buffer.from(mac)
  if (
    formId !== String(input.formId) ||
    !/^\d+$/.test(time) ||
    given.length !== expected.length ||
    !timingSafeEqual(given, expected)
  )
    return { ok: false, reason: 'token' }
  const age = now - Number(time)
  if (age < MIN_FILL_MS) return { ok: false, reason: 'too-fast' }
  if (age > MAX_FILL_MS) return { ok: false, reason: 'expired' }
  return { ok: true }
}

// --- The source of a submission, for the rate limit (AC-039). ---

export type ClientAddressHeader = 'none' | 'x-real-ip' | 'x-forwarded-for'

/**
 * The visitor's address, read only from the header the environment names (IADP_CLIENT_IP_HEADER):
 * one the proxy in front overwrites on every request, so a visitor cannot choose it. For
 * X-Forwarded-For, the last entry, the one that proxy added. With 'none', or the header missing,
 * every request shares one source: the limit then holds for everyone together, never for nobody
 * (review of 2026-10-05, finding 1).
 */
export function sourceAddress(
  headers: { get(name: string): string | null },
  header: ClientAddressHeader,
): string {
  if (header === 'none') return 'unknown'
  const value = headers.get(header)
  const address =
    header === 'x-real-ip'
      ? value?.trim()
      : value
          ?.split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .at(-1)
  return address || 'unknown'
}

/** A keyed hash of the address: the same source gives the same hash; the address is never kept. */
export const sourceHash = (secret: string, address: string) =>
  createHmac('sha256', secret).update(`form-source:${address}`).digest('hex')

/** The limit's window. */
export const RATE_WINDOW_MS = 60 * 60 * 1000
