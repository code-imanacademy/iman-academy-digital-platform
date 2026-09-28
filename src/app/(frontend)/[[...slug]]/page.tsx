// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T15:25Z | Version: 3 (2026-09-28T05:40Z: story-list blocks get their stories before rendering, F-012)
// Every public page (F-010): the published page of the request's site at this address. Read with
// the public's access, so only published content is ever shown (R-046); "/" is the page "home".
import config from '@payload-config'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import { Blocks, Hero, type PageBlock } from '../../../components/site/blocks'
import { SiteFooter, SiteHeader } from '../../../components/site/SiteChrome'
import { siteForHost, slugForPath } from '../../../modules/cms/site'
import { publishedSettings } from '../../../modules/cms/site-settings'
import { withStoryLists } from '../../../modules/cms/stories'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug?: string[] }> }

async function load(params: Props['params']) {
  const { slug } = await params
  const payload = await getPayload({ config })
  const site = await siteForHost(payload, (await headers()).get('host'))
  if (!site) return { site: null, page: null, settings: null }
  const found = await payload.find({
    collection: 'pages',
    where: { and: [{ site: { equals: site.id } }, { slug: { equals: slugForPath(slug) } }] },
    limit: 1,
    depth: 1,
    overrideAccess: false,
  })
  return { site, page: found.docs[0] ?? null, settings: await publishedSettings(payload, site.id) }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site, page, settings } = await load(params)
  const suffix = settings?.seo?.titleSuffix || site?.name || 'Iman Academy'
  const fallback = settings?.seo?.defaultDescription || undefined
  if (!page) return { title: suffix, description: fallback }
  return {
    title: page.seo?.metaTitle || `${page.title} | ${suffix}`,
    description: page.seo?.metaDescription || page.hero?.intro || fallback,
  }
}

export default async function PublicPage({ params }: Props) {
  const { slug } = await params
  const { site, page, settings } = await load(params)
  if (!page || !site) {
    if (!slug?.length) {
      return (
        <>
          <SiteHeader siteName={site?.name ?? 'Iman Academy'} settings={settings} />
          <main
            id="main"
            className="mx-auto flex min-h-[50vh] max-w-2xl flex-col justify-center gap-4 p-6"
          >
            <h1 className="text-h1 font-bold text-primary">{site?.name ?? 'Iman Academy'}</h1>
            <p>
              No home page is published yet. Staff sign in at{' '}
              <a className="text-secondary underline" href="/staff/sign-in">
                /staff/sign-in
              </a>
              .
            </p>
          </main>
          <SiteFooter siteName={site?.name ?? 'Iman Academy'} settings={settings} />
        </>
      )
    }
    notFound()
  }
  const blocks = await withStoryLists(
    await getPayload({ config }),
    site.id,
    (page.layout ?? []) as PageBlock[],
  )
  return (
    <>
      <SiteHeader siteName={site.name} settings={settings} />
      <main id="main">
        <Hero heading={page.hero.heading} intro={page.hero.intro} />
        <Blocks blocks={blocks} />
      </main>
      <SiteFooter siteName={site.name} settings={settings} />
    </>
  )
}
