// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T17:00Z | Version: 3 (2026-10-20: site search on or off, F-029, A-063)
// The configuration keys of the platform (F-023, D-020, R-083). A key is declared here, in code,
// with its type, its default, the explanation of its impact that an administrator reads before
// saving, and whether a change needs a second administrator's approval. Its value is data, changed
// through the configuration service without a deployment (R-004). The admin panel shows each
// impact from here, on the key field of a change (src/collections/ConfigChanges.ts).
import { z } from 'zod'

export type ConfigInput = 'text' | 'url' | 'whole-number'

export interface ConfigKeyDefinition<T> {
  label: string
  /** Shown before saving (R-083): what the value changes, and for whom. */
  impact: string
  /** A change waits for a second authorised administrator (AC-031). */
  highImpact: boolean
  /** Whether a value may be set for one site, or only for every site (D-020, D-036). */
  scope: 'global' | 'global-or-site'
  input: ConfigInput
  schema: z.ZodType<T>
  /** In force while no value has been set. */
  defaultValue: T
}

const define = <T>(definition: ConfigKeyDefinition<T>) => definition

export const CONFIG_KEYS = {
  'site.operations-link.url': define({
    label: 'Operations application link: address',
    impact:
      'The address of the separate school operations application, shown as one link on the public site (R-093). A wrong address sends parents and staff to the wrong place, so a second administrator approves each change. Leave empty to hide the link.',
    highImpact: true,
    scope: 'global-or-site',
    input: 'url',
    schema: z.url({ protocol: /^https$/, error: 'Enter a full https:// address.' }).nullable(),
    defaultValue: null,
  }),
  'site.operations-link.label': define({
    label: 'Operations application link: text',
    impact: 'The words of the operations application link, on every public page that shows it.',
    highImpact: false,
    scope: 'global-or-site',
    input: 'text',
    schema: z
      .string()
      .min(2, 'Use at least 2 characters.')
      .max(40, 'Use at most 40 characters.')
      .nullable(),
    defaultValue: null,
  }),
  'notifications.review-reminder-hours': define({
    label: 'Reminder delay for waiting reviews, in hours',
    impact:
      'How long a draft waits in review before its reviewers are reminded (F-026). Empty means no reminders are sent. Applies to every site.',
    highImpact: false,
    scope: 'global',
    input: 'whole-number',
    schema: z
      .number()
      .int('Enter a whole number, for example 48.')
      .min(1, 'Use at least 1 hour.')
      .max(336, 'Use at most 336 hours (two weeks).')
      .nullable(),
    defaultValue: null,
  }),
  'redirects.allowed-hosts': define({
    label: 'Redirects: allowed hosts',
    impact:
      'Other web sites a redirect may send visitors to, as host names separated by spaces, for example "example.org www.example.org" (F-031). The platform\'s own site addresses are always allowed. Adding a host lets publishers send any old address there, so a second administrator approves each change. Empty means only this platform\'s sites.',
    highImpact: true,
    scope: 'global',
    input: 'text',
    schema: z
      .string()
      .max(500, 'Use at most 500 characters.')
      .regex(
        /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+)(?:[\s,]+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+)*$/,
        'Enter host names only, in lower case, separated by spaces, such as example.org.',
      )
      .nullable(),
    defaultValue: null,
  }),
  'forms.rate-limit-per-hour': define({
    label: 'Forms: submissions an hour from one visitor',
    impact:
      "How many form submissions the site accepts from one visitor's address in an hour, across all its forms (F-028, AC-039). More are refused and not stored. Too low turns away a family that sends twice; too high lets a flood of spam through.",
    highImpact: false,
    scope: 'global-or-site',
    input: 'whole-number',
    schema: z
      .number({ error: 'Enter a whole number, for example 5.' })
      .int('Enter a whole number, for example 5.')
      .min(1, 'Use at least 1.')
      .max(100, 'Use at most 100.'),
    defaultValue: 5,
  }),
  'fundraising.max-donation-minor': define({
    label: 'Fundraising: largest online donation, in minor units',
    impact:
      'The largest single gift the donate form accepts, in minor units of the fund currency: 1000000000 is 10,000,000.00 LKR (F-040, A-069). A larger gift is refused with a request to contact the Academy. Too low turns away a generous donor; too high raises the cost of a mistake or a stolen card. A second administrator approves each change.',
    highImpact: true,
    scope: 'global-or-site',
    input: 'whole-number',
    schema: z
      .number({ error: 'Enter a whole number of minor units, for example 1000000000.' })
      .int('Enter a whole number of minor units, for example 1000000000.')
      .min(100, 'Use at least 100 (1.00 LKR).')
      .max(100_000_000_000, 'Use at most 100000000000 (1,000,000,000.00 LKR).'),
    defaultValue: 1_000_000_000,
  }),
  'payments.pending-alert-hours': define({
    label: 'Payments: hours before a pending payment needs a person',
    impact:
      'A payment still pending after this many hours appears on the payment exceptions view (F-086, R-304), so a gift or order stuck at the provider is noticed. Too short fills the view with payments that would have completed; too long leaves a donor waiting unseen. Applies to every site.',
    highImpact: false,
    scope: 'global',
    input: 'whole-number',
    schema: z
      .number({ error: 'Enter a whole number of hours, for example 24.' })
      .int('Enter a whole number of hours, for example 24.')
      .min(1, 'Use at least 1 hour.')
      .max(720, 'Use at most 720 hours (30 days).'),
    defaultValue: 24,
  }),
  'shop.guest-checkout': define({
    label: 'Shop: guest checkout, on or off',
    impact:
      'Whether a visitor can buy without an account (A-071, AC-085). "off" asks buyers to sign in; no buyer accounts exist yet (U-059), so off closes the shop to everyone. "on" or empty allows guests.',
    highImpact: false,
    scope: 'global-or-site',
    input: 'text',
    schema: z.enum(['on', 'off'], { error: 'Enter on or off.' }).nullable(),
    defaultValue: 'on',
  }),
  'shop.fulfilment-pickup': define({
    label: 'Shop: pickup from the Academy, on or off',
    impact:
      'Whether buyers may collect their order (AC-092). With pickup and delivery both off nobody can check out.',
    highImpact: false,
    scope: 'global-or-site',
    input: 'text',
    schema: z.enum(['on', 'off'], { error: 'Enter on or off.' }).nullable(),
    defaultValue: 'on',
  }),
  'shop.fulfilment-delivery': define({
    label: 'Shop: delivery, on or off',
    impact:
      'Whether buyers may ask for delivery to an address (AC-092). No delivery charge is added: set this on only once the delivery terms and charge are decided (U-040, U-045).',
    highImpact: false,
    scope: 'global-or-site',
    input: 'text',
    schema: z.enum(['on', 'off'], { error: 'Enter on or off.' }).nullable(),
    defaultValue: 'off',
  }),
  'shop.checkout-rate-limit-per-hour': define({
    label: 'Shop: checkouts an hour from one visitor',
    impact:
      "How many orders the shop accepts from one visitor's address in an hour (A-071). More are refused before anything is reserved. Too low turns away a buyer who retries; too high lets someone tie up stock with unpaid orders. Separate from the forms' limit (shop review of 2026-10-20).",
    highImpact: false,
    scope: 'global-or-site',
    input: 'whole-number',
    schema: z
      .number({ error: 'Enter a whole number, for example 5.' })
      .int('Enter a whole number, for example 5.')
      .min(1, 'Use at least 1.')
      .max(100, 'Use at most 100.'),
    defaultValue: 5,
  }),
  'shop.reservation-minutes': define({
    label: 'Shop: minutes an unpaid order holds its stock',
    impact:
      'How long an order waiting for payment keeps the stock it reserved (A-070, U-055). Too short and a buyer who pays slowly may find the item gone; too long and stock sits unavailable in abandoned orders.',
    highImpact: false,
    scope: 'global-or-site',
    input: 'whole-number',
    schema: z
      .number({ error: 'Enter a whole number of minutes, for example 30.' })
      .int('Enter a whole number of minutes, for example 30.')
      .min(5, 'Use at least 5 minutes.')
      .max(1440, 'Use at most 1440 minutes (a day).'),
    defaultValue: 30,
  }),
  'shop.refund-policy-version': define({
    label: 'Shop: refund policy version in force',
    impact:
      'The version of the refund policy buyers accept at checkout; each order stores it (A-018, AC-086). Raise it whenever the policy text changes, so later orders record the new one and earlier ones keep theirs. A buyer part-way through checkout is asked to read it again.',
    highImpact: false,
    scope: 'global-or-site',
    input: 'whole-number',
    schema: z
      .number({ error: 'Enter a whole number, for example 1.' })
      .int('Enter a whole number, for example 1.')
      .min(1, 'Use at least 1.'),
    defaultValue: 1,
  }),
  'site.search.enabled': define({
    label: 'Site search: on or off',
    impact:
      'Whether visitors can search the site at /en/search, and whether the header shows the search link (F-029, A-063). "off" hides both at once; "on" or empty shows them. Search returns published public content only. Whether search is on at cutover is the owner\'s decision (U-022).',
    highImpact: false,
    scope: 'global-or-site',
    input: 'text',
    schema: z.enum(['on', 'off'], { error: 'Enter on or off.' }).nullable(),
    defaultValue: 'on',
  }),
} as const

export type ConfigKeyName = keyof typeof CONFIG_KEYS
export type ConfigValueOf<K extends ConfigKeyName> = z.infer<(typeof CONFIG_KEYS)[K]['schema']>

export const CONFIG_KEY_NAMES = Object.keys(CONFIG_KEYS) as ConfigKeyName[]

export function isConfigKey(key: unknown): key is ConfigKeyName {
  return typeof key === 'string' && Object.hasOwn(CONFIG_KEYS, key)
}

export type ParseResult = { ok: true; value: unknown } | { ok: false; message: string }

/**
 * Turns what an administrator typed into the key's typed value, or a message for the field
 * (AC-030). Empty text clears the value. Nothing is coerced silently: "12 hours" is not 12.
 */
export function parseConfigInput(key: ConfigKeyName, text: string | null | undefined): ParseResult {
  const definition: ConfigKeyDefinition<unknown> = CONFIG_KEYS[key]
  const trimmed = (text ?? '').trim()
  let candidate: unknown = trimmed === '' ? null : trimmed
  if (candidate !== null && definition.input === 'whole-number') {
    if (!/^[+-]?\d+$/.test(trimmed))
      return { ok: false, message: 'Enter a whole number, for example 48.' }
    candidate = Number(trimmed)
  }
  const result = definition.schema.safeParse(candidate)
  if (!result.success)
    return { ok: false, message: result.error.issues[0]?.message ?? 'Not a valid value.' }
  return { ok: true, value: result.data }
}
