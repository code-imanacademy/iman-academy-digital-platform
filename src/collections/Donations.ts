// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T12:20Z | Version: 2 (2026-10-20: entity and site checked against the fund on create, second review)
// Donations (F-040, R-118, R-122, R-127 to R-130; AC-063, AC-067 to AC-069): one record per gift,
// made by the donate route (src/modules/fundraising/donate.ts) before the donor pays, and confirmed
// only by the payment service (D-098). It belongs to exactly one fund, and so to that fund's site
// and legal entity, fixed when it is made: a fund change is refused outright while U-054 is open,
// so R-122's audited move never arises. The donor's name and email are a compartment of their own
// (fundraising.donations.read); no content, Trust content, enquiry or shop role holds it. Never
// deleted, never written through the API.
import { APIError, type CollectionBeforeChangeHook, type CollectionConfig } from 'payload'

import { never, userOf } from '../modules/access/payload-access'
import { sitesFor } from '../modules/access/policy'
import { DONATIONS } from '../modules/fundraising/funds'
import { CURRENCIES } from '../modules/payments/money'

/** Set by the fundraising module on its own writes. */
export const DONATIONS_CONTEXT = 'iadpFundraising'

const onlyFundraising: CollectionBeforeChangeHook = async ({
  context,
  data,
  operation,
  originalDoc,
  req,
}) => {
  if (context[DONATIONS_CONTEXT] !== true)
    throw new APIError('Donations are written by the fundraising module only.', 403, null, true)
  if (operation === 'create') {
    // A donation takes its fund's entity and site, whoever makes it (second review, finding 5).
    const fund = await req.payload.findByID({
      collection: 'funds',
      id: data.fund,
      depth: 0,
      overrideAccess: true,
      req,
    })
    const id = (v: unknown) => String(typeof v === 'object' && v ? (v as { id: unknown }).id : v)
    if (id(fund.entity) !== id(data.entity) || id(fund.site) !== id(data.site))
      throw new APIError("A donation belongs to its fund's entity and site.", 400, null, true)
  }
  if (operation === 'update') {
    for (const fixed of ['fund', 'entity', 'site', 'amountMinor', 'currency'] as const) {
      const before = originalDoc?.[fixed]
      const after = data[fixed]
      const id = (v: unknown) => (typeof v === 'object' && v ? (v as { id: unknown }).id : v)
      if (after !== undefined && String(id(after)) !== String(id(before)))
        throw new APIError(`A donation's ${fixed} never changes (R-122, U-054).`, 400, null, true)
    }
  }
  if (data.amountMinor != null && !Number.isSafeInteger(data.amountMinor))
    throw new APIError('An amount is a whole number of minor units.', 400, null, true)
  return data
}

export const DONATION_STATUSES = [
  { label: 'Awaiting payment', value: 'awaiting-payment' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Refunded', value: 'refunded' },
] as const

export const Donations: CollectionConfig = {
  slug: DONATIONS,
  admin: {
    useAsTitle: 'reference',
    defaultColumns: ['createdAt', 'fund', 'amountMinor', 'currency', 'status', 'entity'],
    group: 'Money',
    description: 'Every gift, in minor units (150050 is 1,500.50 LKR). Only confirmed ones count.',
  },
  access: {
    // Donor data: holders of the donations permission for the gift's site.
    read: ({ req }) => {
      const sites = sitesFor(userOf(req), 'fundraising.donations.read')
      if (sites === 'all') return true
      return sites.length ? { site: { in: sites } } : false
    },
    create: never,
    update: never,
    delete: never,
  },
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'reference',
      type: 'text',
      required: true,
      unique: true,
      admin: { readOnly: true, description: 'No personal data; shown to the donor.' },
    },
    {
      name: 'fund',
      type: 'relationship',
      relationTo: 'funds',
      required: true,
      index: true,
      admin: { readOnly: true },
    },
    {
      name: 'entity',
      label: 'Received by',
      type: 'relationship',
      relationTo: 'legal-entities',
      required: true,
      index: true,
      admin: { readOnly: true },
    },
    {
      name: 'site',
      type: 'relationship',
      relationTo: 'sites',
      required: true,
      admin: { readOnly: true },
    },
    { name: 'amountMinor', type: 'number', required: true, min: 1, admin: { readOnly: true } },
    {
      name: 'currency',
      type: 'select',
      required: true,
      options: Object.keys(CURRENCIES).map((c) => ({ label: c, value: c })),
      admin: { readOnly: true },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      index: true,
      options: [...DONATION_STATUSES],
      admin: { readOnly: true },
    },
    { name: 'donorName', type: 'text', required: true, maxLength: 120, admin: { readOnly: true } },
    { name: 'donorEmail', type: 'email', required: true, admin: { readOnly: true } },
    {
      name: 'recognition',
      label: 'May be named publicly',
      type: 'checkbox',
      defaultValue: false,
      admin: { readOnly: true, description: 'Only the donor opts in, on the form (R-129).' },
    },
    {
      name: 'recognitionName',
      label: 'Named as',
      type: 'text',
      maxLength: 80,
      admin: { readOnly: true, condition: (d) => d?.recognition === true },
    },
    { name: 'confirmedAt', type: 'date', admin: { readOnly: true } },
    {
      name: 'sourceHash',
      type: 'text',
      index: true,
      admin: {
        hidden: true,
        description: 'A keyed hash of the network address, for the rate limit.',
      },
    },
  ],
  hooks: { beforeChange: [onlyFundraising] },
}
