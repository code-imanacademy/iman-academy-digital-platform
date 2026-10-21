// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T13:10Z | Version: 1
// The shop orders screen at /admin/shop-orders (F-047 to F-049; AC-089 to AC-094): open orders of
// the sites the person may manage, with the moves allowed from each order's state, a refund form for
// paid orders, and stock on hand per tracked product with an adjustment form. Read with the person's
// own access (shop.orders.read); every action goes to a JSON endpoint that checks its permission
// again on the server (src/modules/commerce/endpoints.ts).
import { DefaultTemplate } from '@payloadcms/next/templates'
import { redirect } from 'next/navigation'
import { createLocalReq, type AdminViewServerProps } from 'payload'

import { can } from '../../access/policy'
import { formatMoney, type Currency } from '../../payments/money'
import { ORDERS, PRODUCTS } from '../catalogue'
import { MOVES } from '../orders'
import { availableUnits } from '../stock'
import { OrderActions, StockForm } from './ShopActions'

export async function ShopOrdersView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const { req, locale, permissions, visibleEntities } = initPageResult
  if (!req.user) redirect('/admin/login?redirect=%2Fadmin%2Fshop-orders')
  const user = await req.payload.findByID({
    collection: 'users',
    id: req.user.id,
    depth: 1,
    overrideAccess: true,
  })
  const person = { ...user, collection: 'users' as const }
  const mayRead = can(person as never, 'shop.orders.read')
  const orders = mayRead
    ? ((
        await req.payload.find({
          collection: ORDERS as never,
          where: {
            status: { in: ['pending-payment', 'paid', 'processing', 'ready', 'exception'] },
          },
          sort: '-createdAt',
          limit: 100,
          depth: 0,
          overrideAccess: false,
          user: person,
        })
      ).docs as unknown as {
        id: number
        reference: string
        site: number
        status: string
        buyerName: string
        fulfilment: string
        totalMinor: number
        refundedMinor?: number | null
        currency: Currency
        createdAt: string
        lines: { title: string; variantLabel?: string | null; quantity: number }[]
      }[])
    : []
  const mayStock = can(person as never, 'shop.stock.manage')
  const local = await createLocalReq({}, req.payload)
  const products = mayStock
    ? ((
        await req.payload.find({
          collection: PRODUCTS as never,
          where: { stockMode: { equals: 'tracked' } },
          draft: true,
          limit: 100,
          depth: 0,
          overrideAccess: false,
          user: person,
        })
      ).docs as unknown as {
        id: number
        title: string
        sku: string
        variants?: { sku: string; label: string }[] | null
      }[])
    : []
  const now = new Date()
  const stock = await Promise.all(
    products.map(async (p) => ({
      product: p,
      skus: await Promise.all(
        [
          { sku: p.sku, label: p.variants?.length ? '(product code)' : '' },
          ...(p.variants ?? []),
        ].map(async (v) => ({
          ...v,
          available: await availableUnits(local, p.id, v.sku, now),
        })),
      ),
    })),
  )
  const cell = {
    padding: 8,
    borderBottom: '1px solid var(--theme-elevation-150)',
    verticalAlign: 'top' as const,
  }
  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user}
      visibleEntities={visibleEntities}
    >
      <div className="gutter--left gutter--right" style={{ paddingBlock: 24 }}>
        <h1 style={{ marginTop: 0 }}>Shop orders</h1>
        {!mayRead ? (
          <p>Your roles do not let you read orders.</p>
        ) : (
          <>
            <p style={{ maxWidth: 760 }}>
              Open orders, newest first ({orders.length}). A paid order moves to processing, ready
              and fulfilled; an unpaid one may be cancelled. Record a refund once it is made at the
              payment provider: refunds together never exceed what was paid. Exceptions are on
              Payment exceptions.
            </p>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Order', 'Status', 'Items', 'Total', 'Receiving', ''].map((h) => (
                    <th key={h} style={{ ...cell, textAlign: 'left' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td style={cell}>
                      <a href={`/admin/collections/orders/${o.id}`}>{o.reference}</a>
                      <br />
                      {o.createdAt.slice(0, 16).replace('T', ' ')}
                    </td>
                    <td style={cell}>{o.status}</td>
                    <td style={cell}>
                      {o.lines.map((l, i) => (
                        <div key={i}>
                          {l.quantity} x {l.title}
                          {l.variantLabel ? ` (${l.variantLabel})` : ''}
                        </div>
                      ))}
                    </td>
                    <td style={cell}>
                      {formatMoney({ amountMinor: o.totalMinor, currency: o.currency })}
                      {(o.refundedMinor ?? 0) > 0 && (
                        <div>
                          refunded{' '}
                          {formatMoney({ amountMinor: o.refundedMinor!, currency: o.currency })}
                        </div>
                      )}
                    </td>
                    <td style={cell}>{o.fulfilment}</td>
                    <td style={{ ...cell, minWidth: 260 }}>
                      {can(person as never, 'shop.orders.manage', { site: o.site }) ? (
                        <OrderActions
                          id={String(o.id)}
                          moves={MOVES[o.status] ?? []}
                          refundable={['paid', 'processing', 'ready'].includes(o.status)}
                          left={o.totalMinor - (o.refundedMinor ?? 0)}
                        />
                      ) : (
                        'Needs shop.orders.manage'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
        {mayStock && (
          <>
            <h2 style={{ marginTop: 40 }}>Stock</h2>
            <p>Available now: what was added, less what orders hold (A-070).</p>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                {stock.map(({ product, skus }) => (
                  <tr key={product.id}>
                    <td style={cell}>{product.title}</td>
                    <td style={cell}>
                      {skus.map((s) => (
                        <div key={s.sku}>
                          {s.sku} {s.label}: {s.available}
                        </div>
                      ))}
                    </td>
                    <td style={{ ...cell, minWidth: 300 }}>
                      <StockForm product={String(product.id)} skus={skus.map((s) => s.sku)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </DefaultTemplate>
  )
}
