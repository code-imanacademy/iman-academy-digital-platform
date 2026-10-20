// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T12:25Z | Version: 1
// Receipts (F-041, R-136 to R-139; AC-072, AC-074): one per confirmed donation, issued only by the
// payment's confirmation step (src/modules/fundraising/receipts.ts), numbered in the sequence of
// the donation's own legal entity. Insert-only in the database like the audit log (D-021): a
// receipt is never changed or withdrawn; a refund is recorded against the payment instead. The
// donation is unique here, so one donation never has two receipts (R-137).
import type { CollectionConfig } from 'payload'

import { never, userOf } from '../modules/access/payload-access'
import { sitesFor } from '../modules/access/policy'
import { RECEIPTS } from '../modules/fundraising/funds'
import { DONATIONS_CONTEXT } from './Donations'

export const Receipts: CollectionConfig = {
  slug: RECEIPTS,
  admin: {
    useAsTitle: 'number',
    defaultColumns: ['issuedAt', 'number', 'entity', 'amountMinor', 'currency'],
    group: 'Money',
    description:
      'Issued receipts, one per confirmed donation, numbered per legal entity. Never edited.',
  },
  access: {
    read: ({ req }) => {
      const sites = sitesFor(userOf(req), 'fundraising.donations.read')
      if (sites === 'all') return true
      return sites.length ? { site: { in: sites } } : false
    },
    create: never,
    update: never,
    delete: never,
  },
  timestamps: false,
  defaultSort: '-issuedAt',
  fields: [
    { name: 'number', type: 'text', required: true, unique: true, admin: { readOnly: true } },
    {
      name: 'donation',
      type: 'relationship',
      relationTo: 'donations',
      required: true,
      unique: true,
      admin: { readOnly: true },
    },
    {
      name: 'entity',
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
    { name: 'amountMinor', type: 'number', required: true, admin: { readOnly: true } },
    { name: 'currency', type: 'text', required: true, admin: { readOnly: true } },
    { name: 'issuedAt', type: 'date', required: true, admin: { readOnly: true } },
  ],
  hooks: {
    beforeChange: [
      ({ context, data }) => {
        if (context[DONATIONS_CONTEXT] !== true)
          throw new Error('Receipts are issued by fundraising only.')
        return data
      },
    ],
  },
}
