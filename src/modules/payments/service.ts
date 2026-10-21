// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T10:20Z | Version: 2 (2026-10-20: review of the payment core: one checkout per payment, contradictions recorded, provider-scoped event ids, the site's own address)
// The payment service (F-038, D-098; R-098 to R-113, AC-052 to AC-062): the only code that starts
// a payment, calls a provider adapter or sets a payment's status. Fundraising and the shop create a
// payment for their subject and register what happens once it is confirmed; they never call a
// provider. Rules, each enforced here:
// - Confirmed only from a provider's signed webhook or this service's own verification call,
//   never from the payer's browser (AC-052). The payer's return only triggers a verification.
// - The confirmed money must equal the payment's, or the payment is an exception that stays
//   visible and is never paid (AC-055).
// - A repeated statement changes nothing: provider event ids are unique, and the step into
//   confirmed happens once, under a lock, and only then calls the subject's handler (AC-053).
// - A subject has at most one open payment, so paying twice reuses it (AC-059); after a failure a
//   new payment may start, and at most one per subject is ever confirmed (AC-060).
// - With no provider registered (production until U-026 is built) a payment cannot start (A-067).
// Nothing here receives card data, and no personal data goes to a provider or an event.
import { randomBytes } from 'node:crypto'

import {
  APIError,
  commitTransaction,
  createLocalReq,
  initTransaction,
  killTransaction,
  type Payload,
  type PayloadRequest,
} from 'payload'

import {
  PAYMENT_EVENTS,
  PAYMENTS,
  PAYMENTS_CONTEXT,
  type PaymentEventType,
  type PaymentPurpose,
  type PaymentStatus,
} from '../../collections/Payments'
import { siteOrigin } from '../cms/seo'
import { getEnv } from '../system/env'
import { lockItem } from '../workflow/service'
import { isAmountMinor, isCurrency, sameMoney, type Money } from './money'
import { activeProvider, providerFor } from './providers'
import { InvalidWebhook, type ProviderReport } from './providers/types'
import { purposeHandlers } from './purposes'
import { SubjectRefused, type PaymentRecord, type PurposeHandler } from './subject'

type Id = number | string

export { SubjectRefused, type PaymentRecord, type PurposeHandler } from './subject'

// Substitutes for the static handlers of purposes.ts, for tests only: a test stands in for an owner.
const overrides = new Map<PaymentPurpose, PurposeHandler>()

/** Replaces the handler of a purpose in this module instance. For tests; production uses purposes.ts. */
export function registerPurpose(purpose: PaymentPurpose, handler: PurposeHandler): void {
  overrides.set(purpose, handler)
}

const handlerOf = (purpose: PaymentPurpose): PurposeHandler | undefined =>
  overrides.get(purpose) ?? purposeHandlers[purpose]

/** A payment cannot start here: no provider is registered (A-067). Shown to the payer as such. */
export class PaymentsUnavailable extends APIError {
  constructor() {
    super('Online payment is not available yet.', 503, null, true)
  }
}

export const OPEN_STATUSES: PaymentStatus[] = ['created', 'pending']

const ctx = { [PAYMENTS_CONTEXT]: true }
const idOf = (v: Id | { id: Id }): Id => (typeof v === 'object' ? v.id : v)

/** A reference with no personal data and no meaning: 18 random characters. */
export function newReference(): string {
  return `P${randomBytes(12)
    .toString('base64url')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, 'X')}`
}

async function inTransaction<T>(payload: Payload, fn: (req: PayloadRequest) => Promise<T>) {
  const req = await createLocalReq({}, payload)
  const shouldCommit = await initTransaction(req)
  try {
    const result = await fn(req)
    if (shouldCommit) await commitTransaction(req)
    return result
  } catch (error) {
    await killTransaction(req)
    throw error
  }
}

async function addEvent(
  req: PayloadRequest,
  event: {
    payment: Id | null
    type: PaymentEventType
    source: 'service' | 'webhook' | 'verification' | 'return' | 'staff'
    provider?: string | null
    providerEventId?: string | null
    money?: Money | null
    detail?: string | null
    actor?: Id | null
  },
) {
  await req.payload.create({
    collection: PAYMENT_EVENTS as never,
    data: {
      payment: event.payment,
      type: event.type,
      source: event.source,
      provider: event.provider ?? null,
      providerEventId: event.providerEventId ?? null,
      amountMinor: event.money?.amountMinor ?? null,
      currency: event.money?.currency ?? null,
      detail: event.detail ?? null,
      actor: event.actor ?? null,
      occurredAt: new Date().toISOString(),
    } as never,
    overrideAccess: true,
    context: ctx,
    req,
  })
  // A mismatch or a rejected webhook puts the payment on the exceptions view until a person
  // records what was done (F-086, R-304, AC-185). Every exception is reached through a mismatch.
  if (event.payment != null && ATTENTION_EVENTS.includes(event.type))
    await req.payload.update({
      collection: PAYMENTS as never,
      id: event.payment,
      data: { attention: true } as never,
      overrideAccess: true,
      context: ctx,
      req,
    })
}

const ATTENTION_EVENTS: PaymentEventType[] = ['mismatch', 'webhook-rejected']

/**
 * Records what a person did about a payment on the exceptions view, and takes it off the view
 * (F-086, R-304). The payment's status does not change here: a refund is recordRefund, and any
 * money moved by hand at the provider is described in the note. Needs payments.manage; the caller
 * checks it.
 */
export async function resolveException(
  payload: Payload,
  paymentId: Id,
  actor: Id,
  note: string,
): Promise<PaymentRecord> {
  const text = note.trim()
  if (!text) throw new APIError('Say what was done.', 400, null, true)
  return inTransaction(payload, async (req) => {
    await lockItem(req, PAYMENTS, paymentId)
    const payment = (await readPayment(req, paymentId)) as PaymentRecord & { attention?: boolean }
    if (!payment.attention)
      throw new APIError('This payment is not on the exceptions view.', 409, null, true)
    await addEvent(req, {
      payment: paymentId,
      type: 'resolved',
      source: 'staff',
      provider: payment.provider,
      detail: text.slice(0, 200),
      actor,
    })
    return (await req.payload.update({
      collection: PAYMENTS as never,
      id: paymentId,
      data: { attention: false } as never,
      overrideAccess: true,
      context: ctx,
      req,
    })) as unknown as PaymentRecord
  })
}

async function setStatus(req: PayloadRequest, id: Id, status: PaymentStatus) {
  return (await req.payload.update({
    collection: PAYMENTS as never,
    id,
    data: { status } as never,
    overrideAccess: true,
    context: ctx,
    req,
  })) as unknown as PaymentRecord
}

async function byReference(req: PayloadRequest, reference: string) {
  const found = await req.payload.find({
    collection: PAYMENTS as never,
    where: { reference: { equals: reference } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  return (found.docs[0] as unknown as PaymentRecord | undefined) ?? null
}

async function readPayment(req: PayloadRequest, id: Id) {
  return (await req.payload.findByID({
    collection: PAYMENTS as never,
    id,
    depth: 0,
    overrideAccess: true,
    req,
  })) as unknown as PaymentRecord
}

export interface BeginPayment {
  purpose: PaymentPurpose
  subject: Id
  entity: Id
  site: Id
  money: Money
  /** Shown on the provider's page. No personal data. */
  description: string
  /**
   * The page of the site the payer ends on, such as /en/donate/result; ?ref=<reference> is added.
   * Always on the site's own configured address, never one from the request (review finding 6).
   */
  resultPath: string
}

/** The site's own address, from its record and SITE_URL_MAIN: never from a request's Host. */
async function originOfSite(req: PayloadRequest, site: Id): Promise<string> {
  const record = await req.payload.findByID({
    collection: 'sites',
    id: site,
    depth: 0,
    overrideAccess: true,
    req,
  })
  return siteOrigin(record, getEnv().SITE_URL_MAIN)
}

/**
 * Starts paying for a subject, or continues its open payment, and says where to send the payer.
 * Refuses a subject that is already paid, and fails closed with no provider. The provider's
 * checkout is started once per payment, under its lock, and its address kept, so paying again
 * returns the same checkout and never a second one (AC-059; review finding 2).
 */
export async function beginPayment(
  payload: Payload,
  input: BeginPayment,
): Promise<{ payment: PaymentRecord; checkoutUrl: string }> {
  if (!isAmountMinor(input.money.amountMinor) || !isCurrency(input.money.currency))
    throw new APIError('The amount is not valid.', 400, null, true)
  if (!/^\/(?!\/)[A-Za-z0-9/_-]*$/.test(input.resultPath))
    throw new APIError('The result page must be a path of this site.', 400, null, true)
  const provider = activeProvider(payload)
  if (!provider) throw new PaymentsUnavailable()
  const subject = String(input.subject)

  const payment = await inTransaction(payload, async (req) => {
    // Two submissions for one subject take turns, so they cannot both open a payment (AC-059).
    await lockItem(req, 'payment-subject', `${input.purpose}:${subject}`)
    const existing = await req.payload.find({
      collection: PAYMENTS as never,
      where: {
        and: [
          { purpose: { equals: input.purpose } },
          { subject: { equals: subject } },
          { status: { in: [...OPEN_STATUSES, 'confirmed', 'refunded', 'exception'] } },
        ],
      },
      sort: '-createdAt',
      limit: 10,
      depth: 0,
      overrideAccess: true,
      req,
    })
    const docs = existing.docs as unknown as PaymentRecord[]
    if (docs.some((p) => !OPEN_STATUSES.includes(p.status)))
      throw new APIError('This has already been paid, or needs a person.', 409, null, true)
    const open = docs[0]
    if (open) {
      if (!sameMoney(open, input.money))
        throw new APIError('A payment for this is already open.', 409, null, true)
      return open
    }
    const reference = newReference()
    const origin = await originOfSite(req, input.site)
    const created = (await req.payload.create({
      collection: PAYMENTS as never,
      data: {
        reference,
        purpose: input.purpose,
        subject,
        entity: input.entity,
        site: input.site,
        amountMinor: input.money.amountMinor,
        currency: input.money.currency,
        provider: provider.key,
        status: 'created',
        description: input.description.slice(0, 120),
        resultUrl: `${origin}${input.resultPath}?ref=${encodeURIComponent(reference)}`,
      } as never,
      overrideAccess: true,
      context: ctx,
      req,
    })) as unknown as PaymentRecord
    await addEvent(req, {
      payment: created.id,
      type: 'created',
      source: 'service',
      provider: provider.key,
      money: input.money,
    })
    return created
  })

  if (payment.checkoutUrl) return { payment, checkoutUrl: payment.checkoutUrl }
  // The provider is called outside any transaction or lock, so a slow provider never holds a
  // database connection (second review, finding 2). Two calls at once are safe because
  // startCheckout is idempotent by reference (providers/types.ts); the first address stored wins.
  const req0 = await createLocalReq({}, payload)
  const origin = await originOfSite(req0, idOf(payment.site))
  const { checkoutUrl } = await withTimeout(
    provider.startCheckout({
      reference: payment.reference,
      money: { amountMinor: payment.amountMinor, currency: payment.currency },
      description: payment.description ?? '',
      returnUrl: `${origin}/payments/return/${encodeURIComponent(payment.reference)}`,
    }),
    CHECKOUT_TIMEOUT_MS,
  )
  return inTransaction(payload, async (req) => {
    await lockItem(req, PAYMENTS, payment.id)
    const current = await readPayment(req, payment.id)
    if (current.checkoutUrl) return { payment: current, checkoutUrl: current.checkoutUrl }
    if (current.status !== 'created' && current.status !== 'pending')
      throw new APIError('This has already been paid, or needs a person.', 409, null, true)
    const started = (await req.payload.update({
      collection: PAYMENTS as never,
      id: current.id,
      data: { status: 'pending', checkoutUrl } as never,
      overrideAccess: true,
      context: ctx,
      req,
    })) as unknown as PaymentRecord
    await addEvent(req, {
      payment: current.id,
      type: 'checkout-started',
      source: 'service',
      provider: provider.key,
    })
    return { payment: started, checkoutUrl }
  })
}

/** How long a provider may take to start a checkout before the payer is told to try again. */
const CHECKOUT_TIMEOUT_MS = 15_000

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () =>
        reject(new APIError('The payment provider did not answer. Try again.', 504, null, true)),
      ms,
    )
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}

/**
 * Applies what a provider says, once (AC-053, AC-055, AC-060). Returns the payment after it, or
 * null for an unknown reference.
 */
export async function applyReport(
  payload: Payload,
  providerKey: string,
  report: ProviderReport,
  source: 'webhook' | 'verification',
): Promise<PaymentRecord | null> {
  return inTransaction(payload, async (req) => {
    const found = await byReference(req, report.reference)
    if (!found) {
      await addRejected(req, null, providerKey, 'unknown-reference')
      return null
    }
    await lockItem(req, PAYMENTS, found.id)
    const payment = await readPayment(req, found.id)
    if (payment.provider !== providerKey) {
      await addRejected(req, payment.id, providerKey, 'wrong-provider')
      return payment
    }
    // A provider's event ids are its own: stored with its key, so two providers never collide
    // (review finding 5).
    const providerEventId = `${providerKey}:${report.providerEventId}`
    const seen = await req.payload.count({
      collection: PAYMENT_EVENTS as never,
      where: { providerEventId: { equals: providerEventId } },
      overrideAccess: true,
      req,
    })
    if (seen.totalDocs) return payment

    const event = {
      payment: payment.id,
      source,
      provider: providerKey,
      providerEventId,
      money: report.money,
    }
    const open = OPEN_STATUSES.includes(payment.status)
    // A payment already settled keeps its status, but anything that contradicts it is recorded as
    // a mismatch, so it stays visible on the exceptions view, never silently dropped (D-098,
    // platform-guardrails.md; review findings 1 and 3).
    const contradicts = async (detail: string) => {
      await addEvent(req, { ...event, type: 'mismatch', detail })
      return payment
    }
    if (!sameMoney(payment, report.money)) {
      if (!open) return contradicts(`amount or currency differs, while ${payment.status}`)
      await addEvent(req, { ...event, type: 'mismatch', detail: 'amount or currency differs' })
      return setStatus(req, payment.id, 'exception')
    }
    switch (report.outcome) {
      case 'confirmed': {
        if (!open) {
          // Paid again, or paid after failing, cancelling or an exception: a person decides.
          if (payment.status === 'failed' || payment.status === 'cancelled') {
            await addEvent(req, {
              ...event,
              type: 'mismatch',
              detail: `confirmed while ${payment.status}`,
            })
            return setStatus(req, payment.id, 'exception')
          }
          return contradicts(`confirmed again while ${payment.status}`)
        }
        const paid = await setStatus(req, payment.id, 'confirmed')
        await addEvent(req, { ...event, type: 'confirmed' })
        const handler = handlerOf(paid.purpose)
        if (!handler) throw new Error(`No handler for ${paid.purpose} payments.`)
        await handler.onConfirmed(req, paid)
        return paid
      }
      case 'failed':
      case 'cancelled': {
        if (open) {
          await addEvent(req, { ...event, type: report.outcome })
          return setStatus(req, payment.id, report.outcome)
        }
        // A repeated failure of a failed payment says nothing new; against a paid one it does.
        if (payment.status === 'failed' || payment.status === 'cancelled') return payment
        return contradicts(`${report.outcome} while ${payment.status}`)
      }
      case 'pending': {
        if (payment.status === 'created') {
          await addEvent(req, { ...event, type: 'pending' })
          return setStatus(req, payment.id, 'pending')
        }
        if (payment.status === 'pending') return payment
        // "Still pending" about a payment that is settled contradicts it (second review, finding 1).
        return contradicts(`pending while ${payment.status}`)
      }
    }
  }).catch(async (error: unknown) => {
    if (!(error instanceof SubjectRefused)) throw error
    // The confirmation was rolled back with the refusal; record it, visibly, on its own.
    return inTransaction(payload, async (req) => {
      const found = await byReference(req, report.reference)
      if (!found) return null
      // Re-read under the lock: another statement may have settled it meanwhile (third review,
      // finding 1). The statement's id is stored, so a provider's retry of it is seen (finding 2).
      await lockItem(req, PAYMENTS, found.id)
      const payment = await readPayment(req, found.id)
      const providerEventId = `${providerKey}:${report.providerEventId}`
      const seen = await req.payload.count({
        collection: PAYMENT_EVENTS as never,
        where: { providerEventId: { equals: providerEventId } },
        overrideAccess: true,
        req,
      })
      if (seen.totalDocs) return payment
      await addEvent(req, {
        payment: payment.id,
        type: 'mismatch',
        source,
        provider: providerKey,
        providerEventId,
        money: report.money,
        detail: `refused by its ${payment.purpose}: ${error.message}`.slice(0, 200),
      })
      return OPEN_STATUSES.includes(payment.status)
        ? setStatus(req, payment.id, 'exception')
        : payment
    })
  })
}

/** A rejected webhook is recorded, at most once a minute per payment, so it cannot flood the log. */
async function addRejected(
  req: PayloadRequest,
  payment: Id | null,
  provider: string,
  detail: string,
) {
  const recent = await req.payload.count({
    collection: PAYMENT_EVENTS as never,
    where: {
      and: [
        { type: { equals: 'webhook-rejected' } },
        payment == null ? { payment: { exists: false } } : { payment: { equals: payment } },
        { occurredAt: { greater_than: new Date(Date.now() - 60_000).toISOString() } },
      ],
    },
    overrideAccess: true,
    req,
  })
  if (recent.totalDocs) return
  await addEvent(req, { payment, type: 'webhook-rejected', source: 'webhook', provider, detail })
}

/**
 * A webhook as it arrived: read by its provider's adapter, which proves the signature, then
 * applied. A webhook that is not proven changes nothing and is recorded as rejected (AC-054).
 */
export async function handleWebhook(
  payload: Payload,
  providerKey: string,
  body: string,
  headers: Headers,
): Promise<{ status: number }> {
  const provider = providerFor(payload, providerKey)
  if (!provider) return { status: 404 }
  let report: ProviderReport
  try {
    report = await provider.readWebhook(body, headers)
  } catch (error) {
    if (!(error instanceof InvalidWebhook)) throw error
    // The reference only links the record to a payment for staff; it proves nothing.
    let reference: unknown
    try {
      reference = (JSON.parse(body) as { reference?: unknown }).reference
    } catch {
      reference = undefined
    }
    await inTransaction(payload, async (req) => {
      const payment = typeof reference === 'string' ? await byReference(req, reference) : null
      // Locked like every other write to a known payment, so it cannot cross a person recording an
      // action on the exceptions view (review of F-086, finding 1).
      if (payment) await lockItem(req, PAYMENTS, payment.id)
      await addRejected(req, payment?.id ?? null, providerKey, error.reason)
    })
    return { status: 400 }
  }
  await applyReport(payload, providerKey, report, 'webhook')
  return { status: 200 }
}

/**
 * Asks the provider, server to server, what happened to a payment, and applies it. Used when the
 * payer comes back: the return itself proves nothing (AC-052, AC-071).
 */
export async function verifyPayment(
  payload: Payload,
  reference: string,
  source: 'return' | 'verification' = 'verification',
): Promise<PaymentRecord | null> {
  const req = await createLocalReq({}, payload)
  const payment = await byReference(req, reference)
  if (!payment) return null
  const provider = providerFor(payload, payment.provider)
  if (!provider) return payment
  const report = await provider.verify(reference)
  if (!report) {
    if (source === 'return' && OPEN_STATUSES.includes(payment.status))
      await inTransaction(payload, (tx) =>
        addEvent(tx, {
          payment: payment.id,
          type: 'return-unverified',
          source: 'return',
          provider: payment.provider,
        }),
      )
    return payment
  }
  return applyReport(payload, payment.provider, report, 'verification')
}

/**
 * Records that a confirmed payment was refunded (F-049; the refund itself is made at the provider
 * until an adapter can do it). Who may: a holder of payments.manage, or, for an order's payment,
 * a holder of shop.orders.manage for the order's site recording the order's refund (AC-094, shop
 * review of 2026-10-20, finding 1). The caller checks it.
 */
export async function recordRefund(
  payload: Payload,
  paymentId: Id,
  actor: Id,
  note: string,
): Promise<PaymentRecord> {
  if (!note.trim()) throw new APIError('Give the reason for the refund.', 400, null, true)
  return inTransaction(payload, (req) => recordRefundIn(req, paymentId, actor, note))
}

/**
 * The same step inside the caller's transaction, so a purpose's own refund record and the
 * payment's commit together or not at all (shop review of 2026-10-20, finding 3). Takes the
 * payment's lock; a caller that also locks its subject takes the payment's lock first, as the
 * confirmation step does (payment, then subject).
 */
export async function recordRefundIn(
  req: PayloadRequest,
  paymentId: Id,
  actor: Id,
  note: string,
): Promise<PaymentRecord> {
  if (!note.trim()) throw new APIError('Give the reason for the refund.', 400, null, true)
  await lockItem(req, PAYMENTS, paymentId)
  const payment = await readPayment(req, paymentId)
  if (payment.status !== 'confirmed')
    throw new APIError('Only a confirmed payment can be refunded.', 409, null, true)
  const refunded = await setStatus(req, paymentId, 'refunded')
  await addEvent(req, {
    payment: paymentId,
    type: 'refunded',
    source: 'staff',
    provider: payment.provider,
    money: { amountMinor: payment.amountMinor, currency: payment.currency },
    detail: note.trim().slice(0, 200),
    actor,
  })
  await handlerOf(refunded.purpose)?.onRefunded?.(req, refunded)
  return refunded
}

/** Takes a payment's lock in the caller's transaction (payment before subject, always). */
export const lockPayment = (req: PayloadRequest, paymentId: Id) =>
  lockItem(req, PAYMENTS, paymentId)

/** The payer-facing status of a payment by its reference, for the result page. No other data. */
export async function paymentStatus(payload: Payload, reference: string) {
  const req = await createLocalReq({}, payload)
  const payment = await byReference(req, reference)
  return payment
    ? { status: payment.status, purpose: payment.purpose, subject: payment.subject }
    : null
}
