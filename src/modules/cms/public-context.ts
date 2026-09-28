// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-28T05:20Z | Version: 1
// What every public route reads first (F-009, F-010, F-012): the site of the request's host
// (D-023) and its published settings, for the header, footer and title suffix.
import config from '@payload-config'
import { headers } from 'next/headers'
import { cache } from 'react'
import { getPayload } from 'payload'

import { siteForHost } from './site'
import { publishedSettings } from './site-settings'

/** Once per request, shared by generateMetadata and the page. */
export const publicContext = cache(async () => {
  const payload = await getPayload({ config })
  const site = await siteForHost(payload, (await headers()).get('host'))
  const settings = site ? await publishedSettings(payload, site.id) : null
  const suffix = settings?.seo?.titleSuffix || site?.name || 'Iman Academy'
  return { payload, site, settings, suffix }
})
