// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T13:30Z | Version: 1
// Integration tests of the shop with the development gateway, against the test database (F-045 to
// F-049; A-070, A-071; AC-082 to AC-094). Products are published through the editorial workflow;
// orders come in through checkout as the basket would send them; the gateway confirms by its
// signed webhook. Synthetic people, products and amounts only (R-041).
import { randomUUID } from 'node:crypto'

import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

// Configuration values are append-only, so a test that needs one switched off overrides it here
// for the one call instead of writing a version every later test would see.
const configOverrides = new Map<string, unknown>()
vi.mock('../../src/modules/config/service', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/modules/config/service')>()
  return {
    ...actual,
    getConfig: ((...args: Parameters<typeof actual.getConfig>) =>
      configOverrides.has(args[1])
        ? Promise.resolve(configOverrides.get(args[1]))
        : actual.getConfig(...args)) as typeof actual.getConfig,
  }
})

// Visitors told apart by this header, as behind the production proxy (D-092).
process.env.IADP_CLIENT_IP_HEADER = 'x-real-ip'

let payload: Payload
let workflow: typeof import('../../src/modules/workflow/service')
let checkout: typeof import('../../src/modules/commerce/checkout')
let orders: typeof import('../../src/modules/commerce/orders')
let stock: typeof import('../../src/modules/commerce/stock')
let dev: typeof import('../../src/modules/payments/providers/development')
let service: typeof import('../../src/modules/payments/service')
let config: typeof import('../../src/modules/config/service')

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: payloadConfig } = await import('@payload-config')
  payload = await getPayload({ config: payloadConfig })
  workflow = await import('../../src/modules/workflow/service')
  checkout = await import('../../src/modules/commerce/checkout')
  orders = await import('../../src/modules/commerce/orders')
  stock = await import('../../src/modules/commerce/stock')
  dev = await import('../../src/modules/payments/providers/development')
  service = await import('../../src/modules/payments/service')
  config = await import('../../src/modules/config/service')
})

afterAll(async () => {
  await payload?.destroy()
})

const one = async (collection: 'roles' | 'sites', key: string) =>
  (
    await payload.find({
      collection,
      where: { key: { equals: key } },
      limit: 1,
      overrideAccess: true,
    })
  ).docs[0]!

async function staff(roleKeys: string[]) {
  const site = (await one('sites', 'main')).id
  const roles = []
  for (const key of roleKeys) roles.push({ role: (await one('roles', key)).id, site })
  const doc = await payload.create({
    collection: 'users',
    data: {
      email: `shop-${randomUUID()}@example.test`,
      name: 'Synthetic Staff',
      signInMethod: 'google',
      status: 'active',
      roles,
    },
    overrideAccess: true,
  })
  const user = await payload.findByID({
    collection: 'users',
    id: doc.id,
    depth: 1,
    overrideAccess: true,
  })
  return { ...user, collection: 'users' as const }
}

type Staff = Awaited<ReturnType<typeof staff>>
let manager: Staff
let reviewer: Staff
let publisher: Staff
let contributor: Staff
let main: number
const short = () => randomUUID().slice(0, 6).toUpperCase()
const octet = () => Math.floor(Math.random() * 254) + 1

beforeAll(async () => {
  manager = await staff(['shop-manager'])
  reviewer = await staff(['content-reviewer'])
  publisher = await staff(['publisher'])
  contributor = await staff(['content-contributor'])
  main = (await one('sites', 'main')).id as number
})

async function publishedProduct(data: Record<string, unknown> = {}) {
  const code = short()
  const product = await payload.create({
    collection: 'products',
    data: {
      title: `Synthetic product ${code}`,
      slug: `product-${code.toLowerCase()}`,
      site: main,
      sku: `SYN-${code}`,
      summary: 'A synthetic product for tests.',
      priceMinor: 250000,
      stockMode: 'tracked',
      ...data,
    } as never,
    draft: true,
    overrideAccess: false,
    user: manager,
  })
  for (const [u, step] of [
    [manager, 'submit'],
    [reviewer, 'approve'],
    [publisher, 'publish'],
  ] as const)
    await workflow.applyTransition(await createLocalReq({ user: u as never }, payload), {
      collection: 'products',
      id: product.id,
      transition: step,
    })
  return product
}

const addStock = (product: number | string, sku: string, change: number) =>
  orders.adjustStock(payload, {
    product,
    sku,
    change,
    reason: 'Synthetic delivery',
    actor: manager.id,
  })

function buy(
  lines: { product: number | string; variant?: string | null; quantity: number }[],
  extra: Record<string, unknown> = {},
) {
  return checkout.submitCheckout(payload, {
    headers: new Headers({
      host: 'localhost:3100',
      'x-real-ip': `10.${octet()}.${octet()}.${octet()}`,
    }),
    body: {
      lines,
      buyerName: 'Synthetic Buyer',
      buyerEmail: 'buyer@example.test',
      fulfilment: 'pickup',
      policyVersion: 1,
      ...extra,
    },
  })
}

const referenceOf = (url: string) => decodeURIComponent(url.split('/').pop()!)

async function pay(url: string, outcome: 'confirmed' | 'failed' = 'confirmed') {
  const charge = await dev.settleDevCharge(payload, referenceOf(url), outcome)
  const body = dev.devWebhookBody(charge!)
  return service.handleWebhook(
    payload,
    dev.DEVELOPMENT_PROVIDER,
    body,
    new Headers({ [dev.SIGNATURE_HEADER]: dev.signDevWebhook(body) }),
  )
}

async function paymentOf(url: string) {
  return (
    await payload.find({
      collection: 'payments',
      where: { reference: { equals: referenceOf(url) } },
      limit: 1,
      overrideAccess: true,
    })
  ).docs[0]!
}

const orderOf = async (url: string) =>
  payload.findByID({
    collection: 'orders',
    id: (await paymentOf(url)).subject,
    overrideAccess: true,
  })

describe('the catalogue (AC-082, AC-083)', () => {
  it('a published product is in the public catalogue with its price; a draft is not', async () => {
    const product = await publishedProduct()
    const seen = await payload.find({
      collection: 'products',
      where: { id: { equals: product.id } },
      overrideAccess: false,
    })
    expect(seen.docs[0]).toMatchObject({ priceMinor: 250000 })
    const draft = await payload.create({
      collection: 'products',
      data: {
        title: 'Draft',
        slug: `draft-${short().toLowerCase()}`,
        site: main,
        sku: `DRAFT-${short()}`,
        summary: 'x',
        priceMinor: 100,
        stockMode: 'untracked',
      } as never,
      draft: true,
      overrideAccess: false,
      user: manager,
    })
    expect(
      (
        await payload.find({
          collection: 'products',
          where: { id: { equals: draft.id } },
          overrideAccess: false,
        })
      ).totalDocs,
    ).toBe(0)
  })

  it('a content contributor without the shop role cannot make a product', async () => {
    await expect(
      payload.create({
        collection: 'products',
        data: {
          title: 'X',
          slug: `x-${short().toLowerCase()}`,
          site: main,
          sku: `X-${short()}`,
          summary: 'x',
          priceMinor: 100,
        } as never,
        draft: true,
        overrideAccess: false,
        user: contributor,
      }),
    ).rejects.toThrow()
  })

  it('a product with variants needs a variant, and the order line records it (AC-083)', async () => {
    const code = short()
    const product = await publishedProduct({
      variants: [
        { label: 'Small', sku: `TS-${code}-S` },
        { label: 'Large', sku: `TS-${code}-L`, priceMinor: 300000 },
      ],
    })
    await addStock(product.id, `TS-${code}-L`, 5)
    expect(await buy([{ product: product.id, quantity: 1 }])).toMatchObject({
      ok: false,
      status: 400,
    })
    const result = await buy([{ product: product.id, variant: `TS-${code}-L`, quantity: 2 }])
    if (!result.ok) throw new Error(result.error)
    const order = await orderOf(result.checkoutUrl)
    expect(order.lines[0]).toMatchObject({
      sku: `TS-${code}-L`,
      variantLabel: 'Large',
      quantity: 2,
      unitPriceMinor: 300000,
      lineTotalMinor: 600000,
    })
    expect(order.totalMinor).toBe(600000)
  })
})

describe('checkout and payment (AC-084, AC-086, AC-087)', () => {
  it('the amount sent to the gateway is the total computed on the server, whatever the browser says', async () => {
    const product = await publishedProduct({ stockMode: 'untracked', priceMinor: 125050 })
    const result = await buy([{ product: product.id, quantity: 3, unitPriceMinor: 1 } as never])
    if (!result.ok) throw new Error(result.error)
    const payment = await paymentOf(result.checkoutUrl)
    expect(payment).toMatchObject({ amountMinor: 375150, currency: 'LKR' })
    const charge = await dev.findDevCharge(payload, payment.reference)
    expect(charge).toMatchObject({ amountMinor: 375150, currency: 'LKR' })
  })

  it('the order keeps the refund policy version accepted, and a stale version is refused (AC-086)', async () => {
    const product = await publishedProduct({ stockMode: 'untracked' })
    expect(await buy([{ product: product.id, quantity: 1 }], { policyVersion: 99 })).toMatchObject({
      ok: false,
      status: 409,
    })
    const result = await buy([{ product: product.id, quantity: 1 }])
    if (!result.ok) throw new Error(result.error)
    expect((await orderOf(result.checkoutUrl)).policyVersion).toBe(1)
  })

  it('a failed payment leaves the order unpaid; paying again gives exactly one paid order (AC-087)', async () => {
    const product = await publishedProduct({ stockMode: 'untracked' })
    const first = await buy([{ product: product.id, quantity: 1 }])
    if (!first.ok) throw new Error(first.error)
    await pay(first.checkoutUrl, 'failed')
    const order = await orderOf(first.checkoutUrl)
    expect(order.status).toBe('pending-payment')
    const again = await checkout.payFor(payload, order.id)
    if (!again.ok) throw new Error(again.error)
    expect(referenceOf(again.checkoutUrl)).not.toBe(referenceOf(first.checkoutUrl))
    await pay(again.checkoutUrl)
    for (let i = 0; i < 3; i++) await pay(again.checkoutUrl)
    expect(
      (await payload.findByID({ collection: 'orders', id: order.id, overrideAccess: true })).status,
    ).toBe('paid')
    const paid = await payload.count({
      collection: 'payments',
      where: {
        and: [{ subject: { equals: String(order.id) } }, { status: { equals: 'confirmed' } }],
      },
      overrideAccess: true,
    })
    expect(paid.totalDocs).toBe(1)
    const mail = await payload.count({
      collection: 'outbox-messages',
      where: { idempotencyKey: { equals: `shop.order-confirmed:${order.id}` } },
      overrideAccess: true,
    })
    expect(mail.totalDocs).toBe(1)
  })
})

describe('stock (AC-088, AC-089, A-070)', () => {
  it('two buyers of the last unit at once: at most one order holds it', async () => {
    const product = await publishedProduct()
    await addStock(product.id, product.sku, 1)
    const results = await Promise.all([
      buy([{ product: product.id, quantity: 1 }]),
      buy([{ product: product.id, quantity: 1 }]),
    ])
    expect(results.filter((r) => r.ok)).toHaveLength(1)
    expect(results.find((r) => !r.ok)).toMatchObject({ status: 409 })
  })

  it('a confirmation after the reservation ran out and the stock went is an exception, not a paid order', async () => {
    const product = await publishedProduct()
    await addStock(product.id, product.sku, 1)
    const slow = await buy([{ product: product.id, quantity: 1 }])
    if (!slow.ok) throw new Error(slow.error)
    const slowOrder = await orderOf(slow.checkoutUrl)
    // The slow buyer's reservation runs out (written straight to the database, as time passing).
    await payload.db.updateOne({
      collection: 'orders',
      id: slowOrder.id,
      data: { reservationExpiresAt: new Date(Date.now() - 60_000).toISOString() } as never,
    })
    const quick = await buy([{ product: product.id, quantity: 1 }])
    if (!quick.ok) throw new Error(quick.error)
    await pay(quick.checkoutUrl)
    await pay(slow.checkoutUrl)
    expect((await orderOf(quick.checkoutUrl)).status).toBe('paid')
    expect((await orderOf(slow.checkoutUrl)).status).toBe('pending-payment')
    const slowPayment = await paymentOf(slow.checkoutUrl)
    expect(slowPayment).toMatchObject({ status: 'exception', attention: true })
  })

  it('an adjustment records who, when, how many and why, and stock reflects it', async () => {
    const product = await publishedProduct()
    await addStock(product.id, product.sku, 7)
    await addStock(product.id, product.sku, -2)
    const history = await payload.find({
      collection: 'stock-adjustments',
      where: { product: { equals: product.id } },
      sort: 'occurredAt',
      overrideAccess: true,
    })
    expect(history.docs.map((d) => [d.change, d.reason])).toEqual([
      [7, 'Synthetic delivery'],
      [-2, 'Synthetic delivery'],
    ])
    expect(history.docs[0]).toMatchObject({
      actor: expect.anything(),
      occurredAt: expect.any(String),
    })
    const req = await createLocalReq({}, payload)
    expect(await stock.availableUnits(req, product.id, product.sku, new Date())).toBe(5)
    await expect(
      orders.adjustStock(payload, {
        product: product.id,
        sku: product.sku,
        change: 1,
        reason: ' ',
        actor: manager.id,
      }),
    ).rejects.toThrow(/reason/)
  })
})

describe('orders and fulfilment (AC-090, AC-091, AC-092)', () => {
  it('an unpaid order cannot be moved to processing; a paid one moves with each step recorded', async () => {
    const product = await publishedProduct({ stockMode: 'untracked' })
    const result = await buy([{ product: product.id, quantity: 1 }])
    if (!result.ok) throw new Error(result.error)
    const order = await orderOf(result.checkoutUrl)
    await expect(orders.moveOrder(payload, order.id, 'processing', manager.id)).rejects.toThrow(
      /cannot be moved/,
    )
    await pay(result.checkoutUrl)
    for (const to of ['processing', 'ready', 'fulfilled'] as const)
      await orders.moveOrder(payload, order.id, to, manager.id)
    const events = await payload.find({
      collection: 'order-events',
      where: { order: { equals: order.id } },
      sort: 'occurredAt',
      overrideAccess: true,
    })
    expect(events.docs.map((e) => e.to)).toEqual(['paid', 'processing', 'ready', 'fulfilled'])
    expect(events.docs.slice(1).every((e) => e.actor != null && e.occurredAt)).toBe(true)
  })

  it('only the configured ways of receiving an order are accepted (AC-092)', async () => {
    const product = await publishedProduct({ stockMode: 'untracked' })
    expect(
      await buy([{ product: product.id, quantity: 1 }], {
        fulfilment: 'delivery',
        deliveryAddress: 'Synthetic',
      }),
    ).toMatchObject({ ok: false, status: 400 })
    expect(await checkout.fulfilmentMethods(payload, main)).toEqual(['pickup'])
  })

  it('with guest checkout off, checkout asks to sign in (AC-085)', async () => {
    const product = await publishedProduct({ stockMode: 'untracked' })
    expect(await config.getConfig(payload, 'shop.guest-checkout', { site: main })).toBe('on')
    configOverrides.set('shop.guest-checkout', 'off')
    try {
      expect(await buy([{ product: product.id, quantity: 1 }])).toMatchObject({
        ok: false,
        status: 403,
      })
    } finally {
      configOverrides.delete('shop.guest-checkout')
    }
    expect(await buy([{ product: product.id, quantity: 1 }])).toMatchObject({ ok: true })
  })
})

describe('refunds (AC-093, AC-094)', () => {
  it('refunds never exceed what was paid; reaching it refunds the order and its payment, audited', async () => {
    const product = await publishedProduct({ stockMode: 'untracked', priceMinor: 100000 })
    const result = await buy([{ product: product.id, quantity: 1 }])
    if (!result.ok) throw new Error(result.error)
    await pay(result.checkoutUrl)
    const order = await orderOf(result.checkoutUrl)
    const refund = (amountMinor: number) =>
      orders.recordOrderRefund(
        payload,
        order.id,
        { amountMinor, reason: 'Synthetic refund', gatewayReference: 'REF-1', actor: manager.id },
        {
          confirmedPaymentOf: async () => (await paymentOf(result.checkoutUrl)).id,
          lockPayment: service.lockPayment,
          refundIn: service.recordRefundIn,
        },
      )
    await refund(40000)
    await expect(refund(60001)).rejects.toThrow(/exceed/)
    await refund(60000)
    expect(
      (await payload.findByID({ collection: 'orders', id: order.id, overrideAccess: true })).status,
    ).toBe('refunded')
    expect((await paymentOf(result.checkoutUrl)).status).toBe('refunded')
    const audit = await payload.count({
      collection: 'audit-events',
      where: {
        and: [{ action: { equals: 'orders.refund' } }, { subjectId: { equals: String(order.id) } }],
      },
      overrideAccess: true,
    })
    expect(audit.totalDocs).toBe(2)
  })

  it('a full refund puts no stock back by itself; the shop manager records an adjustment (A-070)', async () => {
    const product = await publishedProduct({ priceMinor: 50000 })
    await addStock(product.id, product.sku, 1)
    const result = await buy([{ product: product.id, quantity: 1 }])
    if (!result.ok) throw new Error(result.error)
    await pay(result.checkoutUrl)
    const order = await orderOf(result.checkoutUrl)
    await orders.recordOrderRefund(
      payload,
      order.id,
      {
        amountMinor: 50000,
        reason: 'Synthetic refund',
        gatewayReference: 'REF-2',
        actor: manager.id,
      },
      {
        confirmedPaymentOf: async () => (await paymentOf(result.checkoutUrl)).id,
        lockPayment: service.lockPayment,
        refundIn: service.recordRefundIn,
      },
    )
    expect((await orderOf(result.checkoutUrl)).status).toBe('refunded')
    const req = await createLocalReq({}, payload)
    expect(await stock.availableUnits(req, product.id, product.sku, new Date())).toBe(0)
    await addStock(product.id, product.sku, 1)
    expect(await stock.availableUnits(req, product.id, product.sku, new Date())).toBe(1)
  })
})

describe("buyers' privacy (A-071)", () => {
  it('the public and content staff read no order or buyer detail', async () => {
    for (const user of [undefined, contributor])
      expect(
        await payload
          .find({ collection: 'orders', overrideAccess: false, ...(user ? { user } : {}) })
          .then((r) => r.totalDocs)
          .catch(() => 0),
      ).toBe(0)
  })
})

describe('review of the shop (2026-10-20)', () => {
  it('an order whose payment is an exception cannot be cancelled until it is dealt with', async () => {
    const product = await publishedProduct()
    await addStock(product.id, product.sku, 1)
    const slow = await buy([{ product: product.id, quantity: 1 }])
    if (!slow.ok) throw new Error(slow.error)
    const slowOrder = await orderOf(slow.checkoutUrl)
    await payload.db.updateOne({
      collection: 'orders',
      id: slowOrder.id,
      data: { reservationExpiresAt: new Date(Date.now() - 60_000).toISOString() } as never,
    })
    const quick = await buy([{ product: product.id, quantity: 1 }])
    if (!quick.ok) throw new Error(quick.error)
    await pay(quick.checkoutUrl)
    await pay(slow.checkoutUrl)
    await expect(orders.moveOrder(payload, slowOrder.id, 'cancelled', manager.id)).rejects.toThrow(
      /Payment exceptions/,
    )
  })

  it("an order's buyer details never change", async () => {
    const product = await publishedProduct({ stockMode: 'untracked' })
    const result = await buy([{ product: product.id, quantity: 1 }])
    if (!result.ok) throw new Error(result.error)
    const order = await orderOf(result.checkoutUrl)
    await expect(
      payload.update({
        collection: 'orders',
        id: order.id,
        data: { buyerEmail: 'other@example.test' },
        overrideAccess: true,
        context: { iadpCommerce: true },
      }),
    ).rejects.toThrow(/never changes/)
  })

  it('a full refund and its payment are one step: no refund is left half recorded', async () => {
    const product = await publishedProduct({ stockMode: 'untracked', priceMinor: 50000 })
    const result = await buy([{ product: product.id, quantity: 1 }])
    if (!result.ok) throw new Error(result.error)
    await pay(result.checkoutUrl)
    const order = await orderOf(result.checkoutUrl)
    await expect(
      orders.recordOrderRefund(
        payload,
        order.id,
        { amountMinor: 50000, reason: 'Synthetic', gatewayReference: 'REF-2', actor: manager.id },
        {
          confirmedPaymentOf: async () => (await paymentOf(result.checkoutUrl)).id,
          lockPayment: service.lockPayment,
          refundIn: async () => {
            throw new Error('synthetic failure of the payment step')
          },
        },
      ),
    ).rejects.toThrow(/synthetic failure/)
    const after = await payload.findByID({
      collection: 'orders',
      id: order.id,
      overrideAccess: true,
    })
    expect(after).toMatchObject({ status: 'paid', refundedMinor: 0 })
  })
})
