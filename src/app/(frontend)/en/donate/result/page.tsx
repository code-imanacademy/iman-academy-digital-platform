// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T13:20Z | Version: 1
// The donor's result (SCR-029; F-040; R-135, AC-060, AC-071): what the payment service holds for
// the payment reference, after its own verification on the way back. Confirmed is thanked; pending
// says so and promises nothing; failed and cancelled say the gift did not go through and offer to
// try again. Nothing personal is shown, and the page is never indexed.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { SiteFooter, SiteHeader } from '../../../../../components/site/SiteChrome'
import { publicContext } from '../../../../../modules/cms/public-context'
import { DONATE_PATH } from '../../../../../modules/fundraising/funds'
import { paymentStatus } from '../../../../../modules/payments/service'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { robots: { index: false, follow: false } }

type Props = { searchParams: Promise<{ ref?: string }> }

const MESSAGES = {
  confirmed: {
    title: 'Thank you',
    text: 'Your donation is confirmed. Your receipt is on its way to your email.',
  },
  pending: {
    title: 'Your payment is pending',
    text: 'The bank has not confirmed your payment yet. Nothing more is needed from you now; once it is confirmed, your receipt will be emailed. Please do not pay again.',
  },
  failed: {
    title: 'Your donation did not go through',
    text: 'The payment was not completed and you have not been charged.',
  },
  cancelled: {
    title: 'Your donation was cancelled',
    text: 'You cancelled the payment and have not been charged.',
  },
  exception: {
    title: 'We are checking your payment',
    text: 'Something about this payment needs a person to check it. We will be in touch; please do not pay again.',
  },
} as const

export default async function DonateResultPage({ searchParams }: Props) {
  const { payload, site, settings, operationsLink, search } = await publicContext()
  if (!site) notFound()
  const { ref } = await searchParams
  const found =
    typeof ref === 'string' && ref.length <= 40 ? await paymentStatus(payload, ref) : null
  if (!found || found.purpose !== 'donation') notFound()
  const key =
    found.status === 'created'
      ? 'pending'
      : found.status === 'refunded'
        ? 'confirmed'
        : found.status
  const message = MESSAGES[key]
  const retry = key === 'failed' || key === 'cancelled'
  return (
    <>
      <SiteHeader siteName={site.name} settings={settings} search={search} />
      <main id="main" className="mx-auto max-w-2xl px-[5vw] py-12">
        <h1 className="text-h1 font-bold text-primary">{message.title}</h1>
        <p className="mt-4 text-lead">{message.text}</p>
        <p className="mt-2 text-small text-muted-foreground">Payment reference {ref}</p>
        {retry && (
          <p className="mt-6">
            <a
              className="rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground"
              href={DONATE_PATH}
            >
              Try again
            </a>
          </p>
        )}
      </main>
      <SiteFooter siteName={site.name} settings={settings} operationsLink={operationsLink} />
    </>
  )
}
