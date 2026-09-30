// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:55Z | Version: 4 (2026-09-30T07:30Z: absolute Location, as Next's server requires, F-031)
// Runs before every page. Two jobs:
// 1. Sends the admin panel's own sign-in, first-user and logout screens to the staff sign-in flow
//    (F-021, D-034). Payload's password login is disabled, so its screens would be dead ends. This
//    is navigation only: access is decided by the Payload strategy on the server, never here.
// 2. Serves the redirect table of the request's site (F-031, R-091, D-083): a 301 in one hop, or a
//    410 for an address marked gone, and serves an old address that ends in "/" in place. A page
//    cannot answer 301 (Next's redirect() answers 307 or 308), and AC-042 checks for 301.
import { NextResponse, type NextRequest } from 'next/server'

import { redirectMap, siteOfHost } from './modules/cms/redirect-lookup'
import { decide } from './modules/cms/redirect-rules'
import { safeRedirectPath } from './modules/identity/policy'

const routes: Record<string, string> = {
  '/admin/login': '/staff/sign-in',
  '/admin/create-first-user': '/staff/sign-in',
  '/admin/forgot': '/staff/reset-password',
  '/admin/logout': '/staff/sign-out',
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

/** The page for an address marked gone: plain, with the way back to the site (SCR-025). */
function gone(siteName: string) {
  const name = escapeHtml(siteName)
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page removed | ${name}</title><style>body{font-family:system-ui,sans-serif;margin:0;padding:3rem 1rem;color:#1f1f1f;background:#fff}main{max-width:36rem;margin:0 auto}h1{color:#470a69}a{color:#7c1da9}</style></head><body><main><h1>This page has been removed</h1><p>The page you asked for is no longer on the ${name} website.</p><p><a href="/">Go to the home page</a></p></main></body></html>`
  return new NextResponse(html, {
    status: 410,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  })
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const target = routes[pathname]
  if (target) {
    const url = new URL(target, request.url)
    const redirectTo = request.nextUrl.searchParams.get('redirect')
    if (target === '/staff/sign-in' && redirectTo) {
      url.searchParams.set('next', safeRedirectPath(redirectTo))
    }
    return NextResponse.redirect(url)
  }

  const map = await redirectMap()
  const site = map ? siteOfHost(map, request.headers.get('host')) : undefined
  const own = site ? map?.bySite.get(site.id) : undefined
  const decision = decide(pathname, search, (path) => own?.get(path))
  switch (decision.kind) {
    case 'redirect':
      // Next's server reads a proxy's Location as an absolute URL (a relative one fails with
      // "Invalid URL", found on staging 2026-09-30) and sends a same-origin one on as a relative
      // path, so the visitor stays on the host they asked.
      return NextResponse.redirect(new URL(decision.location, request.url), {
        status: 301,
        headers: { 'cache-control': 'no-store' },
      })
    case 'gone':
      return gone(site?.name ?? 'Iman Academy')
    case 'rewrite':
      // A plain URL: NextURL would put the trailing slash back on the path.
      return NextResponse.rewrite(new URL(decision.path + search, request.url))
    default:
      return NextResponse.next()
  }
}

export const config = {
  // The admin screens above, and every public address. The admin panel, the APIs, staff sign-in
  // and Next's own files are never redirected (redirect-rules.ts refuses them too).
  matcher: [
    '/admin/login',
    '/admin/create-first-user',
    '/admin/forgot',
    '/admin/logout',
    '/((?!_next/|next/|api/|admin/|admin$|staff/|staff$).*)',
  ],
}
