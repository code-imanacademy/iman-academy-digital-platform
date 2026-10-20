// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T10:10Z | Version: 1
// The development gateway's own record of charges (A-067, src/modules/payments/providers/
// development.ts): what a real provider keeps on its side. One per payment reference, so a
// reference is charged at most once (AC-059). It holds no personal data and no card data. Hidden
// from the admin, written only by the gateway, never read through the API. It stays empty in
// production, where the development gateway is not registered.
import type { CollectionConfig } from 'payload'

import { never } from '../modules/access/payload-access'
import { DEV_CHARGES } from '../modules/payments/providers/development'

export const DevGatewayCharges: CollectionConfig = {
  slug: DEV_CHARGES,
  admin: { hidden: true },
  access: { read: never, create: never, update: never, delete: never },
  fields: [
    { name: 'reference', type: 'text', required: true, unique: true },
    {
      name: 'outcome',
      type: 'select',
      required: true,
      options: ['open', 'pending', 'confirmed', 'failed', 'cancelled'],
    },
    { name: 'amountMinor', type: 'number', required: true },
    { name: 'currency', type: 'text', required: true },
    { name: 'description', type: 'text' },
    { name: 'returnUrl', type: 'text', required: true },
  ],
}
