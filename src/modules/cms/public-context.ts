// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-28T05:20Z | Version: 3 (2026-10-06T06:10Z: the operations application link, F-033)
// What every public route reads first (F-009, F-010, F-012): the site of the request's host
// (D-023), its published settings and its operations application link (F-033), for the header,
// footer and title suffix.
import config from '@payload-config'
import { headers } from 'next/headers'
import { cache } from 'react'
import { getPayload } from 'payload'

import { operationsLink } from './operations-link'
import { siteForHost } from './site'
import { publishedSettings } from './site-settings'

/** Once per request, shared by generateMetadata and the page. */
export const publicContext = cache(async () => {
  // The host first: reading it marks the render as per request before Payload starts, so a page
  // prerendered at build time (which also renders the not-found screen, SCR-025) never needs the
  // database.
  const host = (await headers()).get('host')
  const payload = await getPayload({ config })
  const site = await siteForHost(payload, host)
  const [settings, opsLink] = site
    ? await Promise.all([publishedSettings(payload, site.id), operationsLink(payload, site.id)])
    : [null, null]
  const suffix = settings?.seo?.titleSuffix || site?.name || 'Iman Academy'
  return { payload, site, settings, operationsLink: opsLink, suffix }
})
