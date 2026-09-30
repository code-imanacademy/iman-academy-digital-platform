// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T06:50Z | Version: 1
// Integration tests of redirects against the test database (F-031: R-091, R-044, MG-015, D-083;
// the service half of AC-042). Holders of cms.navigation.manage for a site keep its redirects as
// data, audited; nobody else can; the table never holds a chain, a reserved address or a target
// outside the site and the allowed hosts; the proxy answers 301 in one hop, 410 for gone, and
// serves an old address with a trailing slash in place. Synthetic accounts (R-041).
import { randomUUID } from 'node:crypto'

import { NextRequest } from 'next/server'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload
let proxy: typeof import('../../src/proxy').proxy
let resetRedirectMap: () => void

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  proxy = (await import('../../src/proxy')).proxy
  resetRedirectMap = (await import('../../src/modules/cms/redirect-lookup')).resetRedirectMap
})

afterAll(async () => {
  await payload?.destroy()
})

const one = async (collection: 'roles' | 'sites', key: string) =>
  (
    await payload.find({
      collection,
      where: { key: { equals: key } },
      limit: 1,
      overrideAccess: true,
    })
  ).docs[0]!

async function staff(roleKey: string, siteKey?: string) {
  const site = siteKey ? (await one('sites', siteKey)).id : null
  const doc = await payload.create({
    collection: 'users',
    data: {
      email: `redirects-${randomUUID()}@example.test`,
      name: 'Synthetic Staff',
      signInMethod: 'google',
      status: 'active',
      roles: [{ role: (await one('roles', roleKey)).id, site }],
    },
    overrideAccess: true,
  })
  const user = await payload.findByID({
    collection: 'users',
    id: doc.id,
    depth: 1,
    overrideAccess: true,
  })
  return { ...user, collection: 'users' as const }
}

type Staff = Awaited<ReturnType<typeof staff>>

/** A fresh old address, so tests never share rows. */
const addr = (name: string) => `/t-${name}-${randomUUID().slice(0, 8)}`

async function add(
  user: Staff,
  data: { source: string; target?: string | null; statusCode?: '301' | '410'; site?: number },
) {
  return payload.create({
    collection: 'redirects',
    data: {
      site: data.site ?? (await one('sites', 'main')).id,
      statusCode: '301',
      origin: 'staff',
      ...data,
    },
    user,
    overrideAccess: false,
  })
}

const reject = (p: Promise<unknown>) => expect(p).rejects.toThrow()

async function request(path: string) {
  resetRedirectMap()
  return proxy(new NextRequest(`http://localhost${path}`))
}

describe('who maintains redirects (R-091)', () => {
  it('a publisher on the main site creates one; it is stored normalised and audited', async () => {
    const publisher = await staff('publisher', 'main')
    const source = addr('journey')
    const doc = await add(publisher, { source: `${source}/`, target: '/en/explore/our-journey/' })
    expect(doc.source).toBe(source)
    expect(doc.target).toBe('/en/explore/our-journey')
    expect(doc.origin).toBe('staff')
    expect(typeof doc.createdBy === 'object' ? doc.createdBy?.id : doc.createdBy).toBe(publisher.id)
    const audit = await payload.find({
      collection: 'audit-events',
      where: {
        and: [{ action: { equals: 'redirect.create' } }, { subjectId: { equals: String(doc.id) } }],
      },
      overrideAccess: true,
    })
    expect(audit.docs).toHaveLength(1)
    expect(audit.docs[0]!.after).toMatchObject({
      source,
      target: '/en/explore/our-journey',
      statusCode: '301',
    })
  })

  it('a contributor, and a publisher of the other site, cannot', async () => {
    await reject(
      add(await staff('content-contributor', 'main'), { source: addr('c'), target: '/en' }),
    )
    await reject(add(await staff('publisher', 'trust'), { source: addr('t'), target: '/en' }))
  })

  it('a publisher of the other site cannot read or change the main site redirects', async () => {
    const doc = await add(await staff('publisher', 'main'), { source: addr('r'), target: '/en' })
    const other = await staff('publisher', 'trust')
    const seen = await payload.find({
      collection: 'redirects',
      where: { id: { equals: doc.id } },
      user: other,
      overrideAccess: false,
    })
    expect(seen.docs).toHaveLength(0)
    await reject(
      payload.update({
        collection: 'redirects',
        id: doc.id,
        data: { target: '/x' },
        user: other,
        overrideAccess: false,
      }),
    )
  })

  it('nobody deletes a redirect, and the old address never changes', async () => {
    const publisher = await staff('publisher', 'main')
    const doc = await add(publisher, { source: addr('keep'), target: '/en' })
    await reject(
      payload.delete({
        collection: 'redirects',
        id: doc.id,
        user: publisher,
        overrideAccess: false,
      }),
    )
    await reject(
      payload.update({
        collection: 'redirects',
        id: doc.id,
        data: { source: addr('moved') },
        user: publisher,
        overrideAccess: false,
      }),
    )
    const updated = await payload.update({
      collection: 'redirects',
      id: doc.id,
      data: { source: `${doc.source}/`, notes: 'same address with a slash is allowed' },
      user: publisher,
      overrideAccess: false,
    })
    expect(updated.source).toBe(doc.source)
  })
})

describe('what the table refuses (MG-015)', () => {
  it('a second redirect for the same address, with or without the slash', async () => {
    const publisher = await staff('publisher', 'main')
    const source = addr('dup')
    await add(publisher, { source, target: '/en' })
    await reject(add(publisher, { source: `${source}/`, target: '/en/explore' }))
  })

  it("the platform's own addresses and the home page", async () => {
    const publisher = await staff('publisher', 'main')
    for (const source of ['/admin', '/api/users', '/staff/sign-in', '/', 'no-leading-slash'])
      await reject(add(publisher, { source, target: '/en' }))
  })

  it('targets outside the site and the allowed hosts (open redirect)', async () => {
    const publisher = await staff('publisher', 'main')
    for (const target of [
      'https://evil.example/',
      'http://evil.example/',
      'javascript:alert(1)',
      '//evil.example/',
      '',
    ])
      await reject(add(publisher, { source: addr('open'), target }))
  })

  it('a redirect to itself, or to an address that itself redirects', async () => {
    const publisher = await staff('publisher', 'main')
    const a = addr('a')
    await reject(add(publisher, { source: a, target: `${a}/` }))
    const b = addr('b')
    await add(publisher, { source: b, target: '/en' })
    await expect(add(publisher, { source: a, target: b })).rejects.toThrow(/itself redirects/)
  })
})

describe('one hop only (MG-015, AC-042)', () => {
  it('redirects that pointed at an address now redirected move on to its target', async () => {
    const publisher = await staff('publisher', 'main')
    const a = addr('first')
    const b = addr('second')
    const first = await add(publisher, { source: a, target: b })
    await add(publisher, { source: b, target: '/en/explore' })
    const moved = await payload.findByID({
      collection: 'redirects',
      id: first.id,
      overrideAccess: true,
    })
    expect(moved.target).toBe('/en/explore')
    const audit = await payload.find({
      collection: 'audit-events',
      where: {
        and: [
          { action: { equals: 'redirect.update' } },
          { subjectId: { equals: String(first.id) } },
        ],
      },
      overrideAccess: true,
    })
    expect(audit.docs[0]!.before).toMatchObject({ target: b })
  })

  it('an address others point at cannot be marked gone; a gone address has no target', async () => {
    const publisher = await staff('publisher', 'main')
    const a = addr('pointer')
    const b = addr('pointed')
    await add(publisher, { source: a, target: b })
    await expect(add(publisher, { source: b, statusCode: '410' })).rejects.toThrow(/points to/)
    const gone = await add(publisher, { source: addr('gone'), target: '/en', statusCode: '410' })
    expect(gone.target).toBeNull()
  })

  it('two saves at the same moment cannot together store a chain (review of 2026-09-30)', async () => {
    const { hopProblems } = await import('../../src/modules/cms/redirect-check')
    const main = await one('sites', 'main')
    for (let round = 0; round < 5; round++) {
      const publisher = await staff('publisher', 'main')
      const a = addr('race-a')
      const b = addr('race-b')
      await Promise.allSettled([
        add(publisher, { source: a, target: b }),
        add(publisher, { source: b, target: '/en/explore' }),
      ])
      const rows = await payload.find({
        collection: 'redirects',
        where: { and: [{ site: { equals: main.id } }, { source: { in: [a, b] } }] },
        overrideAccess: true,
      })
      const table = new Map(
        rows.docs.map((r) => [r.source, { target: r.target ?? null, status: r.statusCode }]),
      )
      expect(hopProblems(table)).toEqual([])
    }
  })
})

describe('the proxy (D-083)', () => {
  it('answers 301 in one hop with the stored target, with or without the slash', async () => {
    const publisher = await staff('publisher', 'main')
    const source = addr('served')
    await add(publisher, { source, target: '/en/explore/our-journey' })
    for (const path of [`${source}/`, source]) {
      const res = await request(path)
      expect(res.status).toBe(301)
      // Absolute, on the host asked: Next's server fails on a relative Location from a proxy
      // (staging, 2026-09-30) and turns a same-origin one into a path itself.
      expect(res.headers.get('location')).toBe('http://localhost/en/explore/our-journey')
    }
  })

  it('answers 410 with a page back to the site for an address marked gone', async () => {
    const publisher = await staff('publisher', 'main')
    const source = addr('removed')
    await add(publisher, { source, statusCode: '410' })
    const res = await request(`${source}/`)
    expect(res.status).toBe(410)
    expect(await res.text()).toContain('href="/"')
  })

  it('serves an address with no redirect and a trailing slash in place, without a redirect', async () => {
    const res = await request('/en/explore/no-redirect-here/')
    expect(res.status).toBe(200)
    expect(res.headers.get('location')).toBeNull()
    expect(res.headers.get('x-middleware-rewrite')).toMatch(/\/en\/explore\/no-redirect-here$/)
  })

  it("serves only the request's own site's redirects", async () => {
    const trust = await one('sites', 'trust')
    const source = addr('trust-only')
    await add(await staff('publisher', 'trust'), { source, target: '/', site: trust.id })
    // localhost is not the Trust site's domain, so the main site answers: no redirect.
    const res = await request(source)
    expect(res.status).toBe(200)
    expect(res.headers.get('location')).toBeNull()
  })

  it('still sends the admin sign-in screen to staff sign-in', async () => {
    const res = await request('/admin/login')
    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toMatch(/\/staff\/sign-in$/)
  })
})
