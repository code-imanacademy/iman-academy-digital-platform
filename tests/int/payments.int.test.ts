// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T11:30Z | Version: 1
// Integration tests of the payment service with the development gateway, against the test database
// (F-038, D-098, A-067; AC-052 to AC-055, AC-059, AC-060, AC-062). A test purpose handler stands in
// for fundraising and counts how often a payment is taken as confirmed. Synthetic amounts only.
import { randomUUID } from 'node:crypto'

import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

let payload: Payload
let service: typeof import('../../src/modules/payments/service')
let dev: typeof import('../../src/modules/payments/providers/development')

const confirmedSubjects: string[] = []
const refundedSubjects: string[] = []
let academy: number
let main: number

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  service = await import('../../src/modules/payments/service')
  dev = await import('../../src/modules/payments/providers/development')
  const { entityForSite } = await import('../../src/modules/payments/entities')
  main = (await payload.find({ collection: 'sites', where: { key: { equals: 'main' } }, limit: 1 }))
    .docs[0]!.id as number
  academy = (await entityForSite(payload, main))!.id as number
})

beforeEach(() => {
  // The test stands in for fundraising, which registers the real 'donation' handler.
  service.registerPurpose('donation', {
    async onConfirmed(_req, p) {
      confirmedSubjects.push(p.subject)
    },
    async onRefunded(_req, p) {
      refundedSubjects.push(p.subject)
    },
  })
})

afterAll(async () => {
  await payload?.destroy()
})

const LKR = (amountMinor: number) => ({ amountMinor, currency: 'LKR' as const })

function begin(subject: string, amountMinor = 150050) {
  return service.beginPayment(payload, {
    purpose: 'donation',
    subject,
    entity: academy,
    site: main,
    money: LKR(amountMinor),
    description: 'Synthetic donation',
    resultPath: '/en/donate/result',
  })
}

/** What the gateway page does when the tester chooses: settle, then a signed webhook. */
async function gatewaySays(reference: string, outcome: 'confirmed' | 'failed' | 'cancelled') {
  const charge = await dev.settleDevCharge(payload, reference, outcome)
  const body = dev.devWebhookBody(charge!)
  return deliver(body)
}

const deliver = (body: string, signature?: string) =>
  service.handleWebhook(
    payload,
    dev.DEVELOPMENT_PROVIDER,
    body,
    new Headers({ [dev.SIGNATURE_HEADER]: signature ?? dev.signDevWebhook(body) }),
  )

const events = async (paymentId: number | string) =>
  (
    await payload.find({
      collection: 'payment-events' as never,
      where: { payment: { equals: paymentId } },
      sort: 'occurredAt',
      pagination: false,
      overrideAccess: true,
    })
  ).docs as unknown as { type: string; providerEventId?: string | null; detail?: string | null }[]

const statusOf = async (id: number | string) =>
  (
    (await payload.findByID({
      collection: 'payments' as never,
      id,
      overrideAccess: true,
    })) as unknown as { status: string }
  ).status

const subject = () => `synthetic-${randomUUID()}`

describe('starting a payment', () => {
  it('opens a pending payment with a reference and sends the payer to the gateway page', async () => {
    const s = subject()
    const { payment, checkoutUrl } = await begin(s)
    expect(payment.reference).toMatch(/^P[A-Z0-9]{16}$/)
    expect(checkoutUrl.endsWith(`/dev-gateway/${payment.reference}`)).toBe(true)
    expect(await statusOf(payment.id)).toBe('pending')
    expect(payment).toMatchObject({ amountMinor: 150050, currency: 'LKR', provider: 'development' })
  })

  it('reuses the open payment when the payer submits twice, also at once (AC-059)', async () => {
    const s = subject()
    const [a, b] = await Promise.all([begin(s), begin(s)])
    const c = await begin(s)
    expect(new Set([a.payment.reference, b.payment.reference, c.payment.reference]).size).toBe(1)
    const all = await payload.count({
      collection: 'payments' as never,
      where: { subject: { equals: s } },
      overrideAccess: true,
    })
    expect(all.totalDocs).toBe(1)
  })

  it('refuses an amount that is not a positive whole number of minor units', async () => {
    await expect(begin(subject(), 1.5)).rejects.toThrow(/not valid/)
    await expect(begin(subject(), 0)).rejects.toThrow(/not valid/)
  })
})

describe('confirmation (AC-052, AC-053)', () => {
  it('a return from the gateway with nothing confirmed leaves the payment unpaid', async () => {
    const s = subject()
    const { payment } = await begin(s)
    // The browser comes back before the bank has said anything.
    const after = await service.verifyPayment(payload, payment.reference, 'return')
    expect(after?.status).toBe('pending')
    expect(confirmedSubjects).not.toContain(s)
    expect((await events(payment.id)).map((e) => e.type)).toContain('return-unverified')
  })

  it('a signed webhook confirms once, however often it and a verification repeat', async () => {
    const s = subject()
    const { payment } = await begin(s)
    const charge = await dev.settleDevCharge(payload, payment.reference, 'confirmed')
    const body = dev.devWebhookBody(charge!)
    for (let i = 0; i < 6; i++) expect((await deliver(body)).status).toBe(200)
    await service.verifyPayment(payload, payment.reference)
    await service.verifyPayment(payload, payment.reference, 'return')
    expect(await statusOf(payment.id)).toBe('confirmed')
    expect((await events(payment.id)).filter((e) => e.type === 'confirmed')).toHaveLength(1)
    expect(confirmedSubjects.filter((x) => x === s)).toHaveLength(1)
  })

  it('a verification alone also confirms, server to server', async () => {
    const s = subject()
    const { payment } = await begin(s)
    await dev.settleDevCharge(payload, payment.reference, 'confirmed')
    const after = await service.verifyPayment(payload, payment.reference, 'return')
    expect(after?.status).toBe('confirmed')
    expect(confirmedSubjects.filter((x) => x === s)).toHaveLength(1)
  })
})

describe('webhooks that prove nothing (AC-054)', () => {
  it('a missing or wrong signature changes nothing and is recorded as rejected', async () => {
    const { payment } = await begin(subject())
    const charge = await dev.settleDevCharge(payload, payment.reference, 'confirmed')
    const body = dev.devWebhookBody(charge!)
    expect((await deliver(body, 'f'.repeat(64))).status).toBe(400)
    expect(
      (await service.handleWebhook(payload, dev.DEVELOPMENT_PROVIDER, body, new Headers())).status,
    ).toBe(400)
    expect(await statusOf(payment.id)).toBe('pending')
    const rejected = (await events(payment.id)).filter((e) => e.type === 'webhook-rejected')
    expect(rejected).toHaveLength(1)
    expect(rejected[0]?.detail).toBe('signature')
  })

  it('a webhook for a provider that is not registered is not found', async () => {
    expect(
      (await service.handleWebhook(payload, 'no-such-provider', '{}', new Headers())).status,
    ).toBe(404)
  })
})

describe('money that does not match (AC-055)', () => {
  it('a confirmation for another amount makes an exception, never a paid payment', async () => {
    const s = subject()
    const { payment } = await begin(s, 100000)
    await dev.settleDevCharge(payload, payment.reference, 'confirmed')
    const body = JSON.stringify({
      eventId: `${payment.reference}:tampered`,
      reference: payment.reference,
      outcome: 'confirmed',
      amountMinor: 100,
      currency: 'LKR',
    })
    expect((await deliver(body)).status).toBe(200)
    expect(await statusOf(payment.id)).toBe('exception')
    expect((await events(payment.id)).map((e) => e.type)).toContain('mismatch')
    expect(confirmedSubjects).not.toContain(s)
    // A later, correct confirmation does not pay it either: a person decides.
    await gatewaySays(payment.reference, 'confirmed')
    expect(await statusOf(payment.id)).toBe('exception')
    expect(confirmedSubjects).not.toContain(s)
  })
})

describe('failure, cancellation and trying again (AC-060)', () => {
  it('after a decline the payer can pay again, and exactly one payment is confirmed', async () => {
    const s = subject()
    const first = await begin(s)
    await gatewaySays(first.payment.reference, 'failed')
    expect(await statusOf(first.payment.id)).toBe('failed')
    const second = await begin(s)
    expect(second.payment.reference).not.toBe(first.payment.reference)
    await gatewaySays(second.payment.reference, 'cancelled')
    expect(await statusOf(second.payment.id)).toBe('cancelled')
    const third = await begin(s)
    await gatewaySays(third.payment.reference, 'confirmed')
    const paid = await payload.count({
      collection: 'payments' as never,
      where: { and: [{ subject: { equals: s } }, { status: { equals: 'confirmed' } }] },
      overrideAccess: true,
    })
    expect(paid.totalDocs).toBe(1)
    expect(confirmedSubjects.filter((x) => x === s)).toHaveLength(1)
    // Once paid, a new payment for the subject is refused.
    await expect(begin(s)).rejects.toThrow(/already been paid/)
  })

  it('a declined reference is never charged later', async () => {
    const { payment } = await begin(subject())
    await gatewaySays(payment.reference, 'failed')
    const again = await dev.settleDevCharge(payload, payment.reference, 'confirmed')
    expect(again?.outcome).toBe('failed')
  })
})

describe('history (AC-062)', () => {
  it('pending, confirmed and refunded are recorded in time order and cannot be changed', async () => {
    const staffId = (
      await payload.create({
        collection: 'users',
        data: {
          email: `payments-${randomUUID()}@example.test`,
          name: 'Synthetic Staff',
          signInMethod: 'google',
          status: 'active',
          roles: [],
        },
        overrideAccess: true,
      })
    ).id
    const s = subject()
    const { payment } = await begin(s)
    await gatewaySays(payment.reference, 'confirmed')
    await expect(service.recordRefund(payload, payment.id, staffId, '  ')).rejects.toThrow(/reason/)
    await service.recordRefund(payload, payment.id, staffId, 'Synthetic refund')
    expect(await statusOf(payment.id)).toBe('refunded')
    expect(refundedSubjects).toContain(s)
    const types = (await events(payment.id)).map((e) => e.type)
    expect(types).toEqual(['created', 'checkout-started', 'confirmed', 'refunded'])
    // The ledger is insert-only in the database, whatever the caller (D-021, D-040).
    await expect(
      payload.db.updateOne({
        collection: 'payment-events' as never,
        where: { payment: { equals: payment.id } },
        data: { detail: 'changed' } as never,
      }),
    ).rejects.toThrow()
    await expect(
      payload.db.deleteMany({
        collection: 'payment-events' as never,
        where: { payment: { equals: payment.id } },
      }),
    ).rejects.toThrow()
  })
})

describe('who can see or change payments (D-098)', () => {
  it('nobody writes a payment or an event through the API, and the public reads none', async () => {
    const { payment } = await begin(subject())
    await expect(
      payload.update({
        collection: 'payments' as never,
        id: payment.id,
        data: { status: 'confirmed' } as never,
        overrideAccess: true,
      }),
    ).rejects.toThrow(/payment service only/)
    await expect(
      payload.find({ collection: 'payments' as never, overrideAccess: false }),
    ).rejects.toThrow()
    await expect(
      payload.find({ collection: 'payment-events' as never, overrideAccess: false }),
    ).rejects.toThrow()
  })
})

describe('production (A-067)', () => {
  it('has no gateway: a payment cannot start, and the development webhook is not found', async () => {
    const e = (await import('../../src/modules/system/env')).getEnv() as { IADP_ENV: string }
    const was = e.IADP_ENV
    e.IADP_ENV = 'production'
    try {
      await expect(begin(subject())).rejects.toThrow(/not available/)
      expect((await deliver('{}')).status).toBe(404)
    } finally {
      e.IADP_ENV = was
    }
  })
})

describe('review of the payment core (2026-10-20)', () => {
  it('a second confirmation or a later failure of a paid payment is recorded, never dropped (findings 1, 3)', async () => {
    const s = subject()
    const { payment } = await begin(s)
    await gatewaySays(payment.reference, 'confirmed')
    const again = (eventId: string, outcome: string, amountMinor = 150050) =>
      JSON.stringify({
        eventId,
        reference: payment.reference,
        outcome,
        amountMinor,
        currency: 'LKR',
      })
    await deliver(again(`${payment.reference}:second-charge`, 'confirmed'))
    await deliver(again(`${payment.reference}:later-failure`, 'failed'))
    await deliver(again(`${payment.reference}:other-amount`, 'confirmed', 999))
    expect(await statusOf(payment.id)).toBe('confirmed')
    const mismatches = (await events(payment.id)).filter((e) => e.type === 'mismatch')
    expect(mismatches.map((e) => e.detail)).toEqual([
      'confirmed again while confirmed',
      'failed while confirmed',
      'amount or currency differs, while confirmed',
    ])
    expect(confirmedSubjects.filter((x) => x === s)).toHaveLength(1)
  })

  it('the checkout is started once per payment and its address reused (finding 2)', async () => {
    const s = subject()
    const first = await begin(s)
    const again = await Promise.all([begin(s), begin(s), begin(s)])
    for (const r of again) expect(r.checkoutUrl).toBe(first.checkoutUrl)
    const charges = await payload.count({
      collection: 'dev-gateway-charges' as never,
      where: { reference: { equals: first.payment.reference } },
      overrideAccess: true,
    })
    expect(charges.totalDocs).toBe(1)
    const started = (await events(first.payment.id)).filter((e) => e.type === 'checkout-started')
    expect(started).toHaveLength(1)
  })

  it('a result page outside the site is refused (finding 6)', async () => {
    await expect(
      service.beginPayment(payload, {
        purpose: 'donation',
        subject: subject(),
        entity: academy,
        site: main,
        money: LKR(1000),
        description: 'Synthetic',
        resultPath: '//evil.example/x',
      }),
    ).rejects.toThrow(/path of this site/)
  })
})

describe('second review (2026-10-20)', () => {
  it('"still pending" about a paid payment is recorded as a mismatch (finding 1)', async () => {
    const { payment } = await begin(subject())
    await gatewaySays(payment.reference, 'confirmed')
    await deliver(
      JSON.stringify({
        eventId: `${payment.reference}:late-pending`,
        reference: payment.reference,
        outcome: 'pending',
        amountMinor: 150050,
        currency: 'LKR',
      }),
    )
    expect(await statusOf(payment.id)).toBe('confirmed')
    expect(
      (await events(payment.id)).filter((e) => e.type === 'mismatch').map((e) => e.detail),
    ).toEqual(['pending while confirmed'])
  })

  it('a confirmation its subject refuses is rolled back and becomes a visible exception (finding 4)', async () => {
    const s = subject()
    service.registerPurpose('donation', {
      async onConfirmed(_req, p) {
        if (p.subject === s) throw new service.SubjectRefused('synthetic refusal')
        confirmedSubjects.push(p.subject)
      },
    })
    const { payment } = await begin(s)
    await gatewaySays(payment.reference, 'confirmed')
    expect(await statusOf(payment.id)).toBe('exception')
    const types = (await events(payment.id)).map(
      (e) => `${e.type}${e.detail ? `: ${e.detail}` : ''}`,
    )
    expect(types).not.toContain('confirmed')
    expect(types).toContain('mismatch: refused by its donation: synthetic refusal')
    expect(confirmedSubjects).not.toContain(s)
  })
})

describe('third review (2026-10-20)', () => {
  it("a refused confirmation's retries add nothing, and a payment settled meanwhile keeps its status", async () => {
    const s = subject()
    service.registerPurpose('donation', {
      async onConfirmed(_req, p) {
        if (p.subject === s) throw new service.SubjectRefused('synthetic refusal')
        confirmedSubjects.push(p.subject)
      },
    })
    const { payment } = await begin(s)
    const charge = await dev.settleDevCharge(payload, payment.reference, 'confirmed')
    const body = dev.devWebhookBody(charge!)
    for (let i = 0; i < 4; i++) await deliver(body)
    expect(await statusOf(payment.id)).toBe('exception')
    expect((await events(payment.id)).filter((e) => e.type === 'mismatch')).toHaveLength(1)
  })
})

describe('the payment exceptions view (F-086, AC-185, R-304)', () => {
  const finance = async (keys: string[]) => {
    const roles = []
    for (const key of keys) {
      const role = (
        await payload.find({ collection: 'roles', where: { key: { equals: key } }, limit: 1 })
      ).docs[0]!
      roles.push({ role: role.id, site: null })
    }
    const doc = await payload.create({
      collection: 'users',
      data: {
        email: `finance-${randomUUID()}@example.test`,
        name: 'Synthetic Finance',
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
  let financeRole: string
  beforeAll(async () => {
    // A synthetic finance role for the test: payments.read and payments.manage, held by no default role.
    financeRole = `finance-${randomUUID().slice(0, 6)}`
    await payload.create({
      collection: 'roles',
      data: {
        key: financeRole,
        name: 'Synthetic finance',
        description: 'Test only',
        permissions: ['payments.read', 'payments.manage'],
        locked: false,
      } as never,
      overrideAccess: true,
    })
  })

  it('a payment whose webhook signature failed appears with the reason and stays unconfirmed (AC-185)', async () => {
    const { exceptions } = { exceptions: await import('../../src/modules/payments/exceptions') }
    const s = subject()
    const { payment } = await begin(s)
    const charge = await dev.settleDevCharge(payload, payment.reference, 'confirmed')
    expect((await deliver(dev.devWebhookBody(charge!), '0'.repeat(64))).status).toBe(400)
    const user = await finance([financeRole])
    const view = await exceptions.paymentExceptions(payload, user)
    const row = view.rows.find((r) => r.reference === payment.reference)
    expect(row?.reasons).toEqual(['Webhook rejected (signature)'])
    expect(row?.status).toBe('pending')
    expect(confirmedSubjects).not.toContain(s)
  })

  it('a person records what was done, which takes it off the view and stays in its history', async () => {
    const { exceptions } = { exceptions: await import('../../src/modules/payments/exceptions') }
    const { payment } = await begin(subject())
    await deliver(
      JSON.stringify({
        eventId: `${payment.reference}:short`,
        reference: payment.reference,
        outcome: 'confirmed',
        amountMinor: 1,
        currency: 'LKR',
      }),
    )
    const user = await finance([financeRole])
    await expect(service.resolveException(payload, payment.id, user.id, ' ')).rejects.toThrow(
      /Say what/,
    )
    await service.resolveException(payload, payment.id, user.id, 'Refunded at the provider')
    const view = await exceptions.paymentExceptions(payload, user)
    expect(view.rows.find((r) => r.reference === payment.reference)).toBeUndefined()
    expect(await statusOf(payment.id)).toBe('exception')
    const resolved = (await events(payment.id)).find((e) => e.type === 'resolved')
    expect(resolved?.detail).toBe('Refunded at the provider')
  })

  it('a payment pending too long appears; content staff read no exceptions', async () => {
    const { exceptions } = { exceptions: await import('../../src/modules/payments/exceptions') }
    const { payment } = await begin(subject())
    const later = new Date(Date.now() + 25 * 3600_000)
    const user = await finance([financeRole])
    const view = await exceptions.paymentExceptions(payload, user, later)
    expect(view.rows.find((r) => r.reference === payment.reference)?.reasons).toEqual([
      expect.stringMatching(/^Pending for 2[45] hours$/),
    ])
    const contentOnly = await finance(['publisher'])
    await expect(exceptions.paymentExceptions(payload, contentOnly)).rejects.toThrow()
  })
})

describe('review of the exceptions view (2026-10-20)', () => {
  it('says how many payments need a person in all', async () => {
    const exceptions = await import('../../src/modules/payments/exceptions')
    const role = `finance-${randomUUID().slice(0, 6)}`
    const r = await payload.create({
      collection: 'roles',
      data: {
        key: role,
        name: 'Synthetic finance',
        description: 'Test only',
        permissions: ['payments.read'],
        locked: false,
      } as never,
      overrideAccess: true,
    })
    const doc = await payload.create({
      collection: 'users',
      data: {
        email: `fin-${randomUUID()}@example.test`,
        name: 'Synthetic',
        signInMethod: 'google',
        status: 'active',
        roles: [{ role: r.id, site: null }],
      },
      overrideAccess: true,
    })
    const user = {
      ...(await payload.findByID({
        collection: 'users',
        id: doc.id,
        depth: 1,
        overrideAccess: true,
      })),
      collection: 'users' as const,
    }
    const view = await exceptions.paymentExceptions(payload, user)
    expect(view.total).toBeGreaterThanOrEqual(view.rows.length)
  })
})
