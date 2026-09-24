// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:55Z | Version: 2 (2026-09-24T10:30Z: safeRedirectPath, RV-2)
// Sends the admin panel's own sign-in, first-user and logout screens to the staff sign-in flow
// (F-021, D-034). Payload's password login is disabled, so its screens would be dead ends. This is
// navigation only: access is decided by the Payload strategy on the server, never here.
import { NextResponse, type NextRequest } from 'next/server'

import { safeRedirectPath } from './modules/identity/policy'

const routes: Record<string, string> = {
  '/admin/login': '/staff/sign-in',
  '/admin/create-first-user': '/staff/sign-in',
  '/admin/forgot': '/staff/reset-password',
  '/admin/logout': '/staff/sign-out',
}

export function proxy(request: NextRequest) {
  const target = routes[request.nextUrl.pathname]
  if (!target) return NextResponse.next()
  const url = new URL(target, request.url)
  const redirectTo = request.nextUrl.searchParams.get('redirect')
  if (target === '/staff/sign-in' && redirectTo) {
    url.searchParams.set('next', safeRedirectPath(redirectTo))
  }
  return NextResponse.redirect(url)
}

export const config = {
  matcher: ['/admin/login', '/admin/create-first-user', '/admin/forgot', '/admin/logout'],
}
