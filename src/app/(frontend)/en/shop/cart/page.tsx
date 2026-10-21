// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T12:50Z | Version: 1
// The basket and checkout (SCR-033; F-046): the fulfilment methods on offer (AC-092) and the refund
// policy version in force (AC-086) come from configuration; the basket itself is in the browser.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Checkout } from '../../../../../components/site/Cart'
import { SiteFooter, SiteHeader } from '../../../../../components/site/SiteChrome'
import { getConfig } from '../../../../../modules/config/service'
import { publicContext } from '../../../../../modules/cms/public-context'
import { fulfilmentMethods } from '../../../../../modules/commerce/checkout'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Your basket', robots: { index: false, follow: false } }

export default async function CartPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { payload, site, settings, operationsLink, search } = await publicContext()
  if (!site) notFound()
  const { error } = await searchParams
  const [methods, policyVersion, guest] = await Promise.all([
    fulfilmentMethods(payload, site.id),
    getConfig(payload, 'shop.refund-policy-version', { site: site.id }),
    getConfig(payload, 'shop.guest-checkout', { site: site.id }),
  ])
  return (
    <>
      <SiteHeader siteName={site.name} settings={settings} search={search} />
      <main id="main" className="mx-auto max-w-(--container-max) px-[5vw] py-12">
        <h1 className="mb-6 text-h1 font-bold text-primary">Your basket</h1>
        {typeof error === 'string' && (
          <p
            role="alert"
            className="mb-6 rounded-md border border-destructive px-4 py-3 text-destructive"
          >
            {error.slice(0, 200)}
          </p>
        )}
        {guest === 'off' ? (
          <p>Please sign in to check out.</p>
        ) : (
          <Checkout methods={[...methods]} policyVersion={policyVersion} />
        )}
      </main>
      <SiteFooter siteName={site.name} settings={settings} operationsLink={operationsLink} />
    </>
  )
}
