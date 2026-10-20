// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T13:10Z | Version: 1
// A fund or campaign page (SCR-027; F-039, F-040; AC-065, AC-066): the published fund of the
// request's site at this address, read with the public's access, so a draft, another site's fund
// or a campaign outside its dates is not found. Its story, its progress where switched on
// (confirmed gifts only, A-069) and the donation form while it takes donations. No donor is named.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Blocks, type PageBlock } from '../../../../../../components/site/blocks'
import { DonateForm, FundProgress } from '../../../../../../components/site/donate'
import { MediaImage, visibleMedia } from '../../../../../../components/site/media'
import { SiteFooter, SiteHeader } from '../../../../../../components/site/SiteChrome'
import { publicContext } from '../../../../../../modules/cms/public-context'
import { describe, pageMetadata } from '../../../../../../modules/cms/seo'
import {
  acceptsDonations,
  findPublicFund,
  fundCurrency,
  fundHref,
  fundProgress,
} from '../../../../../../modules/fundraising/funds'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ error?: string }>
}

async function load(params: Props['params']) {
  const { slug } = await params
  const context = await publicContext()
  const fund = context.site ? await findPublicFund(context.payload, context.site.id, slug) : null
  return { ...context, fund }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site, fund, suffix } = await load(params)
  if (!fund) return { title: suffix }
  return pageMetadata({
    site,
    title: `${fund.title} | ${suffix}`,
    description: describe(fund.summary as string),
    path: fundHref(fund.slug),
    image: null,
  })
}

export default async function FundPage({ params, searchParams }: Props) {
  const { payload, site, settings, operationsLink, search, fund } = await load(params)
  if (!site || !fund) notFound()
  const { error } = await searchParams
  const currency = fundCurrency(fund)
  const image = visibleMedia(fund.image)
  const showProgress = fund.showTarget === true && (fund.targetMinor ?? 0) > 0
  const raised = showProgress ? await fundProgress(payload, fund) : 0
  return (
    <>
      <SiteHeader siteName={site.name} settings={settings} search={search} />
      <main id="main" className="mx-auto max-w-(--container-max) px-[5vw] py-12">
        <h1 className="text-h1 font-bold text-primary">{fund.title}</h1>
        {fund.classification === 'restricted' && typeof fund.restrictedPurpose === 'string' && (
          <p className="mt-2 font-bold">
            Gifts to this fund are used only for: {fund.restrictedPurpose}
          </p>
        )}
        <p className="mt-4 max-w-2xl text-lead">{fund.summary as string}</p>
        {image && (
          <MediaImage
            media={image}
            sizes="(min-width: 768px) 60vw, 100vw"
            className="mt-6 w-full max-w-3xl rounded-lg"
          />
        )}
        {showProgress && (
          <FundProgress raisedMinor={raised} targetMinor={fund.targetMinor!} currency={currency} />
        )}
        <Blocks blocks={(fund.layout ?? []) as PageBlock[]} />
        <section aria-labelledby="give" className="mt-10">
          <h2 id="give" className="mb-4 text-h2 font-bold text-primary">
            Give to {fund.title}
          </h2>
          {acceptsDonations(fund) ? (
            <DonateForm
              funds={[]}
              selected={{ ...fund, currency } as never}
              error={typeof error === 'string' ? error.slice(0, 200) : null}
            />
          ) : (
            <p>This fund is not taking donations online at the moment.</p>
          )}
        </section>
      </main>
      <SiteFooter siteName={site.name} settings={settings} operationsLink={operationsLink} />
    </>
  )
}
