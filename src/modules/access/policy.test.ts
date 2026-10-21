// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T12:10Z | Version: 2 (2026-10-20: the money compartment, D-098)
// Unit tests for can() (F-022: R-042, R-082, AC-029; D-018; D-023; A-006).
import { describe, expect, it } from 'vitest'

import { can, isPrivileged, permissionsOf, sitesFor } from './policy'

const contributor = {
  id: 1,
  key: 'content-contributor',
  permissions: ['cms.content.create', 'cms.content.edit'],
}
const publisher = {
  id: 2,
  key: 'publisher',
  permissions: ['cms.content.review', 'cms.content.publish'],
}
const admin = {
  id: 3,
  key: 'system-administrator',
  permissions: ['identity.users.manage', 'audit.read'],
}
const main = { id: 10 }
const trust = { id: 11 }

const person = (...roles: Array<{ role: unknown; site?: unknown }>) => ({
  status: 'active',
  roles: roles as never,
})

describe('can', () => {
  it('denies by default: no user, no roles, a suspended user', () => {
    expect(can(null, 'cms.content.create')).toBe(false)
    expect(can(person(), 'cms.content.create')).toBe(false)
    expect(can({ ...person({ role: admin }), status: 'suspended' }, 'audit.read')).toBe(false)
  })

  it('grants what a held role contains, and nothing else', () => {
    const user = person({ role: contributor })
    expect(can(user, 'cms.content.create')).toBe(true)
    expect(can(user, 'cms.content.publish')).toBe(false)
  })

  it('refuses permissions that do not exist, such as admissions or money data (AC-029)', () => {
    const tampered = {
      id: 9,
      permissions: ['admissions.medical.read', 'admissions.income.read'],
    }
    const user = person({ role: tampered }, { role: admin })
    expect(can(user, 'admissions.medical.read')).toBe(false)
    expect(can(user, 'admissions.income.read')).toBe(false)
    expect(can(user, 'admissions.decisions.record')).toBe(false)
  })

  it('a content role never reads the audit log (AC-029)', () => {
    expect(can(person({ role: contributor }, { role: publisher }), 'audit.read')).toBe(false)
  })

  it('no shipped content, Trust content or enquiry role holds money or donor data (AC-029, D-098)', async () => {
    const { DEFAULT_ROLES } = await import('./permissions')
    const money = [
      'payments.read',
      'payments.manage',
      'fundraising.donations.read',
      'shop.orders.read',
      'shop.orders.manage',
    ]
    for (const key of [
      'content-contributor',
      'content-reviewer',
      'publisher',
      'trust-content-editor',
      'enquiry-handler',
    ]) {
      const role = DEFAULT_ROLES.find((r) => r.key === key)!
      expect(role.permissions.filter((p) => money.includes(p))).toEqual([])
    }
  })

  it('limits a site-bound assignment to its site (D-023)', () => {
    const user = person({ role: contributor, site: trust })
    expect(can(user, 'cms.content.edit', { site: trust.id })).toBe(true)
    expect(can(user, 'cms.content.edit', { site: main.id })).toBe(false)
    expect(sitesFor(user, 'cms.content.edit')).toEqual([trust.id])
  })

  it('an assignment without a site reaches every site', () => {
    const user = person({ role: contributor })
    expect(can(user, 'cms.content.edit', { site: main.id })).toBe(true)
    expect(sitesFor(user, 'cms.content.edit')).toBe('all')
  })

  it('an unpopulated role grants nothing (fail closed)', () => {
    expect(can(person({ role: 1 }), 'cms.content.create')).toBe(false)
  })

  it('unions the permissions of several roles (R-082)', () => {
    expect([...permissionsOf(person({ role: contributor }, { role: publisher }))].sort()).toEqual([
      'cms.content.create',
      'cms.content.edit',
      'cms.content.publish',
      'cms.content.review',
    ])
  })
})

describe('isPrivileged (A-006)', () => {
  it('contributors and reviewers are not privileged', () => {
    expect(isPrivileged(person({ role: contributor }))).toBe(false)
  })

  it('publishers and administrators are privileged', () => {
    expect(isPrivileged(person({ role: publisher }))).toBe(true)
    expect(isPrivileged(person({ role: admin }))).toBe(true)
  })

  it('describes the roles only: a suspended administrator is still privileged, and can() refuses', () => {
    const suspended = { ...person({ role: admin }), status: 'suspended' }
    expect(isPrivileged(suspended)).toBe(true)
    expect(can(suspended, 'audit.read')).toBe(false)
  })

  it('an unreadable role counts as privileged, so the second factor is never skipped', () => {
    expect(isPrivileged(person({ role: 7 }))).toBe(true)
    expect(isPrivileged(null)).toBe(true)
  })
})
