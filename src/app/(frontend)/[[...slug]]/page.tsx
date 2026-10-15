// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T15:25Z | Version: 7 (2026-10-15: testimonial lists, F-015)
// Every public page (F-010): the published page of the request's site at this address. Read with
// the public's access, so only published content is ever shown (R-046); "/" is the page "home".
import config from '@payload-config'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import { Blocks, Hero, type PageBlock } from '../../../components/site/blocks'
import { JsonLd } from '../../../components/site/JsonLd'
import { ProgrammeFacts } from '../../../components/site/programmes'
import { SiteFooter, SiteHeader } from '../../../components/site/SiteChrome'
import {
  ancestorSlugs,
  breadcrumbLd,
  describe,
  organisationLd,
  pageCrumbs,
  pageMetadata,
  pagePath,
  siteOrigin,
  websiteLd,
} from '../../../modules/cms/seo'
import { operationsLink } from '../../../modules/cms/operations-link'
import { withDocumentLists } from '../../../modules/cms/documents'
import { withEventLists } from '../../../modules/cms/events'
import { withPublicationLists } from '../../../modules/cms/publications'
import { withPeopleLists } from '../../../modules/cms/people'
import { withTestimonialLists } from '../../../modules/cms/testimonials'
import { withProgrammeLists } from '../../../modules/cms/programmes'
import { siteForHost, slugForPath } from '../../../modules/cms/site'
import { publishedSettings } from '../../../modules/cms/site-settings'
import { withStoryLists } from '../../../modules/cms/stories'
import { getEnv } from '../../../modules/system/env'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug?: string[] }> }

async function load(params: Props['params']) {
  const { slug } = await params
  const payload = await getPayload({ config })
  const site = await siteForHost(payload, (await headers()).get('host'))
  if (!site) return { site: null, page: null, settings: null, operationsLink: null }
  const found = await payload.find({
    collection: 'pages',
    where: { and: [{ site: { equals: site.id } }, { slug: { equals: slugForPath(slug) } }] },
    limit: 1,
    depth: 1,
    overrideAccess: false,
  })
  const [settings, opsLink] = await Promise.all([
    publishedSettings(payload, site.id),
    operationsLink(payload, site.id),
  ])
  return { site, page: found.docs[0] ?? null, settings, operationsLink: opsLink }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const { site, page, settings } = await load(params)
  const suffix = settings?.seo?.titleSuffix || site?.name || 'Iman Academy'
  const fallback = settings?.seo?.defaultDescription
  if (!page) {
    // An address with no page is a 404: no canonical and no robots of its own, so the layout's
    // noindex applies (review finding). Only the bare home address, before a home page is
    // published, is described as the home page.
    if (slug?.length) return { title: suffix }
    return pageMetadata({ site, title: suffix, description: describe(fallback), path: '/' })
  }
  return pageMetadata({
    site,
    title: page.seo?.metaTitle || (page.slug === 'home' ? suffix : `${page.title} | ${suffix}`),
    description: describe(page.seo?.metaDescription, page.hero?.intro, fallback),
    path: pagePath(slugForPath(slug)),
  })
}

/** The titles of a nested page's published ancestors, by slug, for its breadcrumb trail. */
async function ancestorTitles(siteId: number | string, slug: string) {
  const slugs = ancestorSlugs(slug)
  if (!slugs.length) return new Map<string, string>()
  const payload = await getPayload({ config })
  const found = await payload.find({
    collection: 'pages',
    where: { and: [{ site: { equals: siteId } }, { slug: { in: slugs } }] },
    limit: slugs.length,
    depth: 0,
    select: { slug: true, title: true },
    overrideAccess: false,
  })
  return new Map(found.docs.map((d) => [d.slug, d.title]))
}

export default async function PublicPage({ params }: Props) {
  const { slug } = await params
  const { site, page, settings, operationsLink: opsLink } = await load(params)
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
          <SiteFooter
            siteName={site?.name ?? 'Iman Academy'}
            settings={settings}
            operationsLink={opsLink}
          />
        </>
      )
    }
    notFound()
  }
  const payload = await getPayload({ config })
  // Each list block gets what it shows, read with the public's access; the blocks read nothing.
  // Each loader fills only its own kind of block and returns the others as they were, so they run
  // at once and each block takes the one loader's version that changed it (review of 2026-10-06).
  const layout = (page.layout ?? []) as PageBlock[]
  const filled = await Promise.all([
    withStoryLists(payload, site.id, layout),
    withProgrammeLists(payload, site.id, layout),
    withPeopleLists(payload, site.id, layout),
    withTestimonialLists(payload, site.id, layout),
    withDocumentLists(payload, site.id, layout),
    withEventLists(payload, site.id, layout),
    withPublicationLists(payload, site.id, layout),
  ])
  const blocks = layout.map(
    (block, i) => filled.map((list) => list[i]).find((b) => b !== block) ?? block,
  ) as PageBlock[]
  const origin = siteOrigin(site, getEnv().SITE_URL_MAIN)
  const structured =
    page.slug === 'home'
      ? [organisationLd(site, origin), websiteLd(site, origin)]
      : [
          breadcrumbLd(
            origin,
            pageCrumbs(page.slug, page.title, await ancestorTitles(site.id, page.slug), site.name),
          ),
        ]
  return (
    <>
      <JsonLd data={structured} />
      <SiteHeader siteName={site.name} settings={settings} />
      <main id="main">
        <Hero heading={page.hero.heading} intro={page.hero.intro} />
        {page.kind === 'programme' && <ProgrammeFacts facts={page.programme} />}
        <Blocks blocks={blocks} />
      </main>
      <SiteFooter siteName={site.name} settings={settings} operationsLink={opsLink} />
    </>
  )
}
