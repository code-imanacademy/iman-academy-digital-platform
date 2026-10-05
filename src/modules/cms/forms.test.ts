// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-05T11:00Z | Version: 1
// Unit tests of the public form rules (F-028, R-088, D-092): one schema from a form's fields, the
// bot traps and the source of a submission. Values are synthetic.
import { describe, expect, it } from 'vitest'

import {
  MAX_FILL_MS,
  MIN_FILL_MS,
  checkTraps,
  renderToken,
  sourceAddress,
  sourceHash,
} from './form-guard'
import { maxLengthOf, validateValues, type FormFieldDefinition } from './forms'

const FIELDS: FormFieldDefinition[] = [
  { name: 'name', label: 'Your name', type: 'text', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phone', label: 'Telephone', type: 'tel' },
  { name: 'message', label: 'Message', type: 'textarea', required: true, maxLength: 20 },
]

const good = { name: 'Test Parent', email: 'parent@example.test', phone: '', message: 'Hello' }

describe('validateValues', () => {
  it('accepts a complete submission and trims it', () => {
    const r = validateValues(FIELDS, { ...good, name: '  Test Parent  ' })
    expect(r).toEqual({ ok: true, values: { ...good, name: 'Test Parent' } })
  })

  it('names each missing required field, in words, whether empty or left out', () => {
    const r = validateValues(FIELDS, { name: '', phone: '' })
    expect(r.ok).toBe(false)
    if (!r.ok) {
      expect(Object.keys(r.errors).sort()).toEqual(['email', 'message', 'name'])
      expect(r.errors.name).toBe('Enter your name.')
      expect(r.errors.message).toBe('Enter message.')
    }
  })

  it('refuses a malformed email and telephone number', () => {
    const r = validateValues(FIELDS, { ...good, email: 'not-an-address', phone: '12ab' })
    expect(r.ok).toBe(false)
    if (!r.ok) {
      expect(r.errors.email).toMatch(/email address/)
      expect(r.errors.phone).toMatch(/telephone/)
    }
  })

  it('lets an optional field stay empty, and stores it as empty', () => {
    const r = validateValues(FIELDS, { name: 'A', email: 'a@example.test', message: 'Hi' })
    expect(r).toEqual({
      ok: true,
      values: { name: 'A', email: 'a@example.test', phone: '', message: 'Hi' },
    })
  })

  it('applies the field’s own length limit', () => {
    const r = validateValues(FIELDS, { ...good, message: 'x'.repeat(21) })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.errors.message).toMatch(/at most 20/)
  })

  it('refuses a field the form does not have, so nothing extra is stored', () => {
    const r = validateValues(FIELDS, { ...good, extra: 'smuggled' })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.errors.form).toBeDefined()
  })

  it('refuses a value that is not text', () => {
    const r = validateValues(FIELDS, { ...good, name: { $gt: '' } })
    expect(r.ok).toBe(false)
  })

  it('caps every type at a limit even without one set', () => {
    expect(maxLengthOf({ name: 'x', label: 'X', type: 'textarea', maxLength: 999_999 })).toBe(5000)
    expect(maxLengthOf({ name: 'x', label: 'X', type: 'text' })).toBe(200)
  })
})

describe('checkTraps', () => {
  const secret = 'unit-test-secret'
  const shown = 1_000_000

  it('passes a person who took a while', () => {
    const token = renderToken(secret, 7, shown)
    expect(checkTraps(secret, { formId: 7, token, honeypot: '' }, shown + 10_000)).toEqual({
      ok: true,
    })
  })

  it('catches the hidden field filled in', () => {
    const token = renderToken(secret, 7, shown)
    expect(checkTraps(secret, { formId: 7, token, honeypot: 'x' }, shown + 10_000)).toEqual({
      ok: false,
      reason: 'honeypot',
    })
  })

  it('catches a submission sooner than a person could fill it, and a stale one', () => {
    const token = renderToken(secret, 7, shown)
    expect(checkTraps(secret, { formId: 7, token, honeypot: '' }, shown + MIN_FILL_MS - 1)).toEqual(
      { ok: false, reason: 'too-fast' },
    )
    expect(checkTraps(secret, { formId: 7, token, honeypot: '' }, shown + MAX_FILL_MS + 1)).toEqual(
      { ok: false, reason: 'expired' },
    )
  })

  it('refuses a forged, altered, missing or other-form token', () => {
    const token = renderToken(secret, 7, shown)
    const later = shown + 10_000
    const bad = (t: unknown, formId = 7) =>
      checkTraps(secret, { formId, token: t, honeypot: '' }, later)
    expect(bad(renderToken('another-secret', 7, shown))).toEqual({ ok: false, reason: 'token' })
    expect(bad(token.replace(`.${shown}.`, `.${shown - 60_000}.`))).toEqual({
      ok: false,
      reason: 'token',
    })
    expect(bad(undefined)).toEqual({ ok: false, reason: 'token' })
    expect(bad(token, 8)).toEqual({ ok: false, reason: 'token' })
  })
})

describe('the source of a submission', () => {
  const sent = new Headers({
    'x-real-ip': '203.0.113.9',
    'x-forwarded-for': '1.1.1.1, 203.0.113.7',
  })

  it('trusts no header unless the environment names one, so a forged one changes nothing', () => {
    expect(sourceAddress(sent, 'none')).toBe('unknown')
    expect(sourceAddress(new Headers({ 'x-real-ip': '198.51.100.4' }), 'none')).toBe('unknown')
  })

  it('reads only the named header: X-Real-IP, or the last X-Forwarded-For entry', () => {
    expect(sourceAddress(sent, 'x-real-ip')).toBe('203.0.113.9')
    expect(sourceAddress(sent, 'x-forwarded-for')).toBe('203.0.113.7')
  })

  it('puts a request without the named header into the one shared source', () => {
    expect(sourceAddress(new Headers({}), 'x-real-ip')).toBe('unknown')
    expect(sourceAddress(new Headers({ 'x-real-ip': '1.1.1.1' }), 'x-forwarded-for')).toBe(
      'unknown',
    )
  })

  it('hashes an address the same way each time, without keeping it', () => {
    const a = sourceHash('s', '203.0.113.9')
    expect(a).toBe(sourceHash('s', '203.0.113.9'))
    expect(a).not.toContain('203.0.113.9')
    expect(a).not.toBe(sourceHash('s', '203.0.113.10'))
    expect(a).not.toBe(sourceHash('other', '203.0.113.9'))
  })
})
