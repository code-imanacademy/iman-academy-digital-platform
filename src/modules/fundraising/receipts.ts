// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T12:50Z | Version: 1
// What happens when a donation's payment is confirmed or refunded (F-040, F-041; R-136 to R-139,
// AC-053, AC-072, AC-074). The payment service calls these inside its confirmation step, under the
// payment's lock and in the same transaction, so a confirmation and its receipt stand or fall
// together. A receipt is issued once per donation (the donation is unique on receipts), numbered in
// its own entity's sequence (IA-2026-000001, IAT-2026-000001), and emailed through the outbox once
// (its idempotency key). In production a receipt whose issuer wording is still "[TO CONFIRM" is
// recorded but never sent (R-134); production has no gateway yet anyway (A-067).
import type { PayloadRequest } from 'payload'

import { DONATIONS_CONTEXT } from '../../collections/Donations'
import { LEGAL_ENTITIES } from '../../collections/LegalEntities'
import { enqueueEmail } from '../notify/outbox'
import { formatMoney, sameMoney, type Currency } from '../payments/money'
import { SubjectRefused, registerPurpose, type PaymentRecord } from '../payments/service'
import { getEnv } from '../system/env'
import { lockItem } from '../workflow/service'
import { DONATIONS, FUNDS, RECEIPTS } from './funds'

type Id = number | string

interface DonationRecord {
  id: Id
  reference: string
  fund: Id
  entity: Id
  site: Id
  amountMinor: number
  currency: Currency
  status: 'awaiting-payment' | 'confirmed' | 'refunded'
  donorName: string
  donorEmail: string
}

const ctx = { [DONATIONS_CONTEXT]: true }
const idOf = (v: unknown): Id => (typeof v === 'object' && v ? (v as { id: Id }).id : v) as Id

/** The next receipt number of an entity, under its lock (the caller holds it). */
async function nextReceiptNumber(req: PayloadRequest, entity: Id, prefix: string, year: number) {
  const stem = `${prefix}-${year}-`
  const issued = await req.payload.count({
    collection: RECEIPTS as never,
    where: { and: [{ entity: { equals: entity } }, { number: { like: stem } }] },
    overrideAccess: true,
    req,
  })
  return `${stem}${String(issued.totalDocs + 1).padStart(6, '0')}`
}

export async function issueReceipt(req: PayloadRequest, donation: DonationRecord): Promise<void> {
  const entityId = idOf(donation.entity)
  // One receipt sequence per entity, taken in turn (R-139: never one sequence for both).
  await lockItem(req, 'receipt-sequence', entityId)
  const existing = await req.payload.count({
    collection: RECEIPTS as never,
    where: { donation: { equals: donation.id } },
    overrideAccess: true,
    req,
  })
  if (existing.totalDocs) return
  const entity = (await req.payload.findByID({
    collection: LEGAL_ENTITIES as never,
    id: entityId,
    depth: 0,
    overrideAccess: true,
    req,
  })) as unknown as { name: string; receiptPrefix: string; issuerDetails?: string | null }
  const fund = (await req.payload.findByID({
    collection: FUNDS as never,
    id: idOf(donation.fund),
    depth: 0,
    draft: false,
    overrideAccess: true,
    req,
  })) as unknown as { title: string }
  const issuedAt = new Date()
  const number = await nextReceiptNumber(
    req,
    entityId,
    entity.receiptPrefix,
    issuedAt.getUTCFullYear(),
  )
  await req.payload.create({
    collection: RECEIPTS as never,
    data: {
      number,
      donation: donation.id,
      entity: entityId,
      site: idOf(donation.site),
      amountMinor: donation.amountMinor,
      currency: donation.currency,
      issuedAt: issuedAt.toISOString(),
    } as never,
    overrideAccess: true,
    context: ctx,
    req,
  })
  const issuer = entity.issuerDetails?.trim() || '[TO CONFIRM: issuer details (U-034)]'
  if (getEnv().IADP_ENV === 'production' && issuer.includes('[TO CONFIRM')) {
    req.payload.logger.error({
      msg: 'receipt not sent: issuer wording not confirmed',
      receipt: number,
    })
    return
  }
  await enqueueEmail(req, {
    to: donation.donorEmail,
    template: 'fundraising.receipt',
    data: {
      donor: donation.donorName,
      amount: formatMoney({ amountMinor: donation.amountMinor, currency: donation.currency }),
      fund: fund.title,
      entity: entity.name,
      issuer,
      number,
      date: issuedAt.toISOString().slice(0, 10),
    },
    idempotencyKey: `fundraising.receipt:${donation.id}`,
  })
}

async function readDonation(req: PayloadRequest, id: Id) {
  return (await req.payload.findByID({
    collection: DONATIONS as never,
    id,
    depth: 0,
    overrideAccess: true,
    req,
  })) as unknown as DonationRecord
}

/** Registered at start-up: donations are the 'donation' purpose of the payment service. */
export function registerDonationPayments(): void {
  registerPurpose('donation', {
    async onConfirmed(req: PayloadRequest, payment: PaymentRecord) {
      const donation = await readDonation(req, payment.subject)
      if (donation.status !== 'awaiting-payment') return
      // The payment is for this gift's money and entity, or something is badly wrong: refuse, and
      // the confirmation is rolled back and the payment becomes a visible exception (SubjectRefused).
      if (
        !sameMoney(payment, donation) ||
        String(idOf(payment.entity)) !== String(idOf(donation.entity))
      )
        throw new SubjectRefused(`payment does not match donation ${donation.reference}`)
      const confirmed = (await req.payload.update({
        collection: DONATIONS as never,
        id: donation.id,
        data: { status: 'confirmed', confirmedAt: new Date().toISOString() } as never,
        overrideAccess: true,
        context: ctx,
        req,
      })) as unknown as DonationRecord
      await issueReceipt(req, confirmed)
    },
    async onRefunded(req: PayloadRequest, payment: PaymentRecord) {
      const donation = await readDonation(req, payment.subject)
      if (donation.status !== 'confirmed') return
      await req.payload.update({
        collection: DONATIONS as never,
        id: donation.id,
        data: { status: 'refunded' } as never,
        overrideAccess: true,
        context: ctx,
        req,
      })
    },
  })
}
