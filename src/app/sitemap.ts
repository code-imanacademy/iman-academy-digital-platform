// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-03T12:00Z | Version: 1
// /sitemap.xml (F-030, R-090, AC-041): the published addresses of the request's site (D-023).
import config from '@payload-config'
import type { MetadataRoute } from 'next'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import { siteOrigin } from '../modules/cms/seo'
import { siteForHost } from '../modules/cms/site'
import { sitemapEntries } from '../modules/cms/sitemap'
import { getEnv } from '../modules/system/env'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const host = (await headers()).get('host')
  const payload = await getPayload({ config })
  const site = await siteForHost(payload, host)
  if (!site) return []
  return sitemapEntries(payload, site.id, siteOrigin(site, getEnv().SITE_URL_MAIN))
}
