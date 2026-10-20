// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T13:15Z | Version: 1
// Donate (SCR-028; F-040): the donation form with a choice of the request's site's published funds
// that take donations now, read with the public's access. A donor gives to one fund (R-118).
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { DonateForm, type DonateFund } from '../../../../components/site/donate'
import { SiteFooter, SiteHeader } from '../../../../components/site/SiteChrome'
import { publicContext } from '../../../../modules/cms/public-context'
import { fundCurrency, listOpenFunds } from '../../../../modules/fundraising/funds'

export const dynamic = 'force-dynamic'

type Props = { searchParams: Promise<{ error?: string; fund?: string }> }

export async function generateMetadata(): Promise<Metadata> {
  const { suffix } = await publicContext()
  return { title: `Donate | ${suffix}` }
}

export default async function DonatePage({ searchParams }: Props) {
  const { payload, site, settings, operationsLink, search } = await publicContext()
  if (!site) notFound()
  const { error, fund: chosen } = await searchParams
  const funds = (await listOpenFunds(payload, site.id)).map((f) => ({
    ...f,
    currency: fundCurrency(f),
  })) as unknown as DonateFund[]
  const ordered = chosen
    ? [...funds].sort((a, b) => Number(String(b.id) === chosen) - Number(String(a.id) === chosen))
    : funds
  return (
    <>
      <SiteHeader siteName={site.name} settings={settings} search={search} />
      <main id="main" className="mx-auto max-w-(--container-max) px-[5vw] py-12">
        <h1 className="text-h1 font-bold text-primary">Donate</h1>
        <p className="mt-4 mb-8 max-w-2xl text-lead">
          Your gift goes to the fund you choose, and only to it.
        </p>
        <DonateForm
          funds={ordered}
          error={typeof error === 'string' ? error.slice(0, 200) : null}
        />
      </main>
      <SiteFooter siteName={site.name} settings={settings} operationsLink={operationsLink} />
    </>
  )
}
