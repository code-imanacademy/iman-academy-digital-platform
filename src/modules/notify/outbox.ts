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
const FINAL: ReadonlySet<AttemptOutcome> = new Set(['sent', 'blocked', 'dead-lettered'])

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
 * Stores a message for delivery in the caller's transaction. The idempotency key makes a repeat
 * of the same event a no-op (for example "workflow.review-requested:pages:12:event:40:user:7").
 */
export async function enqueueEmail<K extends TemplateKey>(
  req: PayloadRequest,
  input: { to: string; template: K; data: TemplateData<K>; idempotencyKey: string },
): Promise<void> {
  const existing = await req.payload.find({
    collection: OUTBOX_MESSAGES,
    where: { idempotencyKey: { equals: input.idempotencyKey } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  if (existing.docs.length > 0) return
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
}

interface AttemptRow {
  message: number | { id: number }
  attempt: number
  outcome: AttemptOutcome
  nextAttemptAt?: string | null
}

const messageIdOf = (a: AttemptRow) => (typeof a.message === 'object' ? a.message.id : a.message)

/** Sends every due message once and records each attempt. Returns counts by outcome. */
export async function deliverDue(
  payload: Payload,
  options: { now?: Date; send?: typeof sendEmail; limit?: number } = {},
): Promise<Record<AttemptOutcome, number>> {
  const now = options.now ?? new Date()
  const send = options.send ?? sendEmail
  const counts: Record<AttemptOutcome, number> = {
    sent: 0,
    retry: 0,
    blocked: 0,
    'dead-lettered': 0,
  }

  const finished = await payload.find({
    collection: OUTBOX_ATTEMPTS,
    where: { outcome: { in: [...FINAL] } },
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
  const done = new Set((finished.docs as unknown as AttemptRow[]).map(messageIdOf))
  const open = await payload.find({
    collection: OUTBOX_MESSAGES,
    where: done.size ? { id: { not_in: [...done] } } : {},
    sort: 'createdAt',
    limit: options.limit ?? 50,
    depth: 0,
    overrideAccess: true,
  })

  for (const message of open.docs as unknown as Array<{
    id: number
    recipient: string
    subject: string
    body: string
  }>) {
    const attempts = (
      await payload.find({
        collection: OUTBOX_ATTEMPTS,
        where: { message: { equals: message.id } },
        sort: '-attempt',
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
    ).docs as unknown as AttemptRow[]
    const last = attempts[0]
    if (last?.nextAttemptAt && new Date(last.nextAttemptAt).getTime() > now.getTime()) continue
    const attemptNumber = (last?.attempt ?? 0) + 1
    const result = await send({
      to: message.recipient,
      subject: message.subject,
      text: message.body,
    })
    const decision = decideAttempt(result, attemptNumber, now)
    await payload.create({
      collection: OUTBOX_ATTEMPTS,
      data: {
        message: message.id,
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
  return counts
}
