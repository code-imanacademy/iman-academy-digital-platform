// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T06:00Z | Version: 1
// The redirect map as the proxy reads it (F-031, D-083). The proxy runs before any page and has no
// Payload instance, so it reads the two tables it needs with one small pool of its own and keeps
// the whole map in memory: a few hundred rows, reloaded at most every 30 seconds. A change saved in
// the redirect manager is therefore served within 30 seconds, with no deployment. If the database
// cannot be read, the request goes on to the page as if there were no redirect (fail open: a
// redirect is navigation, not a money or access path), and the last map loaded stays in use.
import { Pool } from 'pg'

import { databaseConnectionString, getEnv } from '../system/env'
import { normalizePath, type RedirectStatus, type ServedRedirect } from './redirect-rules'

export const REDIRECT_CACHE_MS = 30_000

interface SiteRow {
  id: number
  key: string
  name: string
  domain: string | null
}

export interface RedirectMap {
  sites: SiteRow[]
  bySite: Map<number, Map<string, ServedRedirect>>
}

let pool: Pool | undefined
let current: { at: number; map: RedirectMap } | undefined
let loading: Promise<RedirectMap> | undefined

function db(): Pool {
  pool ??= new Pool({ connectionString: databaseConnectionString(getEnv()), max: 2 })
  return pool
}

async function load(): Promise<RedirectMap> {
  const client = db()
  const sites = await client.query<SiteRow>('SELECT id, key, name, domain FROM sites')
  const rows = await client.query<{
    site_id: number
    source: string
    target: string | null
    status_code: RedirectStatus
  }>('SELECT site_id, source, target, status_code FROM redirects')
  const bySite = new Map<number, Map<string, ServedRedirect>>()
  for (const row of rows.rows) {
    const source = normalizePath(row.source)
    if (!source) continue
    let site = bySite.get(row.site_id)
    if (!site) bySite.set(row.site_id, (site = new Map()))
    site.set(source, { target: row.target, status: row.status_code })
  }
  return { sites: sites.rows, bySite }
}

/** The map in force, reloaded when older than the cache time. Never throws once one has loaded. */
export async function redirectMap(now = Date.now()): Promise<RedirectMap | undefined> {
  if (current && now - current.at < REDIRECT_CACHE_MS) return current.map
  loading ??= load().finally(() => {
    loading = undefined
  })
  try {
    const map = await loading
    current = { at: Date.now(), map }
    return map
  } catch (error) {
    console.error('redirects: the redirect map could not be loaded', (error as Error).message)
    // Try again on the next request, not on every one: keep the old map for another period.
    if (current) current = { at: Date.now(), map: current.map }
    return current?.map
  }
}

/** The site of a host, as siteForHost decides it (D-023): its domain, otherwise the main site. */
export function siteOfHost(map: RedirectMap, host: string | null | undefined): SiteRow | undefined {
  const hostname = (host ?? '').split(':')[0]?.toLowerCase() ?? ''
  return (
    (hostname ? map.sites.find((s) => s.domain?.toLowerCase() === hostname) : undefined) ??
    map.sites.find((s) => s.key === 'main')
  )
}

/** For tests: forget the loaded map so the next request reads the database. */
export function resetRedirectMap(): void {
  current = undefined
}
