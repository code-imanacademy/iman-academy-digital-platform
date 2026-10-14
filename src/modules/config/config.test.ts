// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T17:00Z | Version: 1
// Unit tests of the configuration keys and the rule for which value is in force (F-023: AC-030,
// R-083, D-020, D-036).
import { describe, expect, it } from 'vitest'

import { CONFIG_KEY_NAMES, CONFIG_KEYS, parseConfigInput } from './keys'
import { resolveConfig } from './resolve'

describe('parseConfigInput', () => {
  it('refuses text in a whole-number key with a message for the field (AC-030)', () => {
    for (const text of ['abc', '12 hours', '1.5', '4e1']) {
      expect(parseConfigInput('notifications.review-reminder-hours', text)).toEqual({
        ok: false,
        message: 'Enter a whole number, for example 48.',
      })
    }
    expect(parseConfigInput('notifications.review-reminder-hours', ' 48 ')).toEqual({
      ok: true,
      value: 48,
    })
    expect(parseConfigInput('notifications.review-reminder-hours', '0')).toMatchObject({
      ok: false,
    })
  })

  it('accepts only https addresses for the operations link', () => {
    expect(parseConfigInput('site.operations-link.url', 'https://apps.example.org/')).toEqual({
      ok: true,
      value: 'https://apps.example.org/',
    })
    expect(parseConfigInput('site.operations-link.url', 'http://apps.example.org/')).toMatchObject({
      ok: false,
    })
    expect(parseConfigInput('site.operations-link.url', 'javascript:alert(1)')).toMatchObject({
      ok: false,
    })
  })

  it('clears a value with empty text', () => {
    expect(parseConfigInput('site.operations-link.label', '   ')).toEqual({ ok: true, value: null })
  })

  it('declares an impact explanation and a valid default for every key (R-083)', () => {
    for (const key of CONFIG_KEY_NAMES) {
      const definition = CONFIG_KEYS[key]
      expect(definition.impact.length).toBeGreaterThan(20)
      expect(definition.schema.safeParse(definition.defaultValue).success).toBe(true)
    }
  })
})

describe('resolveConfig', () => {
  const now = new Date('2026-09-26T12:00:00Z')
  const row = (over: Record<string, unknown>) => ({
    key: 'site.operations-link.label',
    site: null,
    value: 'Global',
    version: 1,
    effectiveFrom: '2026-09-01T00:00:00Z',
    ...over,
  })

  it('falls back to the default when nothing is stored', () => {
    expect(resolveConfig('site.operations-link.label', [], {}, now)).toEqual({
      value: null,
      source: 'default',
    })
  })

  it('prefers a value for the asked site over the value for every site', () => {
    const rows = [row({}), row({ site: 2, value: 'Trust', version: 1 })]
    expect(resolveConfig('site.operations-link.label', rows, { site: 2 }, now)).toEqual({
      value: 'Trust',
      source: 'site',
    })
    expect(resolveConfig('site.operations-link.label', rows, { site: 1 }, now)).toEqual({
      value: 'Global',
      source: 'global',
    })
  })

  it('ignores a site value for a key that applies to every site', () => {
    const rows = [row({ key: 'notifications.review-reminder-hours', site: 2, value: 5 })]
    expect(
      resolveConfig('notifications.review-reminder-hours', rows, { site: 2 }, now).source,
    ).toBe('default')
  })

  it('takes the latest value already in effect, and waits for a future one', () => {
    const rows = [
      row({ value: 'Old', version: 1 }),
      row({ value: 'Current', version: 2, effectiveFrom: '2026-09-20T00:00:00Z' }),
      row({ value: 'Future', version: 3, effectiveFrom: '2026-10-01T00:00:00Z' }),
    ]
    expect(resolveConfig('site.operations-link.label', rows, {}, now).value).toBe('Current')
  })

  it('skips a stored value that no longer fits its type, keeping the default', () => {
    const rows = [row({ key: 'notifications.review-reminder-hours', value: 'forty' })]
    expect(resolveConfig('notifications.review-reminder-hours', rows, {}, now)).toEqual({
      value: null,
      source: 'default',
    })
  })
})
