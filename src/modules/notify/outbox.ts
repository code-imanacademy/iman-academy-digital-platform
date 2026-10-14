// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T18:30Z | Version: 1
// The outbox (F-026; D-025, MG-008, R-052, R-054). A module that must notify someone calls
// enqueueEmail inside its own transaction, so the message exists exactly when the change does.
// The worker (src/scripts/worker.ts) calls deliverDue, which sends each due message through the
// email channel and records every attempt. Both tables only gain rows (D-049): a message's state
// is its latest attempt. Failures stay visible to administrators as dead-lettered attempts, never
// silently dropped. Messages carrying a credential never come here (identity sends them directly).
import type { Payload, PayloadRequest } from 'payload'

import { sendEmail, type SendResult } from './mailer'
import { renderTemplate, type TemplateData, type TemplateKey } from './templates'

export const OUTBOX_MESSAGES = 'outbox-messages'
export const OUTBOX_ATTEMPTS = 'outbox-attempts'

/** Minutes to wait before each retry; after the last, the message is dead-lettered. */
export const RETRY_DELAYS_MINUTES = [1, 5, 30, 120, 360] as const
export const MAX_ATTEMPTS = RETRY_DELAYS_MINUTES.length + 1

export type AttemptOutcome = 'sent' | 'retry' | 'blocked' | 'dead-lettered'

/** What an attempt's result means for the message. Pure. */
export function decideAttempt(
  result: SendResult,
  attemptNumber: number,
  now: Date,
): { outcome: AttemptOutcome; errorClass: string | null; nextAttemptAt: string | null } {
  if (result.outcome === 'sent') return { outcome: 'sent', errorClass: null, nextAttemptAt: null }
  if (result.outcome === 'blocked') {
    return { outcome: 'blocked', errorClass: result.reason, nextAttemptAt: null }
  }
  if (!result.retryable || attemptNumber >= MAX_ATTEMPTS) {
    return { outcome: 'dead-lettered', errorClass: result.errorClass, nextAttemptAt: null }
  }
  const delay = RETRY_DELAYS_MINUTES[attemptNumber - 1]!
  return {
    outcome: 'retry',
    errorClass: result.errorClass,
    nextAttemptAt: new Date(now.getTime() + delay * 60_000).toISOString(),
  }
}

/**
 * Stores a message for delivery in the caller's transaction and says whether it was new. The
 * idempotency key makes a repeat of the same event a no-op (for example "workflow.review-requested:pages:12:event:40:user:7").
 */
export async function enqueueEmail<K extends TemplateKey>(
  req: PayloadRequest,
  input: { to: string; template: K; data: TemplateData<K>; idempotencyKey: string },
): Promise<boolean> {
  const existing = await req.payload.find({
    collection: OUTBOX_MESSAGES,
    where: { idempotencyKey: { equals: input.idempotencyKey } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  if (existing.docs.length > 0) return false
  const rendered = renderTemplate(input.template, input.data)
  await req.payload.create({
    collection: OUTBOX_MESSAGES,
    data: {
      idempotencyKey: input.idempotencyKey,
      channel: 'email',
      recipient: input.to,
      template: input.template,
      templateVersion: rendered.version,
      subject: rendered.subject,
      body: rendered.text,
    },
    overrideAccess: true,
    req,
  })
  return true
}

interface Pool {
  connect: () => Promise<{
    query: (text: string, values?: unknown[]) => Promise<{ rows: Array<Record<string, unknown>> }>
    release: () => void
  }>
}

/** One lock for the whole outbox: a second worker skips its round instead of sending twice. */
const OUTBOX_LOCK = 'SELECT pg_try_advisory_lock(hashtext($1)) AS got'
const OUTBOX_UNLOCK = 'SELECT pg_advisory_unlock(hashtext($1))'

/**
 * The due messages, oldest first: those with no attempt yet, and those whose latest attempt is a
 * retry whose time has come. Decided by each message's latest attempt in one indexed query, so
 * neither finished history nor retries still waiting ever fill a round (review of 2026-09-26,
 * findings 4 and 5).
 */
const DUE_MESSAGES = `
  SELECT m.id, m.recipient, m.subject, m.body, COALESCE(last.attempt, 0) AS last_attempt
  FROM outbox_messages m
  LEFT JOIN LATERAL (
    SELECT a.attempt, a.outcome, a.next_attempt_at
    FROM outbox_attempts a
    WHERE a.message_id = m.id
    ORDER BY a.attempt DESC
    LIMIT 1
  ) last ON true
  WHERE last.outcome IS NULL OR (last.outcome = 'retry' AND last.next_attempt_at <= $1)
  ORDER BY m.created_at, m.id
  LIMIT $2`

/**
 * Sends every due message once and records each attempt. Returns counts by outcome, or null when
 * another worker holds the outbox this round. Delivery is at least once: if the process stops
 * between a send and its attempt record, the next round sends that message again. A rare
 * duplicate notification is accepted; a lost one is not (D-025, R-052).
 */
export async function deliverDue(
  payload: Payload,
  options: { now?: Date; send?: typeof sendEmail; limit?: number } = {},
): Promise<Record<AttemptOutcome, number> | null> {
  const now = options.now ?? new Date()
  const send = options.send ?? sendEmail
  const counts: Record<AttemptOutcome, number> = {
    sent: 0,
    retry: 0,
    blocked: 0,
    'dead-lettered': 0,
  }
  const pool = (payload.db as unknown as { pool?: Pool }).pool
  if (!pool) throw new Error('The outbox needs the PostgreSQL adapter.')
  const client = await pool.connect()
  try {
    const lock = await client.query(OUTBOX_LOCK, ['iadp-outbox'])
    if (!lock.rows[0]?.got) return null
    try {
      const due = await client.query(DUE_MESSAGES, [now.toISOString(), options.limit ?? 50])
      for (const row of due.rows) {
        const attemptNumber = Number(row.last_attempt) + 1
        const result = await send({
          to: String(row.recipient),
          subject: String(row.subject),
          text: String(row.body),
        })
        const decision = decideAttempt(result, attemptNumber, now)
        await payload.create({
          collection: OUTBOX_ATTEMPTS,
          data: {
            message: Number(row.id),
            attempt: attemptNumber,
            outcome: decision.outcome,
            errorClass: decision.errorClass,
            nextAttemptAt: decision.nextAttemptAt,
            occurredAt: now.toISOString(),
          },
          overrideAccess: true,
        })
        counts[decision.outcome]++
      }
    } finally {
      await client.query(OUTBOX_UNLOCK, ['iadp-outbox'])
    }
  } finally {
    client.release()
  }
  return counts
}
