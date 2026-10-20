// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T12:40Z | Version: 2 (2026-10-20: the largest gift is configuration, second review)
// A visitor's donation (F-040, R-127 to R-130, AC-063, AC-068, AC-069; SCR-027, SCR-028): the one
// way a gift enters the platform. The fund must be a published fund of the request's site that
// takes donations now (R-118: no donation without exactly one fund). The amount is parsed into
// minor units, never floating point (R-107). The donor is a guest (A-025): a name and an email for
// the receipt, and public recognition only if they tick it (R-129). A source sending too many is
// refused (the forms' rate limit, AC-039). The donation is made awaiting payment, then the payment
// service takes over (D-098); the payer is sent to the gateway's page on the site's own address,
// never one taken from the request (no open redirect).
import { randomBytes } from 'node:crypto'

import { createLocalReq, type Payload } from 'payload'
import { z } from 'zod'

import { DONATIONS_CONTEXT } from '../../collections/Donations'
import { getConfig } from '../config/service'
import { sourceAddress, sourceHash } from '../cms/form-guard'
import { siteForHost } from '../cms/site'
import { getEnv } from '../system/env'
import { parseAmount, formatMoney } from '../payments/money'
import { PaymentsUnavailable, beginPayment } from '../payments/service'
import {
  DONATE_RESULT_PATH,
  DONATIONS,
  FUNDS,
  acceptsDonations,
  fundCurrency,
  type FundLike,
} from './funds'

const RATE_WINDOW_MS = 60 * 60 * 1000

const fields = z.object({
  fund: z.coerce.number().int().positive(),
  amount: z.string().max(30),
  donorName: z.string().trim().min(2, 'Enter your name.').max(120),
  donorEmail: z.email('Enter an email address for your receipt.').max(200),
  recognition: z.enum(['on']).optional(),
  recognitionName: z.string().trim().max(80).optional(),
})

export type DonateResult =
  { ok: true; checkoutUrl: string } | { ok: false; status: number; error: string }

export const newDonationReference = () =>
  `D${randomBytes(9)
    .toString('base64url')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, 'X')}`

export async function submitDonation(
  payload: Payload,
  input: { headers: Headers; form: Record<string, unknown> },
): Promise<DonateResult> {
  const env = getEnv()
  const site = await siteForHost(payload, input.headers.get('host'))
  if (!site) return { ok: false, status: 404, error: 'Not found.' }
  const parsed = fields.safeParse(input.form)
  if (!parsed.success)
    return {
      ok: false,
      status: 400,
      error: parsed.error.issues[0]?.message ?? 'The form could not be read.',
    }
  const form = parsed.data

  // The public's own read: published, of this site, and a campaign only between its dates.
  const fund = (
    await payload.find({
      collection: FUNDS as never,
      where: { and: [{ id: { equals: form.fund } }, { site: { equals: site.id } }] },
      limit: 1,
      depth: 0,
      overrideAccess: false,
    })
  ).docs[0] as unknown as (FundLike & { entity: number; minimumMinor?: number | null }) | undefined
  if (!fund || !acceptsDonations(fund))
    return { ok: false, status: 400, error: 'This fund is not taking donations.' }

  const currency = fundCurrency(fund)
  const amountMinor = parseAmount(form.amount, currency)
  const minimum = fund.minimumMinor ?? 1
  if (amountMinor == null)
    return {
      ok: false,
      status: 400,
      error: 'Enter the amount in numbers, such as 5,000 or 2500.50.',
    }
  if (amountMinor < minimum)
    return {
      ok: false,
      status: 400,
      error: `The smallest donation is ${formatMoney({ amountMinor: minimum, currency })}.`,
    }
  // The largest single online gift is configuration (fundraising.max-donation-minor, A-069).
  const maximum = await getConfig(payload, 'fundraising.max-donation-minor', { site: site.id })
  if (amountMinor > maximum)
    return {
      ok: false,
      status: 400,
      error: `For a gift above ${formatMoney({ amountMinor: maximum, currency })}, please contact us.`,
    }

  const hash = sourceHash(
    env.PAYLOAD_SECRET,
    sourceAddress(input.headers, env.IADP_CLIENT_IP_HEADER),
  )
  const limit = await getConfig(payload, 'forms.rate-limit-per-hour', { site: site.id })
  const recent = await payload.count({
    collection: DONATIONS as never,
    where: {
      and: [
        { sourceHash: { equals: hash } },
        { createdAt: { greater_than: new Date(Date.now() - RATE_WINDOW_MS).toISOString() } },
      ],
    },
    overrideAccess: true,
  })
  if (recent.totalDocs >= limit)
    return { ok: false, status: 429, error: 'Too many attempts from here. Try again in an hour.' }

  const recognition = form.recognition === 'on'
  const req = await createLocalReq({}, payload)
  const donation = (await payload.create({
    collection: DONATIONS as never,
    data: {
      reference: newDonationReference(),
      fund: fund.id,
      entity: fund.entity,
      site: site.id,
      amountMinor,
      currency,
      status: 'awaiting-payment',
      donorName: form.donorName,
      donorEmail: form.donorEmail,
      recognition,
      recognitionName: recognition ? form.recognitionName || null : null,
      sourceHash: hash,
    } as never,
    overrideAccess: true,
    context: { [DONATIONS_CONTEXT]: true },
    req,
  })) as unknown as { id: number }

  try {
    const { checkoutUrl } = await beginPayment(payload, {
      purpose: 'donation',
      subject: donation.id,
      entity: fund.entity,
      site: site.id,
      money: { amountMinor, currency },
      description: `Donation to ${fund.title}`,
      resultPath: DONATE_RESULT_PATH,
    })
    return { ok: true, checkoutUrl }
  } catch (error) {
    if (error instanceof PaymentsUnavailable)
      return { ok: false, status: 503, error: 'Online giving is not available yet.' }
    throw error
  }
}
