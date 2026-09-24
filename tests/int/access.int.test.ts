// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T12:30Z | Version: 2 (2026-09-24T13:50Z: review fixes C1, C2, W4)
// Integration tests of roles, can() and the audit core against the test database (F-022: R-042,
// R-082, AC-029; F-027 core: D-021, AC-037; A-005; review RV-3 of F-021). Every account here is
// synthetic (R-041).
import { randomUUID } from 'node:crypto'

import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { DEFAULT_ROLES, DEFAULT_SITES } from '../../src/modules/access/permissions'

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

async function roleId(key: string) {
  const found = await payload.find({
    collection: 'roles',
    where: { key: { equals: key } },
    limit: 1,
    overrideAccess: true,
  })
  return found.docs[0]!.id
}

async function siteId(key: string) {
  const found = await payload.find({
    collection: 'sites',
    where: { key: { equals: key } },
    limit: 1,
    overrideAccess: true,
  })
  return found.docs[0]!.id
}

async function createStaff(roles: Array<{ role: string; site?: string }> = []) {
  const assignments = []
  for (const r of roles) {
    assignments.push({ role: await roleId(r.role), site: r.site ? await siteId(r.site) : null })
  }
  return payload.create({
    collection: 'users',
    data: {
      email: `staff-${randomUUID()}@example.test`,
      name: 'Synthetic Staff',
      signInMethod: 'google',
      status: 'active',
      roles: assignments,
    },
    overrideAccess: true,
  })
}

/** The staff record as the Payload strategy hands it to access functions: roles populated. */
async function asUser(doc: { id: number | string }) {
  const found = await payload.findByID({
    collection: 'users',
    id: doc.id,
    depth: 1,
    overrideAccess: true,
  })
  return { ...found, collection: 'users' as const }
}

async function auditFor(subjectType: string, subjectId: number | string) {
  return payload.find({
    collection: 'audit-events',
    where: {
      and: [{ subjectType: { equals: subjectType } }, { subjectId: { equals: String(subjectId) } }],
    },
    sort: 'occurredAt',
    // What is stored, without following the actor link to the account.
    depth: 0,
    overrideAccess: true,
    limit: 100,
  })
}

describe('defaults (A-005, D-023)', () => {
  it('the default roles and sites exist, and the administrator role is locked', async () => {
    for (const role of DEFAULT_ROLES) {
      const found = await payload.find({
        collection: 'roles',
        where: { key: { equals: role.key } },
        overrideAccess: true,
      })
      expect(found.docs, role.key).toHaveLength(1)
      expect(found.docs[0]!.locked).toBe(role.locked)
    }
    for (const site of DEFAULT_SITES) {
      const found = await payload.find({
        collection: 'sites',
        where: { key: { equals: site.key } },
        overrideAccess: true,
      })
      expect(found.docs, site.key).toHaveLength(1)
    }
  })

  it('the locked role keeps its permissions and cannot be deleted', async () => {
    const id = await roleId('system-administrator')
    await expect(
      payload.update({
        collection: 'roles',
        id,
        data: { permissions: ['audit.read'] },
        overrideAccess: true,
      }),
    ).rejects.toThrow(/locked/)
    await expect(payload.delete({ collection: 'roles', id, overrideAccess: true })).rejects.toThrow(
      /locked/,
    )
  })
})

describe('content roles reach no protected data (AC-029, R-042)', () => {
  it('a contributor and publisher cannot read the audit log, roles or other accounts', async () => {
    const other = await createStaff()
    const me = await asUser(
      await createStaff([{ role: 'content-contributor' }, { role: 'publisher' }]),
    )
    await expect(
      payload.find({ collection: 'audit-events', overrideAccess: false, user: me }),
    ).rejects.toThrow()
    await expect(
      payload.find({ collection: 'roles', overrideAccess: false, user: me }),
    ).rejects.toThrow()
    await expect(
      payload.findByID({ collection: 'users', id: other.id, overrideAccess: false, user: me }),
    ).rejects.toThrow()
  })

  it('a system administrator reads the audit log and roles', async () => {
    const admin = await asUser(await createStaff([{ role: 'system-administrator' }]))
    const audit = await payload.find({
      collection: 'audit-events',
      overrideAccess: false,
      user: admin,
    })
    expect(audit.totalDocs).toBeGreaterThan(0)
    const roles = await payload.find({ collection: 'roles', overrideAccess: false, user: admin })
    expect(roles.totalDocs).toBeGreaterThanOrEqual(DEFAULT_ROLES.length)
  })
})

describe('account management (review RV-3 of F-021, now by role)', () => {
  it('an ordinary staff member cannot reverse another account’s suspension', async () => {
    const actor = await asUser(await createStaff([{ role: 'publisher' }]))
    const other = await createStaff()
    await payload.update({
      collection: 'users',
      id: other.id,
      data: { status: 'suspended' },
      overrideAccess: true,
    })
    await expect(
      payload.update({
        collection: 'users',
        id: other.id,
        data: { status: 'active' },
        overrideAccess: false,
        user: actor,
      }),
    ).rejects.toThrow()
    const after = await payload.findByID({
      collection: 'users',
      id: other.id,
      overrideAccess: true,
    })
    expect(after.status).toBe('suspended')
  })

  it('an ordinary staff member cannot create accounts', async () => {
    const me = await asUser(await createStaff([{ role: 'publisher' }]))
    await expect(
      payload.create({
        collection: 'users',
        data: {
          email: `x-${randomUUID()}@example.test`,
          name: 'X',
          signInMethod: 'google',
          status: 'active',
        },
        overrideAccess: false,
        user: me,
      }),
    ).rejects.toThrow()
  })

  it('on their own account a staff member changes only their name, and cannot grant roles', async () => {
    const actor = await createStaff([{ role: 'content-contributor' }])
    const adminRole = await roleId('system-administrator')
    const updated = await payload.update({
      collection: 'users',
      id: actor.id,
      data: {
        name: 'New Name',
        email: `taken-${randomUUID()}@example.test`,
        status: 'suspended',
        roles: [{ role: adminRole }],
      },
      overrideAccess: false,
      user: await asUser(actor),
      depth: 0,
    })
    expect(updated.name).toBe('New Name')
    expect(updated.email).toBe(actor.email)
    expect(updated.status).toBe('active')
    expect(updated.roles?.map((r) => r.role)).toEqual(
      actor.roles?.map((r) => (typeof r.role === 'object' ? r.role.id : r.role)),
    )
  })

  it('a system administrator creates an account, assigns a site-limited role, and it is audited', async () => {
    const admin = await asUser(await createStaff([{ role: 'system-administrator' }]))
    const created = await payload.create({
      collection: 'users',
      data: {
        email: `new-${randomUUID()}@example.test`,
        name: 'New',
        signInMethod: 'google',
        status: 'active',
        roles: [{ role: await roleId('trust-content-editor'), site: await siteId('trust') }],
      },
      overrideAccess: false,
      user: admin,
    })
    await payload.update({
      collection: 'users',
      id: created.id,
      data: { status: 'suspended' },
      overrideAccess: false,
      user: admin,
    })
    const events = await auditFor('users', created.id)
    expect(events.docs.map((e) => e.action)).toEqual(['user.create', 'user.update'])
    expect(events.docs[0]!.actorLabel).toBe(`staff:${admin.id}`)
    expect(JSON.stringify(events.docs)).not.toContain(admin.email)
    expect(events.docs[1]!.after).toEqual({ status: 'suspended' })
  })

  it('email and name are recorded only as changed, never with their values (D-049)', async () => {
    const { PERSONAL_VALUE_NOT_STORED } = await import('../../src/modules/audit/audit')
    const created = await createStaff()
    await payload.update({
      collection: 'users',
      id: created.id,
      data: { name: 'Another Name' },
      overrideAccess: true,
    })
    const events = await auditFor('users', created.id)
    const text = JSON.stringify(events.docs.map((e) => [e.before, e.after]))
    expect(text).not.toContain(created.email)
    expect(text).not.toContain('Another Name')
    expect(events.docs[0]!.after).toMatchObject({ email: PERSONAL_VALUE_NOT_STORED })
    expect(events.docs[1]!.after).toEqual({ name: PERSONAL_VALUE_NOT_STORED })
  })

  it('the last active system administrator cannot be suspended or lose the role', async () => {
    // Test database only (tests/int/global-setup.ts): no other administrator may exist here.
    const adminRole = await roleId('system-administrator')
    const holders = await payload.find({
      collection: 'users',
      where: { 'roles.role': { equals: adminRole } },
      overrideAccess: true,
      limit: 1000,
      depth: 0,
    })
    await withoutAdministrationGuard(async (client) => {
      for (const holder of holders.docs) {
        await client.query('DELETE FROM users_roles WHERE _parent_id = $1', [holder.id])
      }
    })
    const only = await createStaff([{ role: 'system-administrator' }])
    await expect(
      payload.update({
        collection: 'users',
        id: only.id,
        data: { roles: [] },
        overrideAccess: true,
      }),
    ).rejects.toThrow(/At least one active system administrator/)
    await expect(
      payload.update({
        collection: 'users',
        id: only.id,
        data: { status: 'suspended' },
        overrideAccess: true,
      }),
    ).rejects.toThrow(/At least one active system administrator/)
    await createStaff([{ role: 'system-administrator' }])
    await payload.update({
      collection: 'users',
      id: only.id,
      data: { status: 'suspended' },
      overrideAccess: true,
    })
  })

  it('two administrators suspended at the same moment: the database keeps one (review C2)', async () => {
    const [x, y] = await twoOnlyAdministrators()
    const results = await Promise.allSettled(
      [x, y].map((u) =>
        payload.update({
          collection: 'users',
          id: u.id,
          data: { status: 'suspended' },
          overrideAccess: true,
        }),
      ),
    )
    expect(results.filter((r) => r.status === 'rejected')).toHaveLength(1)
    expect(await activeAdministrators()).toBe(1)
  })

  it('one bulk update suspending every administrator is refused as a whole (review C2)', async () => {
    const adminRole = await roleId('system-administrator')
    await twoOnlyAdministrators()
    const bulk = payload.update({
      collection: 'users',
      where: { 'roles.role': { equals: adminRole } },
      data: { status: 'suspended' },
      overrideAccess: true,
    })
    await bulk.then(
      (result) => expect(result.errors.length).toBeGreaterThan(0),
      (error) => expect(String(error)).toMatch(/administrator/),
    )
    expect(await activeAdministrators()).toBeGreaterThanOrEqual(1)
  })
})

describe('the administrator rule holds below Payload too (re-review findings 2 and 3)', () => {
  it('the only administrator can still edit their own name', async () => {
    const [x, y] = await twoOnlyAdministrators()
    await payload.update({
      collection: 'users',
      id: y.id,
      data: { status: 'suspended' },
      overrideAccess: true,
    })
    const updated = await payload.update({
      collection: 'users',
      id: x.id,
      data: { name: 'Renamed Administrator' },
      overrideAccess: false,
      user: await asUser(x),
    })
    expect(updated.name).toBe('Renamed Administrator')
    expect(await activeAdministrators()).toBe(1)
  })

  it('plain SQL can neither delete nor rename the system administrator role', async () => {
    await expect(
      payload.db.pool.query("DELETE FROM roles WHERE key = 'system-administrator'"),
    ).rejects.toThrow(/cannot be deleted or renamed/)
    await expect(
      payload.db.pool.query("UPDATE roles SET key = 'renamed' WHERE key = 'system-administrator'"),
    ).rejects.toThrow(/cannot be deleted or renamed/)
    expect(await activeAdministrators()).toBeGreaterThanOrEqual(1)
  })

  it('the check refuses to run outside the request transaction', async () => {
    const { checkAdministrationNow } = await import('../../src/modules/access/protection')
    await expect(
      checkAdministrationNow({ payload, transactionID: undefined } as never),
    ).rejects.toThrow(/request transaction/)
  })
})

/** Runs raw SQL with the database's last-administrator rule off, for building test states only. */
async function withoutAdministrationGuard(
  work: (client: { query: (sql: string, params?: unknown[]) => Promise<unknown> }) => Promise<void>,
) {
  const client = await payload.db.pool.connect()
  try {
    await client.query('BEGIN')
    await client.query("SET LOCAL iadp.allow_no_administrator = 'on'")
    await work(client)
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

/** Leaves exactly two active administrators, both new. */
async function twoOnlyAdministrators() {
  const adminRole = await roleId('system-administrator')
  await withoutAdministrationGuard(async (client) => {
    await client.query('DELETE FROM users_roles WHERE role_id = $1', [adminRole])
  })
  const x = await createStaff([{ role: 'system-administrator' }])
  const y = await createStaff([{ role: 'system-administrator' }])
  return [x, y] as const
}

async function activeAdministrators() {
  const adminRole = await roleId('system-administrator')
  const result = await payload.db.pool.query(
    `SELECT count(*)::int AS n FROM users u JOIN users_roles ur ON ur._parent_id = u.id
     WHERE ur.role_id = $1 AND ur.site_id IS NULL AND u.status = 'active'`,
    [adminRole],
  )
  return (result.rows[0] as { n: number }).n
}

describe('the audit log is append-only (AC-037, D-021)', () => {
  it('nobody edits or deletes an entry through Payload, an administrator included, and the attempt is logged', async () => {
    const admin = await asUser(await createStaff([{ role: 'system-administrator' }]))
    const entry = (
      await payload.find({ collection: 'audit-events', limit: 1, overrideAccess: true })
    ).docs[0]!
    await expect(
      payload.update({
        collection: 'audit-events',
        id: entry.id,
        data: { action: 'tampered' },
        overrideAccess: false,
        user: admin,
      }),
    ).rejects.toThrow()
    await expect(
      payload.delete({
        collection: 'audit-events',
        id: entry.id,
        overrideAccess: false,
        user: admin,
      }),
    ).rejects.toThrow()
    const refusals = await payload.find({
      collection: 'audit-events',
      where: {
        and: [{ subjectId: { equals: String(entry.id) } }, { action: { like: 'refused' } }],
      },
      overrideAccess: true,
    })
    expect(refusals.docs.map((d) => d.action).sort()).toEqual([
      'audit.delete-refused',
      'audit.update-refused',
    ])

    // Repeated attempts within the minute add no further entries (review W4).
    for (let i = 0; i < 3; i++) {
      await payload
        .update({
          collection: 'audit-events',
          id: entry.id,
          data: { action: 'x' },
          overrideAccess: false,
          user: admin,
        })
        .catch(() => undefined)
    }
    const after = await payload.count({
      collection: 'audit-events',
      where: {
        and: [{ actor: { equals: admin.id } }, { action: { equals: 'audit.update-refused' } }],
      },
      overrideAccess: true,
    })
    expect(after.totalDocs).toBe(1)
  })

  it('the database itself refuses UPDATE and DELETE on audit events', async () => {
    await expect(
      payload.db.pool.query("UPDATE audit_events SET action = 'tampered'"),
    ).rejects.toThrow(/append-only/)
    await expect(payload.db.pool.query('DELETE FROM audit_events')).rejects.toThrow(/append-only/)
  })

  it('a role change is audited with before and after permissions', async () => {
    const created = await payload.create({
      collection: 'roles',
      data: {
        key: `r-${randomUUID().slice(0, 8)}`,
        name: 'Temporary',
        permissions: ['cms.content.edit'],
      },
      overrideAccess: true,
    })
    await payload.update({
      collection: 'roles',
      id: created.id,
      data: { permissions: ['cms.content.edit', 'cms.content.review'] },
      overrideAccess: true,
    })
    const events = await auditFor('roles', created.id)
    expect(events.docs.map((e) => e.action)).toEqual(['role.create', 'role.update'])
    expect(events.docs[1]!.before).toEqual({ permissions: ['cms.content.edit'] })
  })
})
