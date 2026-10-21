// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T12:00Z | Version: 1
// Checkout (F-046, A-070, A-071; AC-083 to AC-088, AC-092): the one way an order enters the
// platform. The browser sends only what it wants (product, variant, quantity); every price, title
// and stock figure is read again here, so the total sent to the gateway is the one computed on the
// server (AC-084). A tracked line beyond what is available is refused before paying (AC-088). The
// order reserves its stock for shop.reservation-minutes. Guest checkout and the fulfilment methods
// are configuration (AC-085, AC-092). The refund policy version in force is stored (AC-086). The
// buyer is sent to the gateway on the site's own address (D-098), never one from the request.
import { randomBytes } from 'node:crypto'

import {
  APIError,
  commitTransaction,
  createLocalReq,
  initTransaction,
  killTransaction,
  type Payload,
} from 'payload'
import { z } from 'zod'

import { COMMERCE_CONTEXT } from '../../collections/Orders'
import { getConfig } from '../config/service'
import { sourceAddress, sourceHash } from '../cms/form-guard'
import { siteForHost } from '../cms/site'
import { isAmountMinor } from '../payments/money'
import { entityForSite } from '../payments/entities'
import { PaymentsUnavailable, beginPayment } from '../payments/service'
import { getEnv } from '../system/env'
import { lockItem } from '../workflow/service'
import {
  ORDER_RESULT_PATH,
  ORDERS,
  PRODUCTS,
  lineOf,
  productCurrency,
  type ProductLike,
} from './catalogue'
import { availableUnits, lockStock } from './stock'

type Id = number | string

const RATE_WINDOW_MS = 60 * 60 * 1000
const MAX_LINES = 20
const MAX_QUANTITY = 50

const form = z.object({
  lines: z
    .array(
      z.object({
        product: z.coerce.number().int().positive(),
        variant: z.string().max(40).optional().nullable(),
        quantity: z.coerce.number().int().min(1).max(MAX_QUANTITY),
      }),
    )
    .min(1, 'Your basket is empty.')
    .max(MAX_LINES),
  buyerName: z.string().trim().min(2, 'Enter your name.').max(120),
  buyerEmail: z.email('Enter an email address for your confirmation.').max(200),
  buyerPhone: z.string().trim().max(30).optional(),
  fulfilment: z.enum(['pickup', 'delivery']),
  deliveryAddress: z.string().trim().max(400).optional(),
  policyVersion: z.coerce.number().int().positive(),
})

export type CheckoutResult =
  { ok: true; checkoutUrl: string } | { ok: false; status: number; error: string }

export const newOrderReference = () =>
  `O${randomBytes(9)
    .toString('base64url')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, 'X')}`

const fail = (status: number, error: string): CheckoutResult => ({ ok: false, status, error })

/** The fulfilment methods offered on a site now (AC-092). */
export async function fulfilmentMethods(payload: Payload, site: Id) {
  const [pickup, delivery] = await Promise.all([
    getConfig(payload, 'shop.fulfilment-pickup', { site }),
    getConfig(payload, 'shop.fulfilment-delivery', { site }),
  ])
  return [
    ...(pickup !== 'off' ? (['pickup'] as const) : []),
    ...(delivery === 'on' ? (['delivery'] as const) : []),
  ]
}

export async function submitCheckout(
  payload: Payload,
  input: { headers: Headers; body: unknown },
  now = new Date(),
): Promise<CheckoutResult> {
  const env = getEnv()
  const site = await siteForHost(payload, input.headers.get('host'))
  if (!site) return fail(404, 'Not found.')
  if ((await getConfig(payload, 'shop.guest-checkout', { site: site.id })) === 'off')
    return fail(403, 'Please sign in to check out.')
  const parsed = form.safeParse(input.body)
  if (!parsed.success)
    return fail(400, parsed.error.issues[0]?.message ?? 'The order could not be read.')
  const f = parsed.data
  const methods = await fulfilmentMethods(payload, site.id)
  if (!methods.includes(f.fulfilment))
    return fail(400, 'That way of receiving the order is not offered.')
  if (f.fulfilment === 'delivery' && !f.deliveryAddress)
    return fail(400, 'Enter the delivery address.')
  const policyVersion = await getConfig(payload, 'shop.refund-policy-version', { site: site.id })
  if (f.policyVersion !== policyVersion)
    return fail(409, 'The refund policy has changed. Please read it again and check out.')

  const hash = sourceHash(
    env.PAYLOAD_SECRET,
    sourceAddress(input.headers, env.IADP_CLIENT_IP_HEADER),
  )
  const limit = await getConfig(payload, 'shop.checkout-rate-limit-per-hour', { site: site.id })
  const recent = await payload.count({
    collection: ORDERS as never,
    where: {
      and: [
        { sourceHash: { equals: hash } },
        { createdAt: { greater_than: new Date(now.getTime() - RATE_WINDOW_MS).toISOString() } },
      ],
    },
    overrideAccess: true,
  })
  if (recent.totalDocs >= limit)
    return fail(429, 'Too many attempts from here. Try again in an hour.')

  const entity = await entityForSite(payload, site.id)
  if (!entity) return fail(503, 'The shop is not available.')
  const minutes = await getConfig(payload, 'shop.reservation-minutes', { site: site.id })

  const req = await createLocalReq({}, payload)
  const shouldCommit = await initTransaction(req)
  let order: { id: Id; reference: string; totalMinor: number; currency: string }
  try {
    // The products, as the public may read them now: published and of this site.
    const ids = [...new Set(f.lines.map((l) => l.product))]
    const products = (
      await payload.find({
        collection: PRODUCTS as never,
        where: { and: [{ id: { in: ids } }, { site: { equals: site.id } }] },
        limit: ids.length,
        depth: 0,
        overrideAccess: false,
      })
    ).docs as unknown as ProductLike[]
    const byId = new Map(products.map((p) => [String(p.id), p]))
    // Each product's stock in turn, in a fixed order, so two checkouts cannot lock each other out.
    for (const id of [...ids].sort((a, b) => a - b)) await lockStock(req, id)
    const lines = []
    let currency: string | null = null
    for (const l of f.lines) {
      const p = byId.get(String(l.product))
      if (!p || p.available === false)
        throw new APIError('Something in your basket is no longer for sale.', 409, null, true)
      const chosen = lineOf(p, l.variant ?? null)
      if (!chosen) throw new APIError(`Choose a size or option for ${p.title}.`, 400, null, true)
      const c = productCurrency(p)
      if (currency && c !== currency)
        throw new APIError('Your basket mixes currencies.', 400, null, true)
      currency = c
      if (p.stockMode === 'tracked') {
        const already = lines
          .filter((x) => x.sku === chosen.sku && String(x.product) === String(p.id))
          .reduce((s, x) => s + x.quantity, 0)
        const left = await availableUnits(req, p.id, chosen.sku, now)
        if (left < already + l.quantity)
          throw new APIError(
            left - already > 0
              ? `Only ${left - already} of ${p.title}${chosen.label ? ` (${chosen.label})` : ''} left.`
              : `${p.title}${chosen.label ? ` (${chosen.label})` : ''} is sold out.`,
            409,
            null,
            true,
          )
      }
      lines.push({
        product: p.id,
        title: p.title,
        sku: chosen.sku,
        variantLabel: chosen.label,
        quantity: l.quantity,
        unitPriceMinor: chosen.unitPriceMinor,
        lineTotalMinor: chosen.unitPriceMinor * l.quantity,
      })
    }
    const totalMinor = lines.reduce((s, l) => s + l.lineTotalMinor, 0)
    if (!isAmountMinor(totalMinor)) throw new APIError('The total is not valid.', 400, null, true)
    order = (await payload.create({
      collection: ORDERS as never,
      data: {
        reference: newOrderReference(),
        site: site.id,
        entity: entity.id,
        status: 'pending-payment',
        buyerName: f.buyerName,
        buyerEmail: f.buyerEmail,
        buyerPhone: f.buyerPhone || null,
        fulfilment: f.fulfilment,
        deliveryAddress: f.fulfilment === 'delivery' ? f.deliveryAddress : null,
        lines,
        totalMinor,
        currency,
        policyVersion,
        reservationExpiresAt: new Date(now.getTime() + minutes * 60_000).toISOString(),
        refundedMinor: 0,
        sourceHash: hash,
      } as never,
      overrideAccess: true,
      context: { [COMMERCE_CONTEXT]: true },
      req,
    })) as never
    if (shouldCommit) await commitTransaction(req)
  } catch (error) {
    await killTransaction(req)
    if (error instanceof APIError && (error.status ?? 500) < 500)
      return fail(error.status, error.message)
    throw error
  }
  return payFor(payload, order.id)
}

/**
 * Sends the buyer to pay for an order, or to pay again after a failure (AC-087). A pending order
 * whose reservation ran out reserves its stock again, if it is still there.
 */
export async function payFor(
  payload: Payload,
  orderId: Id,
  now = new Date(),
): Promise<CheckoutResult> {
  const req = await createLocalReq({}, payload)
  const order = (await payload.findByID({
    collection: ORDERS as never,
    id: orderId,
    depth: 0,
    overrideAccess: true,
    req,
  })) as unknown as {
    id: Id
    reference: string
    site: Id
    entity: Id
    status: string
    totalMinor: number
    currency: 'LKR'
    reservationExpiresAt?: string | null
    lines: { product: Id; sku: string; quantity: number }[]
  }
  if (order.status !== 'pending-payment')
    return fail(409, 'This order is no longer waiting for payment.')
  if (
    !order.reservationExpiresAt ||
    new Date(order.reservationExpiresAt).getTime() <= now.getTime()
  ) {
    const shouldCommit = await initTransaction(req)
    try {
      await lockItem(req, ORDERS, order.id)
      for (const id of [...new Set(order.lines.map((l) => Number(l.product)))].sort(
        (a, b) => a - b,
      ))
        await lockStock(req, id)
      for (const line of order.lines) {
        const product = (await payload.findByID({
          collection: PRODUCTS as never,
          id: line.product,
          depth: 0,
          draft: false,
          overrideAccess: true,
          req,
        })) as unknown as { stockMode: string }
        if (product.stockMode !== 'tracked') continue
        if ((await availableUnits(req, line.product, line.sku, now, order.id)) < line.quantity)
          throw new APIError('Something in this order has sold out meanwhile.', 409, null, true)
      }
      const minutes = await getConfig(payload, 'shop.reservation-minutes', { site: order.site })
      await payload.update({
        collection: ORDERS as never,
        id: order.id,
        data: {
          reservationExpiresAt: new Date(now.getTime() + minutes * 60_000).toISOString(),
        } as never,
        overrideAccess: true,
        context: { [COMMERCE_CONTEXT]: true },
        req,
      })
      if (shouldCommit) await commitTransaction(req)
    } catch (error) {
      await killTransaction(req)
      if (error instanceof APIError && (error.status ?? 500) < 500)
        return fail(error.status, error.message)
      throw error
    }
  }
  try {
    const { checkoutUrl } = await beginPayment(payload, {
      purpose: 'order',
      subject: order.id,
      entity: order.entity,
      site: order.site,
      money: { amountMinor: order.totalMinor, currency: order.currency },
      description: `Shop order ${order.reference}`,
      resultPath: ORDER_RESULT_PATH,
    })
    return { ok: true, checkoutUrl }
  } catch (error) {
    if (error instanceof PaymentsUnavailable)
      return fail(503, 'Online payment is not available yet.')
    if (error instanceof APIError && (error.status ?? 500) < 500)
      return fail(error.status, error.message)
    throw error
  }
}
