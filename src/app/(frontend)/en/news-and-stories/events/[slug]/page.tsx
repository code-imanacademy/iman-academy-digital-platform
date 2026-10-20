// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T16:30Z | Version: 1
// An event (F-013, SCR-013, A-055): the published event of the request's site at this address,
// read with the public's access (R-046), with its date and time, venue, audience, status,
// registration while it is open, image and body. A past event stays here (AC-017), marked as past.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Blocks, type PageBlock } from '../../../../../../components/site/blocks'
import { EventHeader, EventImage } from '../../../../../../components/site/events'
import { JsonLd } from '../../../../../../components/site/JsonLd'
import { mediaSrc, visibleMedia } from '../../../../../../components/site/media'
import { Section, SiteFooter, SiteHeader } from '../../../../../../components/site/SiteChrome'
import {
  EVENTS_BASE,
  eventHref,
  eventLd,
  findEvent,
  isUpcoming,
} from '../../../../../../modules/cms/events'
import { publicContext } from '../../../../../../modules/cms/public-context'
import { breadcrumbLd, describe, pageMetadata, siteOrigin } from '../../../../../../modules/cms/seo'
import { getEnv } from '../../../../../../modules/system/env'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

async function load(params: Props['params']) {
  const { slug } = await params
  const context = await publicContext()
  const event = context.site ? await findEvent(context.payload, context.site.id, slug) : null
  return { ...context, event }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site, event, suffix } = await load(params)
  if (!event) return { title: suffix }
  const image = visibleMedia(event.featuredImage)
  return pageMetadata({
    site,
    title: event.seo?.metaTitle || `${event.title} | ${suffix}`,
    description: describe(event.seo?.metaDescription, event.summary),
    path: eventHref(event.slug),
    image: image
      ? { url: mediaSrc(image), width: image.width, height: image.height, alt: image.alt }
      : null,
  })
}

export default async function EventPage({ params }: Props) {
  const { site, settings, operationsLink, search, event } = await load(params)
  if (!site || !event) notFound()
  const image = visibleMedia(event.featuredImage)
  const origin = siteOrigin(site, getEnv().SITE_URL_MAIN)
  return (
    <>
      <JsonLd
        data={[
          eventLd(origin, event, image ? mediaSrc(image) : null),
          breadcrumbLd(origin, [
            { name: site.name, path: '/' },
            { name: 'Events', path: EVENTS_BASE },
            { name: event.title, path: eventHref(event.slug) },
          ]),
        ]}
      />
      <SiteHeader siteName={site.name} settings={settings} search={search} />
      <main id="main">
        <article>
          <EventHeader event={event} past={!isUpcoming(event, new Date())} />
          {image && (
            <Section>
              <EventImage image={image} />
            </Section>
          )}
          <Blocks blocks={(event.layout ?? []) as PageBlock[]} />
        </article>
      </main>
      <SiteFooter siteName={site.name} settings={settings} operationsLink={operationsLink} />
    </>
  )
}
