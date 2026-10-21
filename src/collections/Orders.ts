// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T11:30Z | Version: 1
// Orders, their history and stock adjustments (F-046 to F-049; A-070, A-071; AC-084 to AC-094).
// An order is made by checkout (src/modules/commerce/checkout.ts) with its lines priced on the
// server, and moves only through the commerce module: paid by the payment service's confirmation,
// then processing, ready and fulfilled by the shop manager, or cancelled or refunded. Every move is
// an order event, insert-only in the database (AC-091). The buyer's name, email, phone and address
// are a compartment of their own (shop.orders.read); no content, Trust, enquiry or fundraising role
// holds it. Stock adjustments are insert-only too: who, when, how many and why (AC-089).
import {
  APIError,
  type Access,
  type CollectionBeforeChangeHook,
  type CollectionConfig,
} from 'payload'

import { never, userOf } from '../modules/access/payload-access'
import { sitesFor } from '../modules/access/policy'
import { ORDER_EVENTS, ORDERS, STOCK_ADJUSTMENTS } from '../modules/commerce/catalogue'
import { CURRENCIES } from '../modules/payments/money'

/** Set by the commerce module on its own writes. */
export const COMMERCE_CONTEXT = 'iadpCommerce'

const onlyCommerce: CollectionBeforeChangeHook = ({ context, data }) => {
  if (context[COMMERCE_CONTEXT] !== true)
    throw new APIError('Orders and stock are written by the shop module only.', 403, null, true)
  for (const k of ['totalMinor', 'amountMinor', 'refundedMinor'] as const)
    if (data[k] != null && !Number.isSafeInteger(data[k]))
      throw new APIError('An amount is a whole number of minor units.', 400, null, true)
  return data
}

const bySite =
  (permission: string): Access =>
  ({ req }) => {
    const sites = sitesFor(userOf(req), permission)
    if (sites === 'all') return true
    return sites.length ? { site: { in: sites } } : false
  }

export const ORDER_STATUSES = [
  { label: 'Pending payment', value: 'pending-payment' },
  { label: 'Paid', value: 'paid' },
  { label: 'Processing', value: 'processing' },
  { label: 'Ready', value: 'ready' },
  { label: 'Fulfilled', value: 'fulfilled' },
  { label: 'Cancelled', value: 'cancelled' },
  { label: 'Refunded', value: 'refunded' },
  { label: 'Exception: needs a person', value: 'exception' },
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]['value']

const currencyOptions = Object.keys(CURRENCIES).map((c) => ({ label: c, value: c }))

export const Orders: CollectionConfig = {
  slug: ORDERS,
  admin: {
    useAsTitle: 'reference',
    defaultColumns: ['createdAt', 'reference', 'status', 'totalMinor', 'currency', 'fulfilment'],
    group: 'Shop',
    description:
      'Orders, in minor units (250000 is 2,500.00 LKR). Move them and record refunds on the Shop orders screen.',
  },
  access: { read: bySite('shop.orders.read'), create: never, update: never, delete: never },
  defaultSort: '-createdAt',
  fields: [
    { name: 'reference', type: 'text', required: true, unique: true, admin: { readOnly: true } },
    {
      name: 'site',
      type: 'relationship',
      relationTo: 'sites',
      required: true,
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
      name: 'status',
      type: 'select',
      required: true,
      index: true,
      options: [...ORDER_STATUSES],
      admin: { readOnly: true },
    },
    { name: 'buyerName', type: 'text', required: true, maxLength: 120, admin: { readOnly: true } },
    { name: 'buyerEmail', type: 'email', required: true, admin: { readOnly: true } },
    { name: 'buyerPhone', type: 'text', maxLength: 30, admin: { readOnly: true } },
    {
      name: 'fulfilment',
      type: 'select',
      required: true,
      options: [
        { label: 'Pickup', value: 'pickup' },
        { label: 'Delivery', value: 'delivery' },
      ],
      admin: { readOnly: true },
    },
    { name: 'deliveryAddress', type: 'textarea', maxLength: 400, admin: { readOnly: true } },
    {
      name: 'lines',
      type: 'array',
      required: true,
      minRows: 1,
      admin: { readOnly: true },
      fields: [
        { name: 'product', type: 'relationship', relationTo: 'products', required: true },
        { name: 'title', type: 'text', required: true },
        { name: 'sku', type: 'text', required: true, index: true },
        { name: 'variantLabel', type: 'text' },
        { name: 'quantity', type: 'number', required: true, min: 1 },
        { name: 'unitPriceMinor', type: 'number', required: true },
        { name: 'lineTotalMinor', type: 'number', required: true },
      ],
    },
    { name: 'totalMinor', type: 'number', required: true, min: 1, admin: { readOnly: true } },
    {
      name: 'currency',
      type: 'select',
      required: true,
      options: currencyOptions,
      admin: { readOnly: true },
    },
    {
      name: 'policyVersion',
      label: 'Refund policy version accepted',
      type: 'number',
      required: true,
      admin: { readOnly: true, description: 'Fixed at checkout (AC-086).' },
    },
    { name: 'reservationExpiresAt', type: 'date', admin: { readOnly: true } },
    { name: 'paidAt', type: 'date', admin: { readOnly: true } },
    { name: 'refundedMinor', type: 'number', defaultValue: 0, admin: { readOnly: true } },
    { name: 'sourceHash', type: 'text', index: true, admin: { hidden: true } },
  ],
  hooks: {
    beforeChange: [
      onlyCommerce,
      ({ data, operation, originalDoc }) => {
        if (operation !== 'update') return data
        // What was bought, by whom, for how much and under which policy never changes (AC-086; shop
        // review of 2026-10-20: the buyer's details too).
        for (const fixed of [
          'lines',
          'totalMinor',
          'currency',
          'policyVersion',
          'entity',
          'site',
          'buyerName',
          'buyerEmail',
          'buyerPhone',
          'fulfilment',
          'deliveryAddress',
        ] as const)
          if (
            data[fixed] !== undefined &&
            JSON.stringify(data[fixed]) !== JSON.stringify(originalDoc?.[fixed])
          ) {
            const same =
              fixed === 'lines'
                ? JSON.stringify(
                    (data.lines ?? []).map((l: Record<string, unknown>) => [
                      l.sku,
                      l.quantity,
                      l.unitPriceMinor,
                    ]),
                  ) ===
                  JSON.stringify(
                    (originalDoc?.lines ?? []).map((l: Record<string, unknown>) => [
                      l.sku,
                      l.quantity,
                      l.unitPriceMinor,
                    ]),
                  )
                : String(
                    typeof data[fixed] === 'object' && data[fixed] ? data[fixed].id : data[fixed],
                  ) ===
                  String(
                    typeof originalDoc?.[fixed] === 'object' && originalDoc?.[fixed]
                      ? originalDoc[fixed].id
                      : originalDoc?.[fixed],
                  )
            if (!same) throw new APIError(`An order's ${fixed} never changes.`, 400, null, true)
          }
        return data
      },
    ],
  },
}

/** What happened to an order, insert-only (AC-091): its moves, refunds and notes. */
export const OrderEvents: CollectionConfig = {
  slug: ORDER_EVENTS,
  admin: {
    useAsTitle: 'to',
    defaultColumns: ['occurredAt', 'order', 'from', 'to', 'actor'],
    group: 'Shop',
  },
  access: { read: bySite('shop.orders.read'), create: never, update: never, delete: never },
  timestamps: false,
  defaultSort: '-occurredAt',
  fields: [
    {
      name: 'order',
      type: 'relationship',
      relationTo: ORDERS as never,
      required: true,
      index: true,
    },
    { name: 'site', type: 'relationship', relationTo: 'sites', required: true },
    { name: 'from', type: 'text' },
    { name: 'to', type: 'text', required: true },
    { name: 'amountMinor', type: 'number', admin: { description: 'A refund, in minor units.' } },
    { name: 'gatewayReference', type: 'text', maxLength: 80 },
    { name: 'note', type: 'text', maxLength: 200 },
    { name: 'actor', type: 'relationship', relationTo: 'users' },
    { name: 'occurredAt', type: 'date', required: true },
  ],
  hooks: { beforeChange: [onlyCommerce] },
}

/** Stock added or taken away by hand, insert-only (AC-089): who, when, how many and why. */
export const StockAdjustments: CollectionConfig = {
  slug: STOCK_ADJUSTMENTS,
  admin: {
    useAsTitle: 'sku',
    defaultColumns: ['occurredAt', 'product', 'sku', 'change', 'reason', 'actor'],
    group: 'Shop',
    description: 'Stock received, counted or written off. Add one on the Shop orders screen.',
  },
  access: { read: bySite('shop.stock.manage'), create: never, update: never, delete: never },
  timestamps: false,
  defaultSort: '-occurredAt',
  fields: [
    { name: 'product', type: 'relationship', relationTo: 'products', required: true, index: true },
    { name: 'site', type: 'relationship', relationTo: 'sites', required: true },
    { name: 'sku', type: 'text', required: true, index: true },
    {
      name: 'change',
      type: 'number',
      required: true,
      admin: { description: 'Units added (positive) or taken away (negative).' },
    },
    { name: 'reason', type: 'text', required: true, maxLength: 200 },
    { name: 'actor', type: 'relationship', relationTo: 'users', required: true },
    { name: 'occurredAt', type: 'date', required: true },
  ],
  hooks: {
    beforeChange: [
      onlyCommerce,
      ({ data }) => {
        if (!Number.isSafeInteger(data.change) || data.change === 0)
          throw new APIError('A stock change is a whole number other than zero.', 400, null, true)
        return data
      },
    ],
  },
}
