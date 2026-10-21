// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T11:40Z | Version: 2 (2026-10-21: a refunded order keeps holding its lines, A-070)
// Stock of a tracked product variant (F-047, A-070, AC-088, AC-089): what the shop manager added or
// took away, less what orders hold. Paid, processing, ready, fulfilled, exception and refunded
// orders hold their lines (a refund puts nothing back by itself: the shop manager records an
// adjustment, A-070); a pending order holds them only until its reservation runs out
// (shop.reservation-minutes). Nothing is written to reserve or release: the reservation is the
// order's own expiry time. The caller takes lockStock first, so two checkouts of the last unit
// take turns (AC-088).
import type { PayloadRequest } from 'payload'

import { lockItem } from '../workflow/service'
import { ORDERS, STOCK_ADJUSTMENTS } from './catalogue'

type Id = number | string

export const HOLDING_STATUSES = [
  'paid',
  'processing',
  'ready',
  'fulfilled',
  'exception',
  'refunded',
] as const

/** Serialises everything that reads and then changes the stock of one product. */
export const lockStock = (req: PayloadRequest, product: Id) => lockItem(req, 'stock', product)

/** Units of a SKU of a product available now, leaving out one order (the one being confirmed). */
export async function availableUnits(
  req: PayloadRequest,
  product: Id,
  sku: string,
  now: Date,
  exceptOrder?: Id,
): Promise<number> {
  const adjustments = await req.payload.find({
    collection: STOCK_ADJUSTMENTS as never,
    where: { and: [{ product: { equals: product } }, { sku: { equals: sku } }] },
    pagination: false,
    depth: 0,
    overrideAccess: true,
    req,
  })
  const added = (adjustments.docs as unknown as { change: number }[]).reduce(
    (s, a) => s + a.change,
    0,
  )
  const holding = await req.payload.find({
    collection: ORDERS as never,
    where: {
      and: [
        { 'lines.sku': { equals: sku } },
        ...(exceptOrder != null ? [{ id: { not_equals: exceptOrder } }] : []),
        {
          or: [
            { status: { in: [...HOLDING_STATUSES] } },
            {
              and: [
                { status: { equals: 'pending-payment' } },
                { reservationExpiresAt: { greater_than: now.toISOString() } },
              ],
            },
          ],
        },
      ],
    },
    pagination: false,
    depth: 0,
    overrideAccess: true,
    req,
  })
  let held = 0
  for (const order of holding.docs as unknown as {
    lines: { product: Id | { id: Id }; sku: string; quantity: number }[]
  }[])
    for (const line of order.lines)
      if (
        line.sku === sku &&
        String(typeof line.product === 'object' ? line.product.id : line.product) ===
          String(product)
      )
        held += line.quantity
  return added - held
}
