// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T11:10Z | Version: 1
// The development gateway's hosted page (A-067): stands in for a real provider's checkout in local
// development, tests and staging. The tester chooses what the "bank" says; nothing about a card is
// asked for or shown. Not found in production, where the development gateway is not registered.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import config from '@payload-config'
import { getPayload } from 'payload'

import { formatMoney, isCurrency } from '../../../../modules/payments/money'
import { developmentGatewayAllowed } from '../../../../modules/payments/providers'
import { findDevCharge } from '../../../../modules/payments/providers/development'
import { getEnv } from '../../../../modules/system/env'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Development payment gateway',
  robots: { index: false, follow: false },
}

type Props = { params: Promise<{ reference: string }> }

const CHOICES = [
  { value: 'confirmed', label: 'Pay', note: 'The bank approves the payment.' },
  { value: 'failed', label: 'Decline', note: 'The bank refuses the payment.' },
  { value: 'cancelled', label: 'Cancel', note: 'The payer gives up on this page.' },
  { value: 'pending', label: 'Leave pending', note: 'The bank has not decided yet.' },
] as const

export default async function DevGatewayPage({ params }: Props) {
  if (!developmentGatewayAllowed(getEnv())) notFound()
  const { reference } = await params
  const charge = await findDevCharge(await getPayload({ config }), reference)
  if (!charge) notFound()
  const currency = charge.currency
  if (!isCurrency(currency)) notFound()
  const settled = charge.outcome !== 'open' && charge.outcome !== 'pending'
  return (
    <main className="mx-auto max-w-xl p-6">
      <p className="rounded-md bg-accent px-4 py-2 text-small font-bold text-accent-foreground">
        Development gateway: no real money moves and no card is asked for (A-067).
      </p>
      <h1 className="mt-6 text-h2 font-bold">
        Pay {formatMoney({ amountMinor: charge.amountMinor, currency })}
      </h1>
      {charge.description && <p className="mt-2">{charge.description}</p>}
      <p className="mt-2 text-small text-muted-foreground">Reference {charge.reference}</p>
      {settled ? (
        <p className="mt-6">
          This payment is already {charge.outcome}. A reference is charged at most once.
        </p>
      ) : (
        <form method="post" action={`/dev-gateway/${encodeURIComponent(charge.reference)}/choose`}>
          <fieldset className="mt-6 grid gap-3">
            <legend className="mb-2 font-bold">What does the bank say?</legend>
            {CHOICES.map((c) => (
              <button
                key={c.value}
                type="submit"
                name="outcome"
                value={c.value}
                className="rounded-lg border border-border px-4 py-3 text-left hover:bg-muted"
              >
                <span className="font-bold">{c.label}</span>
                <span className="block text-small text-muted-foreground">{c.note}</span>
              </button>
            ))}
          </fieldset>
        </form>
      )}
    </main>
  )
}
