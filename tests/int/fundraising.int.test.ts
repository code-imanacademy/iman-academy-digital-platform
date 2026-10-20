// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T13:40Z | Version: 1
// Integration tests of funds, donations and receipts with the development gateway, against the
// test database (F-039 to F-041; A-067 to A-069; AC-053, AC-058, AC-063 to AC-065, AC-067, AC-069,
// AC-072, AC-074). Funds are published through the editorial workflow; donations come in through
// the donate rules as a visitor's form would; the gateway confirms by its signed webhook.
// Synthetic people, amounts and funds only (R-041).
import { randomUUID } from 'node:crypto'

import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload
let workflow: typeof import('../../src/modules/workflow/service')
let donate: typeof import('../../src/modules/fundraising/donate')
let dev: typeof import('../../src/modules/payments/providers/development')
let service: typeof import('../../src/modules/payments/service')

// Visitors are told apart by this header here, as behind the production proxy (D-092).
process.env.IADP_CLIENT_IP_HEADER = 'x-real-ip'

const TRUST_HOST = `trust-${randomUUID().slice(0, 6)}.test`
let mainUrl: string

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  workflow = await import('../../src/modules/workflow/service')
  donate = await import('../../src/modules/fundraising/donate')
  dev = await import('../../src/modules/payments/providers/development')
  service = await import('../../src/modules/payments/service')
  mainUrl = (await import('../../src/modules/system/env'))
    .getEnv()
    .SITE_URL_MAIN.replace(/\/+$/, '')
})

afterAll(async () => {
  if (payload) {
    await payload.update({ collection: 'sites', id: siteId.trust, data: { domain: null } })
    await payload.destroy()
  }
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

async function staff(roleKeys: string[], siteKey: 'main' | 'trust') {
  const site = (await one('sites', siteKey)).id
  const roles = []
  for (const key of roleKeys) roles.push({ role: (await one('roles', key)).id, site })
  const doc = await payload.create({
    collection: 'users',
    data: {
      email: `fund-${randomUUID()}@example.test`,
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
type SiteKey = 'main' | 'trust'
const team = {} as Record<SiteKey, { officer: Staff; reviewer: Staff; publisher: Staff }>
const siteId = {} as Record<SiteKey, number>
const host = { main: 'localhost:3100', trust: '' }
let contributor: Staff

beforeAll(async () => {
  for (const key of ['main', 'trust'] as const) {
    team[key] = {
      officer: await staff(['fundraising-officer'], key),
      reviewer: await staff(['content-reviewer'], key),
      publisher: await staff(['publisher'], key),
    }
    siteId[key] = (await one('sites', key)).id as number
  }
  contributor = await staff(['content-contributor'], 'main')
  await payload.update({ collection: 'sites', id: siteId.trust, data: { domain: TRUST_HOST } })
  host.trust = `${TRUST_HOST}:3100`
})

const short = () => randomUUID().slice(0, 8)

async function publishedFund(site: SiteKey, data: Record<string, unknown> = {}) {
  const t = team[site]
  const fund = await payload.create({
    collection: 'funds',
    data: {
      title: `Synthetic fund ${short()}`,
      slug: `fund-${short()}`,
      site: siteId[site],
      summary: 'A synthetic fund for tests.',
      minimumMinor: 10000,
      ...data,
    } as never,
    draft: true,
    overrideAccess: false,
    user: t.officer,
  })
  for (const [u, step] of [
    [t.officer, 'submit'],
    [t.reviewer, 'approve'],
    [t.publisher, 'publish'],
  ] as const)
    await workflow.applyTransition(await createLocalReq({ user: u as never }, payload), {
      collection: 'funds',
      id: fund.id,
      transition: step,
    })
  return fund
}

const octet = () => Math.floor(Math.random() * 254) + 1
function give(site: SiteKey, form: Record<string, unknown>) {
  return donate.submitDonation(payload, {
    // A new source each time, so the rate limit does not get in the way of other tests.
    headers: new Headers({ host: host[site], 'x-real-ip': `10.${octet()}.${octet()}.${octet()}` }),
    form: { donorName: 'Synthetic Donor', donorEmail: 'donor@example.test', ...form },
  })
}

const referenceOf = (checkoutUrl: string) => decodeURIComponent(checkoutUrl.split('/').pop()!)

async function pay(checkoutUrl: string, outcome: 'confirmed' | 'failed' = 'confirmed') {
  const charge = await dev.settleDevCharge(payload, referenceOf(checkoutUrl), outcome)
  const body = dev.devWebhookBody(charge!)
  return service.handleWebhook(
    payload,
    dev.DEVELOPMENT_PROVIDER,
    body,
    new Headers({ [dev.SIGNATURE_HEADER]: dev.signDevWebhook(body) }),
  )
}

async function donationOf(checkoutUrl: string) {
  const payment = (
    await payload.find({
      collection: 'payments',
      where: { reference: { equals: referenceOf(checkoutUrl) } },
      limit: 1,
      overrideAccess: true,
    })
  ).docs[0]!
  return payload.findByID({ collection: 'donations', id: payment.subject, overrideAccess: true })
}

const receiptsOf = async (donation: number | string) =>
  (
    await payload.find({
      collection: 'receipts',
      where: { donation: { equals: donation } },
      overrideAccess: true,
    })
  ).docs

describe('funds (F-039)', () => {
  it("takes its site's legal entity, and its site never changes (A-068)", async () => {
    const fund = await publishedFund('trust')
    const entity = await payload.findByID({
      collection: 'legal-entities',
      id: (typeof fund.entity === 'object' ? fund.entity!.id : fund.entity) as number,
      overrideAccess: true,
    })
    expect(entity.key).toBe('trust')
    await expect(
      payload.update({
        collection: 'funds',
        id: fund.id,
        data: { site: siteId.main },
        draft: true,
        overrideAccess: false,
        user: team.trust.officer,
      }),
    ).rejects.toThrow()
  })

  it('a content contributor without the fundraising role cannot make one', async () => {
    await expect(
      payload.create({
        collection: 'funds',
        data: {
          title: 'Synthetic',
          slug: `fund-${short()}`,
          site: siteId.main,
          summary: 'x',
        } as never,
        draft: true,
        overrideAccess: false,
        user: contributor,
      }),
    ).rejects.toThrow()
  })

  it('a restricted fund names its purpose; a campaign needs its dates', async () => {
    const base = { title: 'S', slug: `fund-${short()}`, site: siteId.main, summary: 'x' }
    const make = (data: Record<string, unknown>) =>
      payload.create({
        collection: 'funds',
        data: { ...base, slug: `fund-${short()}`, ...data } as never,
        draft: true,
        overrideAccess: false,
        user: team.main.officer,
      })
    await expect(make({ classification: 'restricted' })).rejects.toThrow(/names what/)
    await expect(make({ kind: 'campaign' })).rejects.toThrow(/start date/)
  })

  it('a campaign is public only between its dates (AC-065)', async () => {
    const day = 24 * 3600 * 1000
    const now = Date.now()
    const running = await publishedFund('main', {
      kind: 'campaign',
      startsAt: new Date(now - day).toISOString(),
      endsAt: new Date(now + day).toISOString(),
    })
    const future = await publishedFund('main', {
      kind: 'campaign',
      startsAt: new Date(now + day).toISOString(),
    })
    const ended = await publishedFund('main', {
      kind: 'campaign',
      startsAt: new Date(now - 2 * day).toISOString(),
      endsAt: new Date(now - day).toISOString(),
    })
    const seen = async (id: number | string) =>
      (
        await payload.find({
          collection: 'funds',
          where: { id: { equals: id } },
          overrideAccess: false,
        })
      ).totalDocs
    expect(await seen(running.id)).toBe(1)
    expect(await seen(future.id)).toBe(0)
    expect(await seen(ended.id)).toBe(0)
    const result = await give('main', { fund: String(ended.id), amount: '500' })
    expect(result.ok).toBe(false)
  })
})

describe('donations (F-040)', () => {
  it('a donation with no fund, or a fund of another site, is refused (AC-063)', async () => {
    expect(await give('main', { amount: '500' })).toMatchObject({ ok: false, status: 400 })
    const trustFund = await publishedFund('trust')
    expect(await give('main', { fund: String(trustFund.id), amount: '500' })).toMatchObject({
      ok: false,
    })
    const orphans = await payload.count({
      collection: 'donations',
      where: { fund: { exists: false } },
      overrideAccess: true,
    })
    expect(orphans.totalDocs).toBe(0)
  })

  it('1,500.50 LKR is stored as 150050 LKR and confirmed once, with one receipt (AC-058, AC-053, AC-072)', async () => {
    const fund = await publishedFund('main')
    const result = await give('main', { fund: String(fund.id), amount: '1,500.50' })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.checkoutUrl.startsWith(`${mainUrl}/dev-gateway/P`)).toBe(true)
    const before = await donationOf(result.checkoutUrl)
    expect(before).toMatchObject({
      amountMinor: 150050,
      currency: 'LKR',
      status: 'awaiting-payment',
    })
    expect(await receiptsOf(before.id)).toHaveLength(0)
    for (let i = 0; i < 6; i++) await pay(result.checkoutUrl)
    await service.verifyPayment(payload, referenceOf(result.checkoutUrl), 'return')
    const after = await donationOf(result.checkoutUrl)
    expect(after.status).toBe('confirmed')
    const receipts = await receiptsOf(after.id)
    expect(receipts).toHaveLength(1)
    expect(receipts[0]!.number).toMatch(/^IA-\d{4}-\d{6}$/)
    const mail = await payload.count({
      collection: 'outbox-messages',
      where: { idempotencyKey: { equals: `fundraising.receipt:${after.id}` } },
      overrideAccess: true,
    })
    expect(mail.totalDocs).toBe(1)
  })

  it('a declined payment confirms nothing and issues no receipt (AC-072)', async () => {
    const fund = await publishedFund('main')
    const result = await give('main', { fund: String(fund.id), amount: '700' })
    if (!result.ok) throw new Error(result.error)
    await pay(result.checkoutUrl, 'failed')
    const after = await donationOf(result.checkoutUrl)
    expect(after.status).toBe('awaiting-payment')
    expect(await receiptsOf(after.id)).toHaveLength(0)
  })

  it('refuses amounts that are not money, or below the fund minimum', async () => {
    const fund = await publishedFund('main')
    for (const amount of ['', 'abc', '1.505', '-5', '50'])
      expect((await give('main', { fund: String(fund.id), amount })).ok).toBe(false)
  })

  it("a Trust gift is the Trust's: its own entity, receipt sequence and wording (AC-074, AC-064)", async () => {
    const fund = await publishedFund('trust')
    const result = await give('trust', { fund: String(fund.id), amount: '2500' })
    if (!result.ok) throw new Error(result.error)
    const { port } = new URL(mainUrl)
    expect(
      result.checkoutUrl.startsWith(`http://${TRUST_HOST}${port ? `:${port}` : ''}/dev-gateway/`),
    ).toBe(true)
    await pay(result.checkoutUrl)
    const donation = await donationOf(result.checkoutUrl)
    const receipt = (await receiptsOf(donation.id))[0]!
    expect(receipt.number).toMatch(/^IAT-\d{4}-\d{6}$/)
    const entity = await payload.findByID({
      collection: 'legal-entities',
      id: (typeof receipt.entity === 'object' ? receipt.entity.id : receipt.entity) as number,
      overrideAccess: true,
    })
    expect(entity.key).toBe('trust')
    const message = (
      await payload.find({
        collection: 'outbox-messages',
        where: { idempotencyKey: { equals: `fundraising.receipt:${donation.id}` } },
        overrideAccess: true,
      })
    ).docs[0]!
    expect(message.subject).toContain('Iman Academy Trust')
    expect(message.body).toContain('Received by: Iman Academy Trust')
    // No total of either entity includes the other's money: each donation has one entity.
    const mixed = await payload.count({
      collection: 'donations',
      where: {
        and: [
          { fund: { equals: fund.id } },
          {
            entity: { not_equals: typeof fund.entity === 'object' ? fund.entity!.id : fund.entity },
          },
        ],
      },
      overrideAccess: true,
    })
    expect(mixed.totalDocs).toBe(0)
  })

  it("a donation's fund never changes, by anyone (AC-067 while U-054 is open)", async () => {
    const fund = await publishedFund('main')
    const other = await publishedFund('main')
    const result = await give('main', { fund: String(fund.id), amount: '500' })
    if (!result.ok) throw new Error(result.error)
    const donation = await donationOf(result.checkoutUrl)
    await expect(
      payload.update({
        collection: 'donations',
        id: donation.id,
        data: { fund: other.id },
        overrideAccess: true,
        context: { iadpFundraising: true },
      }),
    ).rejects.toThrow(/never changes/)
  })
})

describe("donors' privacy (AC-069, R-129)", () => {
  it('the public and content staff read no donation, receipt or donor detail', async () => {
    for (const collection of ['donations', 'receipts'] as const) {
      const anonymous = await payload
        .find({ collection, overrideAccess: false })
        .then((r) => r.totalDocs)
        .catch(() => 0)
      expect(anonymous).toBe(0)
      const contentStaff = await payload
        .find({ collection, overrideAccess: false, user: contributor })
        .then((r) => r.totalDocs)
        .catch(() => 0)
      expect(contentStaff).toBe(0)
    }
  })

  it("a site's fundraising officer reads its donations and none of the other site's", async () => {
    const fund = await publishedFund('trust')
    const result = await give('trust', { fund: String(fund.id), amount: '500' })
    if (!result.ok) throw new Error(result.error)
    const mainOfficerSees = await payload.find({
      collection: 'donations',
      where: { fund: { equals: fund.id } },
      overrideAccess: false,
      user: team.main.officer,
    })
    expect(mainOfficerSees.totalDocs).toBe(0)
    const trustOfficerSees = await payload.find({
      collection: 'donations',
      where: { fund: { equals: fund.id } },
      overrideAccess: false,
      user: team.trust.officer,
    })
    expect(trustOfficerSees.totalDocs).toBe(1)
  })
})

describe('second review of fundraising (2026-10-20)', () => {
  it('a receipt email is seen only with the donor compartment, not with the audit log alone (finding 3)', async () => {
    const fund = await publishedFund('main')
    const result = await give('main', { fund: String(fund.id), amount: '900' })
    if (!result.ok) throw new Error(result.error)
    await pay(result.checkoutUrl)
    const donation = await donationOf(result.checkoutUrl)
    const key = `fundraising.receipt:${donation.id}`
    const admin = await staff(['system-administrator'], 'main')
    const auditorWithDonors = await staff(['system-administrator', 'fundraising-officer'], 'main')
    // Without the audit log permission the outbox is refused outright, which is seeing none.
    const sees = (user: Staff) =>
      payload
        .find({
          collection: 'outbox-messages',
          where: { idempotencyKey: { equals: key } },
          overrideAccess: false,
          user,
        })
        .then((r) => r.totalDocs)
        .catch(() => 0)
    expect(await sees(admin)).toBe(0)
    expect(await sees(auditorWithDonors)).toBe(1)
    expect(await sees(team.main.officer)).toBe(0)
  })

  it("a donation is refused unless it carries its fund's entity and site (finding 5)", async () => {
    const fund = await publishedFund('main')
    const trust = (
      await payload.find({ collection: 'legal-entities', where: { key: { equals: 'trust' } } })
    ).docs[0]!
    await expect(
      payload.create({
        collection: 'donations',
        data: {
          reference: `DTEST${short()}`,
          fund: fund.id,
          entity: trust.id,
          site: siteId.main,
          amountMinor: 1000,
          currency: 'LKR',
          status: 'awaiting-payment',
          donorName: 'Synthetic',
          donorEmail: 'donor@example.test',
        } as never,
        overrideAccess: true,
        context: { iadpFundraising: true },
      }),
    ).rejects.toThrow(/its fund's entity/)
  })

  it('a gift above the configured largest is refused (fundraising.max-donation-minor)', async () => {
    const fund = await publishedFund('main')
    const result = await give('main', { fund: String(fund.id), amount: '10,000,000.01' })
    expect(result).toMatchObject({ ok: false, status: 400 })
  })
})
