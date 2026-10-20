// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T18:00Z | Version: 1
// A publication (F-017, SCR-016, A-056): the published publication of the request's site at this
// address, read with the public's access (R-046), with its authors, edition, ISBN, year, cover and
// body. Milestone 1 shows no purchase or download control (R-077, AC-021).
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Blocks, type PageBlock } from '../../../../../../components/site/blocks'
import { JsonLd } from '../../../../../../components/site/JsonLd'
import { mediaSrc, visibleMedia } from '../../../../../../components/site/media'
import { PublicationHeader } from '../../../../../../components/site/publications'
import { SiteFooter, SiteHeader } from '../../../../../../components/site/SiteChrome'
import { publicContext } from '../../../../../../modules/cms/public-context'
import {
  PUBLICATIONS_BASE,
  findPublication,
  publicationHref,
  publicationLd,
} from '../../../../../../modules/cms/publications'
import { breadcrumbLd, describe, pageMetadata, siteOrigin } from '../../../../../../modules/cms/seo'
import { getEnv } from '../../../../../../modules/system/env'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

async function load(params: Props['params']) {
  const { slug } = await params
  const context = await publicContext()
  const publication = context.site
    ? await findPublication(context.payload, context.site.id, slug)
    : null
  return { ...context, publication }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site, publication, suffix } = await load(params)
  if (!publication) return { title: suffix }
  const cover = visibleMedia(publication.cover)
  return pageMetadata({
    site,
    title: publication.seo?.metaTitle || `${publication.title} | ${suffix}`,
    description: describe(publication.seo?.metaDescription, publication.summary),
    path: publicationHref(publication.slug),
    image: cover
      ? { url: mediaSrc(cover), width: cover.width, height: cover.height, alt: cover.alt }
      : null,
  })
}

export default async function PublicationPage({ params }: Props) {
  const { site, settings, operationsLink, search, publication } = await load(params)
  if (!site || !publication) notFound()
  const cover = visibleMedia(publication.cover)
  const origin = siteOrigin(site, getEnv().SITE_URL_MAIN)
  return (
    <>
      <JsonLd
        data={[
          publicationLd(origin, publication, cover ? mediaSrc(cover) : null),
          breadcrumbLd(origin, [
            { name: site.name, path: '/' },
            { name: 'Publications', path: PUBLICATIONS_BASE },
            { name: publication.title, path: publicationHref(publication.slug) },
          ]),
        ]}
      />
      <SiteHeader siteName={site.name} settings={settings} search={search} />
      <main id="main">
        <article>
          <PublicationHeader publication={publication} />
          <Blocks blocks={(publication.layout ?? []) as PageBlock[]} />
        </article>
      </main>
      <SiteFooter siteName={site.name} settings={settings} operationsLink={operationsLink} />
    </>
  )
}
