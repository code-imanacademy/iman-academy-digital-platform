// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T12:00Z | Version: 1
// The payment exceptions view (F-086, R-304, AC-185; D-098 addendum): every payment that needs a
// person, with the reason. A payment needs a person when a mismatch or a rejected webhook put it on
// the view (attention), or when it has stayed pending longer than payments.pending-alert-hours.
// Rejected webhooks that name no known payment are counted too. Read with the person's own access
// (payments.read), so nothing here widens who sees payments. No personal data: payments hold none.
import type { Payload, Where } from 'payload'

import { PAYMENT_EVENTS, PAYMENTS } from '../../collections/Payments'
import { getConfig } from '../config/service'
import { formatMoney, type Currency } from './money'

type Id = number | string

export interface ExceptionRow {
  id: Id
  reference: string
  purpose: string
  amount: string
  status: string
  createdAt: string
  /** Why it is on the view: the latest mismatch or rejection, or "pending for N hours". */
  reasons: string[]
  /** The person may record what was done. */
  attention: boolean
}

export interface ExceptionsView {
  rows: ExceptionRow[]
  /** Rejected webhooks of the last 7 days that named no known payment. */
  unknownRejected: number
  pendingAlertHours: number
  /** How many payments need a person in all: rows holds at most the newest 200 (review finding 2). */
  total: number
}

/** The payments that need a person, newest first, as `user` may read them. */
export async function paymentExceptions(
  payload: Payload,
  user: unknown,
  now = new Date(),
): Promise<ExceptionsView> {
  const hours = await getConfig(payload, 'payments.pending-alert-hours')
  const cutoff = new Date(now.getTime() - hours * 3600_000).toISOString()
  const where: Where = {
    or: [
      { attention: { equals: true } },
      {
        and: [{ status: { in: ['created', 'pending'] } }, { createdAt: { less_than: cutoff } }],
      },
    ],
  }
  const found = await payload.find({
    collection: PAYMENTS as never,
    where,
    sort: '-createdAt',
    limit: 200,
    depth: 0,
    overrideAccess: false,
    user: user as never,
  })
  const payments = found.docs as unknown as {
    id: Id
    reference: string
    purpose: string
    amountMinor: number
    currency: Currency
    status: string
    createdAt: string
    attention?: boolean | null
  }[]
  const ids = payments.map((p) => p.id)
  const events = ids.length
    ? ((
        await payload.find({
          collection: PAYMENT_EVENTS as never,
          where: {
            and: [
              { payment: { in: ids } },
              { type: { in: ['mismatch', 'webhook-rejected', 'resolved'] } },
            ],
          },
          sort: '-occurredAt',
          pagination: false,
          depth: 0,
          overrideAccess: false,
          user: user as never,
        })
      ).docs as unknown as { payment: Id; type: string; detail?: string | null }[])
    : []
  const unknown = await payload.count({
    collection: PAYMENT_EVENTS as never,
    where: {
      and: [
        { type: { equals: 'webhook-rejected' } },
        { payment: { exists: false } },
        { occurredAt: { greater_than: new Date(now.getTime() - 7 * 86400_000).toISOString() } },
      ],
    },
    overrideAccess: false,
    user: user as never,
  })

  const rows = payments.map((p) => {
    const reasons: string[] = []
    // The reasons since the last time someone recorded an action.
    for (const e of events.filter((ev) => String(ev.payment) === String(p.id))) {
      if (e.type === 'resolved') break
      reasons.push(
        e.type === 'webhook-rejected'
          ? `Webhook rejected (${e.detail ?? 'no detail'})`
          : `Mismatch: ${e.detail ?? 'no detail'}`,
      )
    }
    const ageHours = Math.floor((now.getTime() - new Date(p.createdAt).getTime()) / 3600_000)
    if ((p.status === 'created' || p.status === 'pending') && ageHours >= hours)
      reasons.push(`Pending for ${ageHours} hours`)
    return {
      id: p.id,
      reference: p.reference,
      purpose: p.purpose,
      amount: formatMoney({ amountMinor: p.amountMinor, currency: p.currency }),
      status: p.status,
      createdAt: p.createdAt,
      reasons,
      attention: p.attention === true,
    }
  })
  return {
    rows,
    unknownRejected: unknown.totalDocs,
    pendingAlertHours: hours,
    total: found.totalDocs,
  }
}
