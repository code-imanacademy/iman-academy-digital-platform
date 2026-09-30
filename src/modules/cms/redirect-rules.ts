// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T06:00Z | Version: 2 (2026-09-30T08:10Z: checked after decoding; dot segments refused; review of 2026-09-30)
// The rules of the redirect table (F-031, R-091, R-044, MG-015, D-083), kept pure so the collection
// that stores redirects, the proxy that serves them and the checker that tests them share one
// answer. No database and no Payload here: the proxy loads this file on every public request.

/** The status codes a redirect answers with (MG-015, RF-B21): 301 moved, or 410 gone. */
export const REDIRECT_STATUSES = ['301', '410'] as const
export type RedirectStatus = (typeof REDIRECT_STATUSES)[number]

/**
 * Addresses that belong to the application, never to content: the admin panel, the APIs, staff
 * sign-in and Next's own files. A redirect from one of them could lock staff out.
 */
const RESERVED = /^\/(?:admin|api|staff|_next|next)(?:\/|$)/

/**
 * A request path as the redirect table stores and matches it: no query or fragment, one leading
 * slash, no repeated slashes, no trailing slash except for "/" itself. Old WordPress addresses end
 * in "/" (url-inventory.csv, 115 of 115), so "/our-journey/" and "/our-journey" are one address.
 * Returns null for anything that is not a site path, including one that holds a space, a
 * backslash, a control character or a "." or ".." segment once decoded ("/%5Cadmin" is refused
 * like "/\admin"). Pure.
 */
export function normalizePath(value: unknown): string | null {
  if (typeof value !== 'string') return null
  let path = value.trim()
  if (!path.startsWith('/') || path.startsWith('//') || /[\s\\]/.test(path)) return null
  path = path.replace(/[?#].*$/, '').replace(/\/{2,}/g, '/')
  // One form for "/ابن-سينا" typed by staff and "/%D8%A7..." requested by a browser.
  try {
    path = decodeURI(path)
  } catch {
    // A malformed escape is matched as it was sent.
  }
  // Checked again after decoding, so an escape cannot bring in what the raw form may not hold.
  if (!path.startsWith('/') || path.startsWith('//') || /[\s\\\u0000-\u001f\u007f]/.test(path))
    return null
  if (path.split('/').some((segment) => segment === '.' || segment === '..')) return null
  if (path.length > 1) path = path.replace(/\/+$/, '')
  return path || '/'
}

export function isReservedPath(path: string): boolean {
  return RESERVED.test(path)
}

/**
 * The host names an absolute target may point at: the platform's own site domains and the
 * configured list (`redirects.allowed-hosts`), which is space- or comma-separated. Pure.
 */
export function allowedHosts(siteDomains: Array<string | null | undefined>, configured: unknown) {
  const listed = typeof configured === 'string' ? configured.split(/[\s,]+/) : []
  return new Set(
    [...siteDomains, ...listed]
      .map((h) => (h ?? '').trim().toLowerCase())
      .filter((h) => h.length > 0),
  )
}

export type TargetCheck =
  | { ok: true; kind: 'path'; target: string }
  | { ok: true; kind: 'absolute'; target: string }
  | { ok: false; message: string }

/**
 * A redirect target is a path on the same site, or an https address on an allowed host (the
 * open-redirect abuse case, architecture section 9). Never javascript:, http: or another host.
 * Pure.
 */
export function checkTarget(value: unknown, hosts: Set<string>): TargetCheck {
  if (typeof value !== 'string' || !value.trim()) {
    return { ok: false, message: 'Enter the address to send visitors to.' }
  }
  const raw = value.trim()
  if (raw.startsWith('/')) {
    const path = normalizePath(raw)
    if (!path) return { ok: false, message: 'Use a path on this site, such as /en/explore.' }
    const query = raw.match(/\?[^#]*/)?.[0] ?? ''
    return { ok: true, kind: 'path', target: path + query }
  }
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return {
      ok: false,
      message: 'Use a path on this site, such as /en/explore, or an https address.',
    }
  }
  if (url.protocol !== 'https:' || url.username || url.password) {
    return { ok: false, message: 'An address on another site must start with https://.' }
  }
  if (!hosts.has(url.hostname.toLowerCase())) {
    return {
      ok: false,
      message: `${url.hostname} is not an allowed host. Ask a system administrator to add it to "Redirects: allowed hosts".`,
    }
  }
  return { ok: true, kind: 'absolute', target: url.toString() }
}

/** The path part of a stored target, for the one-hop check: null for another site's address. */
export function targetPath(target: string | null | undefined): string | null {
  if (!target || !target.startsWith('/')) return null
  return normalizePath(target)
}

/** A redirect as the proxy holds it in memory. */
export interface ServedRedirect {
  target: string | null
  status: RedirectStatus
}

export type ProxyDecision =
  | { kind: 'redirect'; status: 301; location: string }
  | { kind: 'gone' }
  | { kind: 'rewrite'; path: string }
  | { kind: 'next' }

/**
 * What the proxy does with a public request (D-083). A redirect row wins; otherwise an address
 * with a trailing slash is served from the same address without it, so every kept WordPress
 * address answers 200 in place (A-009) instead of Next's 308. The visitor's query string is kept
 * on a site-path target that has none of its own. Pure.
 */
export function decide(
  pathname: string,
  search: string,
  lookup: (path: string) => ServedRedirect | undefined,
): ProxyDecision {
  const path = normalizePath(pathname)
  if (!path || isReservedPath(path)) return { kind: 'next' }
  const hit = lookup(path)
  if (hit?.status === '410') return { kind: 'gone' }
  if (hit?.status === '301' && hit.target) {
    if (!hit.target.startsWith('/')) return { kind: 'redirect', status: 301, location: hit.target }
    // Paths are stored decoded ("/ابن-سينا"); a Location header carries them encoded.
    const [pathPart = '/', query] = hit.target.split(/\?(.*)/s)
    const location = encodeURI(pathPart) + (query != null ? `?${query}` : search)
    return { kind: 'redirect', status: 301, location }
  }
  if (pathname.length > 1 && pathname.endsWith('/') && path !== pathname) {
    return { kind: 'rewrite', path }
  }
  return { kind: 'next' }
}
