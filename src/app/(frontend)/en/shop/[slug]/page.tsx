// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T12:45Z | Version: 1
// A product page (SCR-032; F-045, AC-082, AC-083): the published product of the request's site at
// this address, its images once ready, its description, its price or its variants' prices, and
// "Add to basket" while it is on sale. Read with the public's access.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Blocks, type PageBlock } from '../../../../../components/site/blocks'
import { AddToBasket } from '../../../../../components/site/Cart'
import { MediaImage, visibleMedia } from '../../../../../components/site/media'
import { SiteFooter, SiteHeader } from '../../../../../components/site/SiteChrome'
import { publicContext } from '../../../../../modules/cms/public-context'
import { describe, pageMetadata } from '../../../../../modules/cms/seo'
import {
  findPublicProduct,
  productCurrency,
  productHref,
} from '../../../../../modules/commerce/catalogue'
import { formatMoney } from '../../../../../modules/payments/money'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

async function load(params: Props['params']) {
  const { slug } = await params
  const context = await publicContext()
  const product = context.site
    ? await findPublicProduct(context.payload, context.site.id, slug)
    : null
  return { ...context, product }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site, product, suffix } = await load(params)
  if (!product) return { title: suffix }
  return pageMetadata({
    site,
    title: `${product.title} | ${suffix}`,
    description: describe(product.summary as string),
    path: productHref(product.slug),
    image: null,
  })
}

export default async function ProductPage({ params }: Props) {
  const { site, settings, operationsLink, search, product } = await load(params)
  if (!site || !product) notFound()
  const currency = productCurrency(product)
  const money = (m: number) => formatMoney({ amountMinor: m, currency })
  const images = ((product.images as unknown[] | undefined) ?? [])
    .map(visibleMedia)
    .filter((m) => m !== null)
  const variants = (product.variants ?? []).map((v) => ({
    sku: v.sku,
    label: v.label,
    price: money(v.priceMinor ?? product.priceMinor),
  }))
  return (
    <>
      <SiteHeader siteName={site.name} settings={settings} search={search} />
      <main id="main" className="mx-auto max-w-(--container-max) px-[5vw] py-12">
        <p>
          <a className="underline" href="/en/shop">
            Shop
          </a>
        </p>
        <h1 className="mt-2 text-h1 font-bold text-primary">{product.title}</h1>
        <p className="mt-2 text-lead">
          {variants.length
            ? `From ${money(Math.min(...(product.variants ?? []).map((v) => v.priceMinor ?? product.priceMinor)))}`
            : money(product.priceMinor)}
        </p>
        <p className="mt-4 max-w-2xl">{product.summary as string}</p>
        {images.length > 0 && (
          <ul className="mt-6 grid max-w-3xl gap-4 sm:grid-cols-2">
            {images.map((m) => (
              <li key={m.id}>
                <MediaImage
                  media={m}
                  sizes="(min-width: 640px) 40vw, 100vw"
                  className="w-full rounded-lg"
                />
              </li>
            ))}
          </ul>
        )}
        <Blocks blocks={(product.layout ?? []) as PageBlock[]} />
        {product.available === false ? (
          <p className="mt-6 font-bold">Not on sale at the moment.</p>
        ) : (
          <AddToBasket
            product={Number(product.id)}
            title={product.title}
            variants={variants}
            price={money(product.priceMinor)}
          />
        )}
      </main>
      <SiteFooter siteName={site.name} settings={settings} operationsLink={operationsLink} />
    </>
  )
}
