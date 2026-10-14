// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-14T06:30Z | Version: 1
// Integration tests of the migration inventory table against the test database (F-005, MG-019,
// D-050; R-064, AC-006). Only the loader, running with no person, writes a row, and each write is
// audited; nobody edits a disposition here (D-084); holders of cms.navigation.manage read their own
// site's rows only; one row per key; a redirect or merge row has a target. Synthetic accounts (R-041).
import { randomUUID } from 'node:crypto'

import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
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
      email: `inventory-${randomUUID()}@example.test`,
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

const key = (name: string) => `t-${name}-${randomUUID().slice(0, 8)}`

async function load(data: {
  site?: number
  kind?: 'url' | 'media' | 'download' | 'form' | 'redirect'
  sourceKey?: string
  disposition?: 'keep' | 'redirect' | 'merge' | null
  targetPath?: string | null
}) {
  return payload.create({
    collection: 'migration-inventory',
    data: {
      site: data.site ?? (await one('sites', 'main')).id,
      kind: data.kind ?? 'url',
      sourceKey: data.sourceKey ?? key('row'),
      sourcePath: '/an-old-page/',
      disposition: data.disposition === undefined ? 'keep' : data.disposition,
      targetPath: data.targetPath ?? null,
      approvalRef: 'D-084',
    },
    overrideAccess: true,
  })
}

const reject = (p: Promise<unknown>) => expect(p).rejects.toThrow()

describe('the loader writes the inventory (MG-019)', () => {
  it('stores a row with an empty sub-key and audits it', async () => {
    const doc = await load({})
    expect(doc.subKey).toBe('')
    const audit = await payload.find({
      collection: 'audit-events',
      where: {
        and: [
          { action: { equals: 'migration-inventory.create' } },
          { subjectId: { equals: String(doc.id) } },
        ],
      },
      overrideAccess: true,
    })
    expect(audit.docs).toHaveLength(1)
    expect(audit.docs[0]!.actorLabel).toBe('system')
    expect(audit.docs[0]!.after).toMatchObject({ disposition: 'keep', approvalRef: 'D-084' })
  })

  it('audits a changed disposition with its before and after', async () => {
    const doc = await load({})
    await payload.update({
      collection: 'migration-inventory',
      id: doc.id,
      data: { disposition: 'redirect', targetPath: '/en/news-and-stories' },
      overrideAccess: true,
    })
    const audit = await payload.find({
      collection: 'audit-events',
      where: {
        and: [
          { action: { equals: 'migration-inventory.update' } },
          { subjectId: { equals: String(doc.id) } },
        ],
      },
      overrideAccess: true,
    })
    expect(audit.docs[0]!.before).toMatchObject({ disposition: 'keep', targetPath: null })
    expect(audit.docs[0]!.after).toMatchObject({
      disposition: 'redirect',
      targetPath: '/en/news-and-stories',
    })
  })

  it('refuses a second row with the same site, kind and key', async () => {
    const sourceKey = key('twice')
    await load({ sourceKey })
    await reject(load({ sourceKey }))
    // The same key under another kind is another row.
    await expect(load({ sourceKey, kind: 'redirect', disposition: null })).resolves.toBeTruthy()
  })

  it('refuses a redirect or merge row without a new address', async () => {
    await reject(load({ disposition: 'redirect' }))
    await reject(load({ disposition: 'merge', targetPath: '' }))
    await expect(load({ disposition: 'merge', targetPath: '/en/explore' })).resolves.toBeTruthy()
  })
})

describe('who may see and change the inventory', () => {
  it('nobody signed in creates, changes or deletes a row, not even a system administrator', async () => {
    const admin = await staff('system-administrator')
    const doc = await load({})
    await reject(
      payload.create({
        collection: 'migration-inventory',
        data: {
          site: (await one('sites', 'main')).id,
          kind: 'url',
          sourceKey: key('person'),
          sourcePath: '/x/',
          disposition: 'keep',
          approvalRef: 'D-084',
        },
        user: admin,
        overrideAccess: false,
      }),
    )
    await reject(
      payload.update({
        collection: 'migration-inventory',
        id: doc.id,
        data: { disposition: 'retire' },
        user: admin,
        overrideAccess: false,
      }),
    )
    await reject(
      payload.delete({
        collection: 'migration-inventory',
        id: doc.id,
        user: admin,
        overrideAccess: false,
      }),
    )
  })

  it("a publisher reads their own site's rows only; a contributor is refused", async () => {
    const mainRow = await load({})
    const trustRow = await load({ site: (await one('sites', 'trust')).id })
    const read = async (user: Awaited<ReturnType<typeof staff>>) =>
      (
        await payload.find({
          collection: 'migration-inventory',
          where: { id: { in: [mainRow.id, trustRow.id] } },
          user,
          overrideAccess: false,
        })
      ).docs.map((d) => d.id)
    expect(await read(await staff('publisher', 'main'))).toEqual([mainRow.id])
    await reject(read(await staff('content-contributor', 'main')))
  })
})
