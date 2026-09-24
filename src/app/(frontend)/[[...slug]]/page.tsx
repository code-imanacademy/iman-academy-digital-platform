// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T15:25Z | Version: 1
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

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug?: string[] }> }

async function load(params: Props['params']) {
  const { slug } = await params
  const payload = await getPayload({ config })
  const site = await siteForHost(payload, (await headers()).get('host'))
  if (!site) return { site: null, page: null }
  const found = await payload.find({
    collection: 'pages',
    where: { and: [{ site: { equals: site.id } }, { slug: { equals: slugForPath(slug) } }] },
    limit: 1,
    depth: 1,
    overrideAccess: false,
  })
  return { site, page: found.docs[0] ?? null }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site, page } = await load(params)
  if (!page) return { title: site?.name ?? 'Iman Academy' }
  return {
    title: page.seo?.metaTitle || `${page.title} | ${site?.name ?? 'Iman Academy'}`,
    description: page.seo?.metaDescription || page.hero?.intro || undefined,
  }
}

export default async function PublicPage({ params }: Props) {
  const { slug } = await params
  const { site, page } = await load(params)
  if (!page || !site) {
    if (!slug?.length) {
      return (
        <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-4 p-6">
          <h1 className="text-h1 font-bold text-primary">{site?.name ?? 'Iman Academy'}</h1>
          <p>
            No home page is published yet. Staff sign in at{' '}
            <a className="text-secondary underline" href="/staff/sign-in">
              /staff/sign-in
            </a>
            .
          </p>
        </main>
      )
    }
    notFound()
  }
  return (
    <>
      <SiteHeader siteName={site.name} />
      <main id="main">
        <Hero heading={page.hero.heading} intro={page.hero.intro} />
        <Blocks blocks={(page.layout ?? []) as PageBlock[]} />
      </main>
      <SiteFooter siteName={site.name} />
    </>
  )
}
