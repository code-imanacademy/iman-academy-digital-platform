// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T17:00Z | Version: 2 (2026-10-06: the operations link, F-033, AC-045)
// Integration tests of the configuration service against the test database (F-023: AC-030,
// AC-031, R-083, R-048; D-049; F-033: AC-045). Synthetic accounts (R-041).
import { randomUUID } from 'node:crypto'

import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload
let getConfig: typeof import('../../src/modules/config/service').getConfig
let clearConfigCache: typeof import('../../src/modules/config/service').clearConfigCache

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  ;({ getConfig, clearConfigCache } = await import('../../src/modules/config/service'))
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

async function staff(roleKeys: string[], siteKey?: string) {
  const site = siteKey ? (await one('sites', siteKey)).id : null
  const roles = []
  for (const key of roleKeys) roles.push({ role: (await one('roles', key)).id, site })
  const doc = await payload.create({
    collection: 'users',
    data: {
      email: `config-${randomUUID()}@example.test`,
      name: 'Synthetic Staff',
      signInMethod: 'google',
      status: 'active',
      roles,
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

const propose = (user: Staff, data: Record<string, unknown>) =>
  payload.create({ collection: 'config-changes', data: data as never, user, overrideAccess: false })

const auditFor = async (action: string, changeId: number | string) =>
  (
    await payload.find({
      collection: 'audit-events',
      where: { action: { equals: action } },
      limit: 200,
      overrideAccess: true,
    })
  ).docs.filter((e) => {
    const after = e.after as { change?: number | string } | null
    return String(after?.change) === String(changeId)
  })

describe('configuration service', () => {
  it('refuses text in a whole-number value with a field message, and the old value stays (AC-030)', async () => {
    const admin = await staff(['system-administrator'])
    await propose(admin, { key: 'notifications.review-reminder-hours', value: '24' })
    clearConfigCache()
    expect(await getConfig(payload, 'notifications.review-reminder-hours')).toBe(24)

    const refused = propose(admin, {
      key: 'notifications.review-reminder-hours',
      value: 'two days',
    })
    await expect(refused).rejects.toMatchObject({
      data: { errors: [{ path: 'value', message: 'Enter a whole number, for example 48.' }] },
    })
    clearConfigCache()
    expect(await getConfig(payload, 'notifications.review-reminder-hours')).toBe(24)
  })

  it('holds a high-impact change until a second administrator approves it, and audits both (AC-031)', async () => {
    const first = await staff(['system-administrator'])
    const second = await staff(['system-administrator'])
    const url = `https://ops-${randomUUID().slice(0, 8)}.example.org/`
    const before = await getConfig(payload, 'site.operations-link.url')

    const change = await propose(first, { key: 'site.operations-link.url', value: url })
    expect(change.status).toBe('pending')
    clearConfigCache()
    expect(await getConfig(payload, 'site.operations-link.url')).toBe(before)

    // The requester cannot approve their own change.
    await expect(
      payload.update({
        collection: 'config-changes',
        id: change.id,
        data: { status: 'applied' },
        user: first,
        overrideAccess: false,
      }),
    ).rejects.toMatchObject({ data: { errors: [{ path: 'status' }] } })
    clearConfigCache()
    expect(await getConfig(payload, 'site.operations-link.url')).toBe(before)

    const approved = await payload.update({
      collection: 'config-changes',
      id: change.id,
      data: { status: 'applied' },
      user: second,
      overrideAccess: false,
    })
    expect(approved.status).toBe('applied')
    clearConfigCache()
    expect(await getConfig(payload, 'site.operations-link.url')).toBe(url)

    expect(await auditFor('config.change-requested', change.id)).toHaveLength(1)
    expect(await auditFor('config.change-approved', change.id)).toHaveLength(1)
  })

  it('never lets a change be edited after it is made', async () => {
    const admin = await staff(['system-administrator'])
    const change = await propose(admin, {
      key: 'site.operations-link.label',
      value: 'School portal',
    })
    await expect(
      payload.update({
        collection: 'config-changes',
        id: change.id,
        data: { value: 'Other' },
        user: admin,
        overrideAccess: false,
      }),
    ).rejects.toMatchObject({ data: { errors: [{ path: 'value' }] } })
  })

  it('refuses configuration to a person without config.manage, and a site-limited administrator for every site', async () => {
    const publisher = await staff(['publisher'])
    await expect(
      propose(publisher, { key: 'site.operations-link.label', value: 'X portal' }),
    ).rejects.toThrow()

    const trustOnly = await staff(['system-administrator'], 'trust')
    await expect(
      propose(trustOnly, { key: 'site.operations-link.label', value: 'X portal' }),
    ).rejects.toThrow()
    const trust = await one('sites', 'trust')
    const own = await propose(trustOnly, {
      key: 'site.operations-link.label',
      value: 'Trust portal',
      site: trust.id,
    })
    expect(own.status).toBe('applied')
    clearConfigCache()
    expect(await getConfig(payload, 'site.operations-link.label', { site: trust.id })).toBe(
      'Trust portal',
    )
  })

  // Review of 2026-09-26, findings 1 to 3.
  it('refuses rewriting who requested a change, so the requester cannot then approve it (AC-031)', async () => {
    const first = await staff(['system-administrator'])
    const second = await staff(['system-administrator'])
    const change = await propose(first, {
      key: 'site.operations-link.url',
      value: `https://forged-${randomUUID().slice(0, 8)}.example.org/`,
    })
    await expect(
      payload.update({
        collection: 'config-changes',
        id: change.id,
        data: { status: 'pending', requestedBy: second.id },
        user: first,
        overrideAccess: false,
      }),
    ).rejects.toMatchObject({ data: { errors: [{ path: 'requestedBy' }] } })
    await expect(
      payload.update({
        collection: 'config-changes',
        id: change.id,
        data: { status: 'applied' },
        user: first,
        overrideAccess: false,
      }),
    ).rejects.toMatchObject({ data: { errors: [{ path: 'status' }] } })
  })

  it('refuses rewriting the stored value of a decided change, and any update by an administrator of another site', async () => {
    const admin = await staff(['system-administrator'])
    const trust = await one('sites', 'trust')
    const change = await propose(admin, {
      key: 'site.operations-link.label',
      value: 'Trust portal',
      site: trust.id,
    })
    await expect(
      payload.update({
        collection: 'config-changes',
        id: change.id,
        data: { status: 'applied', parsedValue: 'Tampered' },
        user: admin,
        overrideAccess: false,
      }),
    ).rejects.toMatchObject({ data: { errors: [{ path: 'parsedValue' }] } })
    const mainOnly = await staff(['system-administrator'], 'main')
    await expect(
      payload.update({
        collection: 'config-changes',
        id: change.id,
        data: { status: 'applied' },
        user: mainOnly,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })

  it("shows a site-limited administrator only their site's and every site's changes and values", async () => {
    const admin = await staff(['system-administrator'])
    const main = await one('sites', 'main')
    await propose(admin, { key: 'site.operations-link.label', value: 'Main portal', site: main.id })
    const trustOnly = await staff(['system-administrator'], 'trust')
    for (const collection of ['config-changes', 'config-values'] as const) {
      const seen = await payload.find({
        collection,
        user: trustOnly,
        overrideAccess: false,
        limit: 500,
        depth: 0,
      })
      const sites = new Set(seen.docs.map((d) => (d as { site?: number | null }).site ?? null))
      expect(sites.has(main.id)).toBe(false)
    }
  })

  it('moves the operations link to a new target with no deployment (AC-045)', async () => {
    const { operationsLink } = await import('../../src/modules/cms/operations-link')
    const first = await staff(['system-administrator'])
    const second = await staff(['system-administrator'])
    const main = await one('sites', 'main')
    const setUrl = async (url: string) => {
      const change = await propose(first, {
        key: 'site.operations-link.url',
        value: url,
        site: main.id,
      })
      await payload.update({
        collection: 'config-changes',
        id: change.id,
        data: { status: 'applied' },
        user: second,
        overrideAccess: false,
      })
      clearConfigCache()
    }
    await propose(first, {
      key: 'site.operations-link.label',
      value: 'School portal',
      site: main.id,
    })
    const a = `https://ops-a-${randomUUID().slice(0, 8)}.example.org/`
    const b = `https://ops-b-${randomUUID().slice(0, 8)}.example.org/`
    await setUrl(a)
    expect(await operationsLink(payload, main.id)).toEqual({ href: a, label: 'School portal' })
    await setUrl(b)
    expect(await operationsLink(payload, main.id)).toEqual({ href: b, label: 'School portal' })
  })

  it('keeps the value history append-only in the database (D-049)', async () => {
    const pool = (payload.db as unknown as { pool: { query: (sql: string) => Promise<unknown> } })
      .pool
    await expect(pool.query('UPDATE config_values SET version = version + 1')).rejects.toThrow(
      /append-only/,
    )
    await expect(pool.query('DELETE FROM config_values')).rejects.toThrow(/append-only/)
  })
})
