// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T12:40Z | Version: 1
// The shop catalogue (SCR-031; F-045, AC-082): the request's site's published products, grouped by
// category, each with its price as the server holds it. Read with the public's access.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { MediaImage, visibleMedia } from '../../../../components/site/media'
import { SiteFooter, SiteHeader } from '../../../../components/site/SiteChrome'
import { publicContext } from '../../../../modules/cms/public-context'
import { listProducts, productCurrency, productHref } from '../../../../modules/commerce/catalogue'
import { formatMoney } from '../../../../modules/payments/money'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const { suffix } = await publicContext()
  return { title: `Shop | ${suffix}` }
}

export default async function ShopPage() {
  const { payload, site, settings, operationsLink, search } = await publicContext()
  if (!site) notFound()
  const products = await listProducts(payload, site.id)
  const groups = new Map<string, typeof products>()
  for (const p of products) {
    const c = p.category as { name?: string } | null | undefined
    const name = c && typeof c === 'object' && c.name ? c.name : 'Other'
    groups.set(name, [...(groups.get(name) ?? []), p])
  }
  return (
    <>
      <SiteHeader siteName={site.name} settings={settings} search={search} />
      <main id="main" className="mx-auto max-w-(--container-max) px-[5vw] py-12">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="text-h1 font-bold text-primary">Shop</h1>
          <a className="underline" href="/en/shop/cart">
            Your basket
          </a>
        </div>
        {products.length === 0 && <p className="mt-6">Nothing is for sale at the moment.</p>}
        {[...groups].map(([name, items]) => (
          <section key={name} className="mt-10">
            <h2 className="mb-4 text-h2 font-bold">{name}</h2>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((p) => {
                const image = visibleMedia((p.images as unknown[] | undefined)?.[0])
                return (
                  <li key={p.id} className="rounded-lg border border-border p-4">
                    {image && (
                      <MediaImage
                        media={image}
                        sizes="(min-width: 1024px) 30vw, 100vw"
                        className="mb-3 aspect-square w-full rounded-md object-cover"
                      />
                    )}
                    <a
                      href={productHref(p.slug)}
                      className="text-h4 font-bold text-primary underline-offset-4 hover:underline"
                    >
                      {p.title}
                    </a>
                    <p className="mt-1">
                      {formatMoney({ amountMinor: p.priceMinor, currency: productCurrency(p) })}
                    </p>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </main>
      <SiteFooter siteName={site.name} settings={settings} operationsLink={operationsLink} />
    </>
  )
}
