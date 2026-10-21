// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T11:50Z | Version: 1
// Orders after checkout (F-047 to F-049, F-055; A-070, A-071; AC-088 to AC-094). The payment
// service calls orderPayments inside its confirmation step (src/modules/payments/purposes.ts): an
// order is paid only then, after its stock is checked again under the product's lock; if its
// reservation ran out and the stock went to another order, the confirmation is refused and the
// payment becomes an exception for the shop manager (AC-088). The shop manager then moves a paid
// order to processing, ready and fulfilled (AC-090, AC-091), may cancel an unpaid one, records
// refunds up to what was paid (AC-093, AC-094) and adjusts stock with a reason (AC-089). Every
// move and refund is an order event; refunds are audited too.
import {
  APIError,
  createLocalReq,
  commitTransaction,
  initTransaction,
  killTransaction,
  type Payload,
  type PayloadRequest,
} from 'payload'

import { COMMERCE_CONTEXT, type OrderStatus } from '../../collections/Orders'
import { recordAudit } from '../audit/audit'
import { enqueueEmail } from '../notify/outbox'
import { formatMoney, sameMoney, type Currency } from '../payments/money'
import { SubjectRefused, type PaymentRecord, type PurposeHandler } from '../payments/subject'
import { lockItem } from '../workflow/service'
import { ORDER_EVENTS, ORDERS, PRODUCTS, STOCK_ADJUSTMENTS } from './catalogue'
import { availableUnits, lockStock } from './stock'

type Id = number | string

export interface OrderRecord {
  id: Id
  reference: string
  site: Id | { id: Id }
  entity: Id | { id: Id }
  status: OrderStatus
  buyerName: string
  buyerEmail: string
  fulfilment: 'pickup' | 'delivery'
  lines: {
    product: Id | { id: Id }
    title: string
    sku: string
    variantLabel?: string | null
    quantity: number
    unitPriceMinor: number
    lineTotalMinor: number
  }[]
  totalMinor: number
  currency: Currency
  policyVersion: number
  reservationExpiresAt?: string | null
  refundedMinor?: number | null
}

const ctx = { [COMMERCE_CONTEXT]: true }
const idOf = (v: Id | { id: Id }): Id => (typeof v === 'object' ? v.id : v)

/** The shop manager's moves of an order (AC-090, AC-091). Payment and refunds are not moves. */
export const MOVES: Record<string, OrderStatus[]> = {
  'pending-payment': ['cancelled'],
  paid: ['processing'],
  processing: ['ready'],
  ready: ['fulfilled'],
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

export async function readOrder(req: PayloadRequest, id: Id) {
  return (await req.payload.findByID({
    collection: ORDERS as never,
    id,
    depth: 0,
    overrideAccess: true,
    req,
  })) as unknown as OrderRecord
}

export async function addOrderEvent(
  req: PayloadRequest,
  order: OrderRecord,
  event: {
    from: string | null
    to: string
    actor?: Id | null
    note?: string | null
    amountMinor?: number | null
    gatewayReference?: string | null
  },
) {
  await req.payload.create({
    collection: ORDER_EVENTS as never,
    data: {
      order: order.id,
      site: idOf(order.site),
      from: event.from,
      to: event.to,
      amountMinor: event.amountMinor ?? null,
      gatewayReference: event.gatewayReference ?? null,
      note: event.note ?? null,
      actor: event.actor ?? null,
      occurredAt: new Date().toISOString(),
    } as never,
    overrideAccess: true,
    context: ctx,
    req,
  })
}

async function setOrder(req: PayloadRequest, id: Id, data: Record<string, unknown>) {
  return (await req.payload.update({
    collection: ORDERS as never,
    id,
    data: data as never,
    overrideAccess: true,
    context: ctx,
    req,
  })) as unknown as OrderRecord
}

/** The order is the payment service's 'order' purpose (src/modules/payments/purposes.ts). */
export const orderPayments: PurposeHandler = {
  async onConfirmed(req: PayloadRequest, payment: PaymentRecord) {
    await lockItem(req, ORDERS, payment.subject)
    const order = await readOrder(req, payment.subject)
    if (order.status !== 'pending-payment') return
    if (
      !sameMoney(payment, { amountMinor: order.totalMinor, currency: order.currency }) ||
      String(idOf(payment.entity)) !== String(idOf(order.entity))
    )
      throw new SubjectRefused(`payment does not match order ${order.reference}`)
    // The stock again, under each product's lock, leaving this order out (A-070, AC-088).
    const now = new Date()
    // In ascending id order, as checkout and payFor take them (shop review of 2026-10-20, finding 2).
    const productIds = [...new Set(order.lines.map((l) => Number(idOf(l.product))))].sort(
      (a, b) => a - b,
    )
    for (const productId of productIds) {
      await lockStock(req, productId)
      const product = (await req.payload.findByID({
        collection: PRODUCTS as never,
        id: productId,
        depth: 0,
        draft: false,
        overrideAccess: true,
        req,
      })) as unknown as { stockMode: string }
      if (product.stockMode !== 'tracked') continue
      for (const line of order.lines.filter((l) => Number(idOf(l.product)) === productId)) {
        const left = await availableUnits(req, productId, line.sku, now, order.id)
        if (left < line.quantity)
          throw new SubjectRefused(`stock of ${line.sku} ran out for order ${order.reference}`)
      }
    }
    const paid = await setOrder(req, order.id, { status: 'paid', paidAt: now.toISOString() })
    await addOrderEvent(req, order, {
      from: order.status,
      to: 'paid',
      note: `payment ${payment.reference}`,
    })
    await enqueueEmail(req, {
      to: order.buyerEmail,
      template: 'shop.order-confirmed',
      data: {
        buyer: order.buyerName,
        reference: order.reference,
        total: formatMoney({ amountMinor: order.totalMinor, currency: order.currency }),
        lines: order.lines
          .map(
            (l) =>
              `${l.quantity} x ${l.title}${l.variantLabel ? ` (${l.variantLabel})` : ''}: ${formatMoney({ amountMinor: l.lineTotalMinor, currency: order.currency })}`,
          )
          .join('\n'),
        fulfilment: order.fulfilment === 'pickup' ? 'Pickup from the Academy' : 'Delivery',
      },
      idempotencyKey: `shop.order-confirmed:${order.id}`,
    })
    void paid
  },
  async onRefunded() {
    // An order's refunds are recorded on the order (recordOrderRefund), which calls the payment.
  },
}

/** A shop manager moves an order (AC-090, AC-091). The caller checks shop.orders.manage. */
export async function moveOrder(
  payload: Payload,
  id: Id,
  to: OrderStatus,
  actor: Id,
  note?: string,
) {
  return inTransaction(payload, async (req) => {
    await lockItem(req, ORDERS, id)
    const order = await readOrder(req, id)
    if (!(MOVES[order.status] ?? []).includes(to))
      throw new APIError(
        `An order that is ${order.status} cannot be moved to ${to}.`,
        409,
        null,
        true,
      )
    // An unpaid order whose payment needs a person (paid after its stock went, AC-088) is not
    // cancelled until someone has dealt with that payment (shop review of 2026-10-20, note).
    if (to === 'cancelled') {
      const stuck = await req.payload.count({
        collection: 'payments',
        where: {
          and: [
            { purpose: { equals: 'order' } },
            { subject: { equals: String(id) } },
            { or: [{ status: { equals: 'exception' } }, { attention: { equals: true } }] },
          ],
        },
        overrideAccess: true,
        req,
      })
      if (stuck.totalDocs)
        throw new APIError(
          'A payment for this order is on Payment exceptions: record what was done there first.',
          409,
          null,
          true,
        )
    }
    const moved = await setOrder(req, id, { status: to })
    await addOrderEvent(req, order, {
      from: order.status,
      to,
      actor,
      note: note?.trim().slice(0, 200) || null,
    })
    return moved
  })
}

/**
 * Records a refund made at the provider (AC-093, AC-094): amount, reason and the gateway's
 * reference. Refunds together never exceed what was paid; once they reach it the order is refunded
 * and so is its payment. Audited. The caller checks shop.orders.manage.
 */
export async function recordOrderRefund(
  payload: Payload,
  id: Id,
  input: { amountMinor: number; reason: string; gatewayReference: string; actor: Id },
  payments: {
    /** The order's confirmed payment, if any. */
    confirmedPaymentOf: (req: PayloadRequest, orderId: Id) => Promise<Id | null>
    /** The payment's lock, taken before the order's, as in the confirmation step. */
    lockPayment: (req: PayloadRequest, paymentId: Id) => Promise<void>
    /** The payment's refund, in this same transaction. */
    refundIn: (req: PayloadRequest, paymentId: Id, actor: Id, note: string) => Promise<unknown>
  },
) {
  if (!Number.isSafeInteger(input.amountMinor) || input.amountMinor <= 0)
    throw new APIError('Enter the refund in whole minor units above zero.', 400, null, true)
  if (!input.reason.trim()) throw new APIError('Give the reason for the refund.', 400, null, true)
  if (!input.gatewayReference.trim())
    throw new APIError("Give the gateway's refund reference.", 400, null, true)
  return inTransaction(payload, async (req) => {
    // Payment, then order: the same lock order as the confirmation step, so neither waits on the
    // other (shop review of 2026-10-20, finding 3).
    const paymentId = await payments.confirmedPaymentOf(req, id)
    if (paymentId != null) await payments.lockPayment(req, paymentId)
    await lockItem(req, ORDERS, id)
    const order = await readOrder(req, id)
    if (!['paid', 'processing', 'ready', 'fulfilled'].includes(order.status))
      throw new APIError('Only a paid order can be refunded.', 409, null, true)
    const already = order.refundedMinor ?? 0
    if (already + input.amountMinor > order.totalMinor)
      throw new APIError(
        `Refunds would exceed what was paid: ${formatMoney({ amountMinor: order.totalMinor - already, currency: order.currency })} is left.`,
        409,
        null,
        true,
      )
    const refundedMinor = already + input.amountMinor
    const full = refundedMinor === order.totalMinor
    const updated = await setOrder(req, id, {
      refundedMinor,
      ...(full ? { status: 'refunded' } : {}),
    })
    await addOrderEvent(req, order, {
      from: order.status,
      to: full ? 'refunded' : order.status,
      actor: input.actor,
      amountMinor: input.amountMinor,
      gatewayReference: input.gatewayReference.trim().slice(0, 80),
      note: input.reason.trim().slice(0, 200),
    })
    await recordAudit(req, {
      action: 'orders.refund',
      subjectType: ORDERS,
      subjectId: id,
      site: idOf(order.site) as number,
      after: { amountMinor: input.amountMinor, refundedMinor, full },
    })
    // Refunded in full: the payment too, in this same transaction, so the two never disagree.
    if (full) {
      if (paymentId == null)
        throw new APIError('This order has no confirmed payment.', 409, null, true)
      await payments.refundIn(
        req,
        paymentId,
        input.actor,
        `order ${order.reference} refunded in full`,
      )
    }
    return updated
  })
}

/** Stock added or taken away by a shop manager, with its reason (AC-089). The caller checks shop.stock.manage. */
export async function adjustStock(
  payload: Payload,
  input: { product: Id; sku: string; change: number; reason: string; actor: Id },
) {
  if (!Number.isSafeInteger(input.change) || input.change === 0)
    throw new APIError('A stock change is a whole number other than zero.', 400, null, true)
  if (!input.reason.trim()) throw new APIError('Give the reason for the change.', 400, null, true)
  return inTransaction(payload, async (req) => {
    await lockStock(req, input.product)
    const product = (await req.payload.findByID({
      collection: PRODUCTS as never,
      id: input.product,
      depth: 0,
      draft: true,
      overrideAccess: true,
      req,
    })) as unknown as {
      site: Id | { id: Id }
      sku: string
      variants?: { sku: string }[] | null
    }
    const skus = [product.sku, ...(product.variants ?? []).map((v) => v.sku)]
    if (!skus.includes(input.sku))
      throw new APIError('That SKU is not this product.', 400, null, true)
    return req.payload.create({
      collection: STOCK_ADJUSTMENTS as never,
      data: {
        product: input.product,
        site: idOf(product.site),
        sku: input.sku,
        change: input.change,
        reason: input.reason.trim().slice(0, 200),
        actor: input.actor,
        occurredAt: new Date().toISOString(),
      } as never,
      overrideAccess: true,
      context: ctx,
      req,
    })
  })
}
