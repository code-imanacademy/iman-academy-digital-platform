// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T12:55Z | Version: 1
// The buyer's result (SCR-034; F-046, AC-087): what the payment service holds for the payment
// reference after its own verification. Paid is thanked; pending says so; failed and cancelled say
// the order is not paid and offer to pay again for the same order. Nothing personal is shown.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { SiteFooter, SiteHeader } from '../../../../../components/site/SiteChrome'
import { publicContext } from '../../../../../modules/cms/public-context'
import { ORDERS } from '../../../../../modules/commerce/catalogue'
import { paymentStatus } from '../../../../../modules/payments/service'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { robots: { index: false, follow: false } }

type Props = { searchParams: Promise<{ ref?: string }> }

const MESSAGES = {
  confirmed: {
    title: 'Thank you',
    text: 'Your payment is confirmed. A confirmation is on its way to your email.',
  },
  pending: {
    title: 'Your payment is pending',
    text: 'The bank has not confirmed your payment yet. Please do not pay again; once it is confirmed you will get an email.',
  },
  failed: {
    title: 'Your payment did not go through',
    text: 'Your order is not paid and you have not been charged.',
  },
  cancelled: {
    title: 'You cancelled the payment',
    text: 'Your order is not paid and you have not been charged.',
  },
  exception: {
    title: 'We are checking your order',
    text: 'Something about this payment needs a person to check it, such as an item that sold out meanwhile. We will be in touch; please do not pay again.',
  },
} as const

export default async function OrderResultPage({ searchParams }: Props) {
  const { payload, site, settings, operationsLink, search } = await publicContext()
  if (!site) notFound()
  const { ref } = await searchParams
  const found =
    typeof ref === 'string' && ref.length <= 40 ? await paymentStatus(payload, ref) : null
  if (!found || found.purpose !== 'order') notFound()
  const order = (await payload.findByID({
    collection: ORDERS as never,
    id: found.subject,
    depth: 0,
    overrideAccess: true,
  })) as unknown as {
    reference: string
    status: string
  }
  const key =
    order.status === 'exception'
      ? 'exception'
      : found.status === 'created'
        ? 'pending'
        : found.status === 'refunded'
          ? 'confirmed'
          : found.status
  const message = MESSAGES[key]
  const retry = (key === 'failed' || key === 'cancelled') && order.status === 'pending-payment'
  return (
    <>
      <SiteHeader siteName={site.name} settings={settings} search={search} />
      <main id="main" className="mx-auto max-w-2xl px-[5vw] py-12">
        <h1 className="text-h1 font-bold text-primary">{message.title}</h1>
        <p className="mt-4 text-lead">{message.text}</p>
        <p className="mt-2 text-small text-muted-foreground">Order {order.reference}</p>
        {retry && (
          <form method="post" action="/api/shop-pay-again" className="mt-6">
            <input type="hidden" name="order" value={order.reference} />
            <button
              type="submit"
              className="rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground"
            >
              Pay again
            </button>
          </form>
        )}
      </main>
      <SiteFooter siteName={site.name} settings={settings} operationsLink={operationsLink} />
    </>
  )
}
