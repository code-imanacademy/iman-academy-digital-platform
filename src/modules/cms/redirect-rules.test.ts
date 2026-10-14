// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T06:40Z | Version: 1
// The redirect rules (F-031, R-091, MG-015, D-083): one form per address, no redirect of the
// platform's own addresses, no target outside the site or the allowed hosts (the open-redirect
// abuse case, architecture section 9), and the proxy's answer for each kind of request. Tests
// src/modules/cms/redirect-rules.ts.
import { describe, expect, it } from 'vitest'

import {
  allowedHosts,
  checkTarget,
  decide,
  isReservedPath,
  normalizePath,
  targetPath,
  type ServedRedirect,
} from './redirect-rules'

describe('normalizePath', () => {
  it('treats the WordPress form with a trailing slash and the form without it as one address', () => {
    expect(normalizePath('/our-journey/')).toBe('/our-journey')
    expect(normalizePath('/our-journey')).toBe('/our-journey')
    expect(normalizePath('/en/explore//about///')).toBe('/en/explore/about')
    expect(normalizePath('/')).toBe('/')
  })

  it('drops the query and fragment', () => {
    expect(normalizePath('/news/?page=2#top')).toBe('/news')
  })

  it('matches an encoded Arabic address with the typed one', () => {
    expect(normalizePath('/%D8%A7%D8%A8%D9%86/')).toBe('/ابن')
    expect(normalizePath('/%E0%A4%A/')).toBe('/%E0%A4%A')
  })

  it('refuses anything that is not a site path', () => {
    for (const bad of [
      '/%5Cadmin',
      '/%5C%5Cevil.example',
      '/a%0D%0ALocation:%20x',
      '/a%09b',
      '/a/../admin',
      '/./x',
      '/a/%2E%2E/b',
      'our-journey',
      '//evil.example/x',
      'https://iman.academy/x',
      '/a b',
      '/a\\b',
      7,
      null,
    ])
      expect(normalizePath(bad)).toBeNull()
  })
})

describe('isReservedPath', () => {
  it('keeps the admin panel, APIs, staff sign-in and Next files out of the table', () => {
    for (const p of [
      '/admin',
      '/admin/collections/pages',
      '/api/auth/x',
      '/staff/sign-in',
      '/_next/static/a.js',
    ])
      expect(isReservedPath(p)).toBe(true)
    for (const p of ['/administration', '/en/staff-list', '/apiary'])
      expect(isReservedPath(p)).toBe(false)
  })
})

describe('checkTarget', () => {
  const hosts = allowedHosts(['iman.academy', 'trust.iman.academy', null], 'partner.example.org')

  it('accepts a site path, normalised, with its own query', () => {
    expect(checkTarget('/en/explore/our-journey/', hosts)).toEqual({
      ok: true,
      kind: 'path',
      target: '/en/explore/our-journey',
    })
    expect(checkTarget('/en/news-and-stories?tag=x', hosts)).toMatchObject({
      target: '/en/news-and-stories?tag=x',
    })
  })

  it('accepts https on the platform sites and configured hosts only', () => {
    expect(checkTarget('https://trust.iman.academy/donate', hosts)).toMatchObject({
      ok: true,
      kind: 'absolute',
    })
    expect(checkTarget('https://partner.example.org/', hosts)).toMatchObject({ ok: true })
    expect(checkTarget('https://evil.example/', hosts)).toMatchObject({ ok: false })
    expect(checkTarget('https://iman.academy.evil.example/', hosts)).toMatchObject({ ok: false })
  })

  it('refuses other schemes, credentials in the address and protocol-relative paths', () => {
    for (const bad of [
      'http://iman.academy/',
      'javascript:alert(1)',
      'data:text/html,x',
      'https://user:pw@iman.academy/',
      '//evil.example/',
      '',
      null,
    ])
      expect(checkTarget(bad, hosts).ok).toBe(false)
  })

  it('reads the configured list separated by spaces or commas', () => {
    expect([...allowedHosts([], 'a.example, b.example  c.example')]).toEqual([
      'a.example',
      'b.example',
      'c.example',
    ])
    expect(allowedHosts([], null).size).toBe(0)
  })
})

describe('targetPath', () => {
  it('is the address a path target lands on, and nothing for another site', () => {
    expect(targetPath('/en/explore/?x=1')).toBe('/en/explore')
    expect(targetPath('https://trust.iman.academy/')).toBeNull()
    expect(targetPath(null)).toBeNull()
  })
})

describe('decide (the proxy, D-083)', () => {
  const table = new Map<string, ServedRedirect>([
    ['/our-journey', { target: '/en/explore/our-journey', status: '301' }],
    ['/old-appeal', { target: 'https://trust.iman.academy/appeal', status: '301' }],
    ['/filtered', { target: '/en/news-and-stories?tag=sports', status: '301' }],
    ['/ابن', { target: '/en/ابن-سينا', status: '301' }],
    ['/futsal-gallery', { target: null, status: '410' }],
  ])
  const lookup = (p: string) => table.get(p)

  it('answers a redirect with one 301, whatever the trailing slash', () => {
    for (const p of ['/our-journey/', '/our-journey'])
      expect(decide(p, '', lookup)).toEqual({
        kind: 'redirect',
        status: 301,
        location: '/en/explore/our-journey',
      })
  })

  it("keeps the visitor's query unless the target has its own", () => {
    expect(decide('/our-journey/', '?utm_source=x', lookup)).toMatchObject({
      location: '/en/explore/our-journey?utm_source=x',
    })
    expect(decide('/filtered/', '?utm_source=x', lookup)).toMatchObject({
      location: '/en/news-and-stories?tag=sports',
    })
    expect(decide('/old-appeal/', '?a=1', lookup)).toMatchObject({
      location: 'https://trust.iman.academy/appeal',
    })
  })

  it('sends an Arabic target encoded, as a Location header must be', () => {
    expect(decide('/%D8%A7%D8%A8%D9%86/', '', lookup)).toMatchObject({
      location: '/en/%D8%A7%D8%A8%D9%86-%D8%B3%D9%8A%D9%86%D8%A7',
    })
  })

  it('answers an address marked gone with 410', () => {
    expect(decide('/futsal-gallery/', '', lookup)).toEqual({ kind: 'gone' })
  })

  it('serves a kept address with a trailing slash in place, not with a 308', () => {
    expect(decide('/en/explore/our-journey/', '', lookup)).toEqual({
      kind: 'rewrite',
      path: '/en/explore/our-journey',
    })
    expect(decide('/en/explore/our-journey', '', lookup)).toEqual({ kind: 'next' })
    expect(decide('/', '', lookup)).toEqual({ kind: 'next' })
  })

  it('never touches the platform addresses', () => {
    const everything = () => ({ target: '/x', status: '301' as const })
    expect(decide('/admin/', '', everything)).toEqual({ kind: 'next' })
    expect(decide('/staff/sign-in', '', everything)).toEqual({ kind: 'next' })
  })
})
