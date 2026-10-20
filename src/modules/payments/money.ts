// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T09:30Z | Version: 1
// Money (D-029, D-098, R-107, AC-058): an amount is a safe integer of the currency's minor units,
// with its ISO 4217 code. Floating point never holds an amount: text is parsed digit by digit, and
// display is formatted from the integer. LKR is the default currency (platform-guardrails.md).
// Pure.

export interface Money {
  /** Whole minor units: 1,500.50 LKR is 150050. */
  amountMinor: number
  currency: Currency
}

/** The currencies the platform knows, with their minor digits. More arrive with U-027 and F-082. */
export const CURRENCIES = { LKR: 2 } as const

export type Currency = keyof typeof CURRENCIES

export const DEFAULT_CURRENCY: Currency = 'LKR'

export function isCurrency(code: unknown): code is Currency {
  return typeof code === 'string' && Object.hasOwn(CURRENCIES, code)
}

/** Whether a value is a usable amount: a positive safe integer of minor units. */
export function isAmountMinor(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

/**
 * Parses what a person typed, such as "1,500.50" or "1500", into minor units, or null when it is
 * not an amount: a sign, letters, more decimals than the currency has, or nothing above zero.
 * Commas between thousands are allowed; a decimal comma is not.
 */
export function parseAmount(text: unknown, currency: Currency = DEFAULT_CURRENCY): number | null {
  if (typeof text !== 'string') return null
  const digits = CURRENCIES[currency]
  const cleaned = text.trim().replace(/\s/g, '')
  const match = /^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?$/.exec(cleaned)
  if (!match) return null
  const whole = match[1]!.replace(/,/g, '')
  const fraction = match[2] ?? ''
  if (fraction.length > digits) return null
  const minorText = (whole + fraction.padEnd(digits, '0')).replace(/^0+(?=\d)/, '')
  if (minorText.length > 15) return null
  const minor = Number(minorText)
  return isAmountMinor(minor) ? minor : null
}

/** "1,500.50 LKR" for 150050 LKR. */
export function formatMoney({ amountMinor, currency }: Money): string {
  const digits = CURRENCIES[currency]
  const negative = amountMinor < 0
  const text = String(Math.abs(amountMinor)).padStart(digits + 1, '0')
  const whole = text.slice(0, text.length - digits).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  const fraction = digits ? `.${text.slice(text.length - digits)}` : ''
  return `${negative ? '-' : ''}${whole}${fraction} ${currency}`
}

/** Whether two amounts are the same money: equal minor units and the same currency. */
export function sameMoney(a: Money, b: Money): boolean {
  return a.amountMinor === b.amountMinor && a.currency === b.currency
}
