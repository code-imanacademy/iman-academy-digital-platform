// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T12:00Z | Version: 1
// Funds and campaigns (F-039, R-118 to R-126; A-068, A-069): what a donation is given to. A fund
// is permanent; a campaign is a fund with dates, shown publicly only between them (AC-065), and
// may show a target and its progress when switched on (AC-066). Every fund belongs to its site's
// legal entity (A-068). Progress counts confirmed donations only (A-069). Pure, except the reads.
import type { Payload, Where } from 'payload'

import { DEFAULT_CURRENCY, type Currency } from '../payments/money'

type Id = number | string

export const FUNDS = 'funds'
export const DONATIONS = 'donations'
export const RECEIPTS = 'receipts'

/** The public address of a fund or campaign (SCR-027). */
export const GIVE_BASE = '/en/support-us/give'
export const fundHref = (slug: string) => `${GIVE_BASE}/${slug}`

/** The donate page (SCR-028) and the donor's result page (SCR-029). */
export const DONATE_PATH = '/en/donate'
export const DONATE_RESULT_PATH = '/en/donate/result'

export const FUND_KINDS = [
  { label: 'Fund (permanent)', value: 'fund' },
  { label: 'Campaign (with dates)', value: 'campaign' },
] as const

/**
 * The classification of a fund. Which funds are restricted, and to what, is the owner's (U-033,
 * R-120); a restricted fund names its purpose in the field below, and money given to it stays in it.
 */
export const FUND_CLASSES = [
  { label: 'Unrestricted', value: 'unrestricted' },
  { label: 'Restricted to a purpose', value: 'restricted' },
] as const

export interface FundLike {
  id: Id
  title: string
  slug: string
  kind: 'fund' | 'campaign'
  startsAt?: string | null
  endsAt?: string | null
  showTarget?: boolean | null
  targetMinor?: number | null
  acceptingDonations?: boolean | null
  currency?: Currency | null
}

/** What the public may read of funds, at a moment: published, and a campaign inside its dates. */
export function publicFundsWhere(now: Date): Where {
  const at = now.toISOString()
  return {
    and: [
      { _status: { equals: 'published' } },
      {
        or: [
          { kind: { equals: 'fund' } },
          {
            and: [
              { kind: { equals: 'campaign' } },
              { startsAt: { less_than_equal: at } },
              { or: [{ endsAt: { exists: false } }, { endsAt: { greater_than: at } }] },
            ],
          },
        ],
      },
    ],
  }
}

/** Whether a fund takes donations at a moment: switched on and, for a campaign, inside its dates. */
export function acceptsDonations(fund: FundLike, now = new Date()): boolean {
  if (fund.acceptingDonations === false) return false
  if (fund.kind !== 'campaign') return true
  const t = now.getTime()
  if (!fund.startsAt || new Date(fund.startsAt).getTime() > t) return false
  return !fund.endsAt || new Date(fund.endsAt).getTime() > t
}

/** The fund's currency: LKR until more are accepted (U-027). */
export const fundCurrency = (fund: FundLike): Currency => fund.currency ?? DEFAULT_CURRENCY

/** The published fund of a site at a slug, read with the public's access, or null. */
export async function findPublicFund(payload: Payload, site: Id, slug: string) {
  const found = await payload.find({
    collection: FUNDS as never,
    where: { and: [{ site: { equals: site } }, { slug: { equals: slug } }] },
    limit: 1,
    depth: 1,
    overrideAccess: false,
  })
  return (found.docs[0] as unknown as (FundLike & Record<string, unknown>) | undefined) ?? null
}

/** The published funds of a site that take donations now, for the donate page. */
export async function listOpenFunds(payload: Payload, site: Id, now = new Date()) {
  const found = await payload.find({
    collection: FUNDS as never,
    where: { site: { equals: site } },
    sort: ['order', 'title'],
    limit: 100,
    depth: 0,
    overrideAccess: false,
  })
  return (found.docs as unknown as FundLike[]).filter((f) => acceptsDonations(f, now))
}

/**
 * The confirmed total of a fund, in its currency (A-069: confirmed donations only; refunded ones
 * are not confirmed). Only ever one fund, so one entity (AC-064).
 */
export async function fundProgress(payload: Payload, fund: FundLike): Promise<number> {
  const found = await payload.find({
    collection: DONATIONS as never,
    where: {
      and: [
        { fund: { equals: fund.id } },
        { status: { equals: 'confirmed' } },
        { currency: { equals: fundCurrency(fund) } },
      ],
    },
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
  return (found.docs as unknown as { amountMinor: number }[]).reduce(
    (sum, d) => sum + d.amountMinor,
    0,
  )
}
