// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T12:20Z | Version: 2 (2026-10-20: the refund and its payment in one transaction, shop review)
// The shop manager's actions (F-047 to F-049; AC-089 to AC-094), each a JSON POST under /api, each
// checking its permission for the order's or product's own site on the server: move an order,
// record a refund (shop.orders.manage of the order's site is what authorises refunding its payment too,
// AC-094; src/modules/payments/service.ts recordRefund), adjust stock. Signed-in staff only; JSON
// only, so a plain cross-site form cannot send one.
import type { Endpoint, PayloadRequest } from 'payload'

import { can } from '../access/policy'
import { lockPayment, recordRefundIn } from '../payments/service'
import { PRODUCTS } from './catalogue'
import { adjustStock, moveOrder, readOrder, recordOrderRefund } from './orders'

type Id = number | string

const idOf = (v: unknown): Id => (typeof v === 'object' && v ? (v as { id: Id }).id : (v as Id))

async function staffOf(req: PayloadRequest) {
  if (!req.user) return null
  return req.payload.findByID({
    collection: 'users',
    id: req.user.id,
    depth: 1,
    overrideAccess: true,
  })
}

const answer = (error: unknown) => {
  const status = (error as { status?: number }).status ?? 500
  return Response.json(
    { error: status < 500 ? (error as Error).message : 'Something went wrong.' },
    { status },
  )
}

async function jsonBody(req: PayloadRequest): Promise<Record<string, unknown> | Response> {
  if (!req.headers.get('content-type')?.includes('application/json'))
    return Response.json({ error: 'Send JSON.' }, { status: 415 })
  const body = (await req.json?.().catch(() => null)) as Record<string, unknown> | null
  return body ?? Response.json({ error: 'The request could not be read.' }, { status: 400 })
}

/** The confirmed payment of an order, for a full refund. */
async function confirmedPaymentOf(req: PayloadRequest, orderId: Id): Promise<Id | null> {
  const found = await req.payload.find({
    req,
    collection: 'payments',
    where: {
      and: [
        { purpose: { equals: 'order' } },
        { subject: { equals: String(orderId) } },
        { status: { equals: 'confirmed' } },
      ],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return found.docs[0]?.id ?? null
}

export const shopEndpoints: Endpoint[] = [
  {
    path: '/shop-orders/:id/move',
    method: 'post',
    handler: async (req) => {
      const user = await staffOf(req)
      if (!user) return Response.json({ error: 'Sign in first.' }, { status: 401 })
      const body = await jsonBody(req)
      if (body instanceof Response) return body
      try {
        const order = await readOrder(req, req.routeParams?.id as string)
        if (!can(user as never, 'shop.orders.manage', { site: idOf(order.site) }))
          return Response.json(
            { error: 'Your roles do not let you manage these orders.' },
            { status: 403 },
          )
        await moveOrder(
          req.payload,
          order.id,
          String(body.to) as never,
          user.id,
          typeof body.note === 'string' ? body.note : undefined,
        )
        return Response.json({ ok: true })
      } catch (error) {
        return answer(error)
      }
    },
  },
  {
    path: '/shop-orders/:id/refund',
    method: 'post',
    handler: async (req) => {
      const user = await staffOf(req)
      if (!user) return Response.json({ error: 'Sign in first.' }, { status: 401 })
      const body = await jsonBody(req)
      if (body instanceof Response) return body
      try {
        const order = await readOrder(req, req.routeParams?.id as string)
        if (!can(user as never, 'shop.orders.manage', { site: idOf(order.site) }))
          return Response.json(
            { error: 'Your roles do not let you manage these orders.' },
            { status: 403 },
          )
        await recordOrderRefund(
          req.payload,
          order.id,
          {
            amountMinor: Number(body.amountMinor),
            reason: typeof body.reason === 'string' ? body.reason : '',
            gatewayReference:
              typeof body.gatewayReference === 'string' ? body.gatewayReference : '',
            actor: user.id,
          },
          {
            confirmedPaymentOf: (tx, orderId) => confirmedPaymentOf(tx, orderId),
            lockPayment,
            refundIn: recordRefundIn,
          },
        )
        return Response.json({ ok: true })
      } catch (error) {
        return answer(error)
      }
    },
  },
  {
    path: '/shop-stock',
    method: 'post',
    handler: async (req) => {
      const user = await staffOf(req)
      if (!user) return Response.json({ error: 'Sign in first.' }, { status: 401 })
      const body = await jsonBody(req)
      if (body instanceof Response) return body
      try {
        const product = await req.payload.findByID({
          collection: PRODUCTS as never,
          id: Number(body.product),
          depth: 0,
          draft: true,
          overrideAccess: true,
        })
        if (
          !can(user as never, 'shop.stock.manage', {
            site: idOf((product as { site: unknown }).site),
          })
        )
          return Response.json(
            { error: 'Your roles do not let you adjust this stock.' },
            { status: 403 },
          )
        await adjustStock(req.payload, {
          product: (product as { id: Id }).id,
          sku: String(body.sku ?? ''),
          change: Number(body.change),
          reason: typeof body.reason === 'string' ? body.reason : '',
          actor: user.id,
        })
        return Response.json({ ok: true })
      } catch (error) {
        return answer(error)
      }
    },
  },
]
