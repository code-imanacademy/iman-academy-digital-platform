// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T09:35Z | Version: 1
// Money as minor units (D-029, D-098, R-107, AC-058). Test data only; not business values.
import { describe, expect, it } from 'vitest'

import { formatMoney, isAmountMinor, parseAmount, sameMoney } from './money'

describe('parseAmount (AC-058)', () => {
  it('stores 1,500.50 LKR as the integer 150050', () => {
    expect(parseAmount('1,500.50', 'LKR')).toBe(150050)
    expect(formatMoney({ amountMinor: 150050, currency: 'LKR' })).toBe('1,500.50 LKR')
  })

  it('reads whole amounts, one decimal and thousands commas, without floating point', () => {
    expect(parseAmount('1500')).toBe(150000)
    expect(parseAmount('1500.5')).toBe(150050)
    expect(parseAmount(' 25,000 ')).toBe(2500000)
    expect(parseAmount('0.10')).toBe(10)
    // 0.1 + 0.2 in floating point is not 0.3; here it never meets floating point.
    expect(parseAmount('0.30')).toBe(30)
    expect(parseAmount('1,234,567.89')).toBe(123456789)
  })

  it('refuses anything that is not a positive amount', () => {
    for (const bad of [
      '',
      '0',
      '0.00',
      '-5',
      '+5',
      '1.505',
      '1,50',
      '1.500,00',
      '12a',
      '1e3',
      'NaN',
      '٥',
    ])
      expect(parseAmount(bad)).toBeNull()
    expect(parseAmount(1500 as never)).toBeNull()
    expect(parseAmount('9'.repeat(20))).toBeNull()
  })
})

describe('formatMoney and sameMoney', () => {
  it('formats small and large amounts', () => {
    expect(formatMoney({ amountMinor: 5, currency: 'LKR' })).toBe('0.05 LKR')
    expect(formatMoney({ amountMinor: 100000000, currency: 'LKR' })).toBe('1,000,000.00 LKR')
  })

  it('compares the integer and the currency', () => {
    expect(
      sameMoney({ amountMinor: 1, currency: 'LKR' }, { amountMinor: 1, currency: 'LKR' }),
    ).toBe(true)
    expect(
      sameMoney({ amountMinor: 1, currency: 'LKR' }, { amountMinor: 2, currency: 'LKR' }),
    ).toBe(false)
  })

  it('accepts only positive safe integers as amounts', () => {
    expect(isAmountMinor(150050)).toBe(true)
    for (const bad of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, '1', NaN])
      expect(isAmountMinor(bad)).toBe(false)
  })
})
