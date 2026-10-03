// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-03T12:00Z | Version: 1
// /robots.txt (F-030, R-090, A-049): production lets crawlers in, except staff and system
// addresses, and names the sitemap; every other environment turns all crawlers away.
import config from '@payload-config'
import type { MetadataRoute } from 'next'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import { robotsRules, siteOrigin } from '../modules/cms/seo'
import { siteForHost } from '../modules/cms/site'
import { getEnv } from '../modules/system/env'

export const dynamic = 'force-dynamic'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const env = getEnv()
  const host = (await headers()).get('host')
  const site = await siteForHost(await getPayload({ config }), host)
  return robotsRules(siteOrigin(site, env.SITE_URL_MAIN), env)
}
