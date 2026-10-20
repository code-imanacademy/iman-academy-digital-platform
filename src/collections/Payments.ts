// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T10:05Z | Version: 1
// Payments (F-038, D-098): one record per payment attempt of a subject (a donation, later an
// order), with its public reference, entity, amount in minor units, currency, provider and status.
// Only the payment service (src/modules/payments/service.ts) writes it, and says so in the request
// context; the API never can. What happened to it is in payment-events, which is insert-only.
// Read only by the money compartment (payments.read); no content, Trust or enquiry role holds it.
import { APIError, type CollectionBeforeChangeHook, type CollectionConfig } from 'payload'

import { never, requires } from '../modules/access/payload-access'
import { CURRENCIES } from '../modules/payments/money'

export const PAYMENTS = 'payments'
export const PAYMENT_EVENTS = 'payment-events'

/** Set by the payment service on its own writes. */
export const PAYMENTS_CONTEXT = 'iadpPaymentService'

export const PAYMENT_STATUSES = [
  { label: 'Created', value: 'created' },
  { label: 'Pending', value: 'pending' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Failed', value: 'failed' },
  { label: 'Cancelled', value: 'cancelled' },
  { label: 'Refunded', value: 'refunded' },
  { label: 'Exception: needs a person', value: 'exception' },
] as const

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number]['value']

export const PAYMENT_PURPOSES = [
  { label: 'Donation', value: 'donation' },
  { label: 'Order', value: 'order' },
] as const

export type PaymentPurpose = (typeof PAYMENT_PURPOSES)[number]['value']

const currencyOptions = Object.keys(CURRENCIES).map((c) => ({ label: c, value: c }))

const onlyTheService: CollectionBeforeChangeHook = ({ context, data }) => {
  if (context[PAYMENTS_CONTEXT] !== true)
    throw new APIError('Payments are written by the payment service only.', 403, null, true)
  if (data.amountMinor != null && !Number.isSafeInteger(data.amountMinor))
    throw new APIError('An amount is a whole number of minor units.', 400, null, true)
  return data
}

export const Payments: CollectionConfig = {
  slug: PAYMENTS,
  admin: {
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'purpose', 'amountMinor', 'currency', 'status', 'createdAt'],
    group: 'Money',
    description:
      'Every payment attempt. Amounts are in minor units (150050 is 1,500.50 LKR). Exceptions need a person.',
  },
  access: { read: requires('payments.read'), create: never, update: never, delete: never },
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'reference',
      type: 'text',
      required: true,
      unique: true,
      admin: { readOnly: true, description: 'Given to the provider; no personal data.' },
    },
    {
      name: 'purpose',
      type: 'select',
      required: true,
      options: [...PAYMENT_PURPOSES],
      admin: { readOnly: true },
    },
    {
      name: 'subject',
      type: 'text',
      required: true,
      index: true,
      admin: { readOnly: true, description: 'The id of the donation or order paid for.' },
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
    { name: 'amountMinor', type: 'number', required: true, min: 1, admin: { readOnly: true } },
    {
      name: 'currency',
      type: 'select',
      required: true,
      options: currencyOptions,
      admin: { readOnly: true },
    },
    { name: 'provider', type: 'text', required: true, admin: { readOnly: true } },
    {
      name: 'status',
      type: 'select',
      required: true,
      index: true,
      options: [...PAYMENT_STATUSES],
      admin: { readOnly: true },
    },
    { name: 'description', type: 'text', maxLength: 120, admin: { readOnly: true } },
    {
      name: 'resultUrl',
      type: 'text',
      required: true,
      admin: {
        readOnly: true,
        description: 'The page the payer ends on, after the payment service has verified.',
      },
    },
    {
      name: 'attention',
      label: 'Needs a person',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: {
        readOnly: true,
        description:
          'Set by a mismatch or a rejected webhook; cleared when someone records what was done (Payment exceptions).',
      },
    },
    {
      name: 'checkoutUrl',
      type: 'text',
      admin: {
        readOnly: true,
        description: "The provider's checkout for this payment, started once and reused.",
      },
    },
  ],
  hooks: { beforeChange: [onlyTheService] },
}

export const PAYMENT_EVENT_TYPES = [
  { label: 'Created', value: 'created' },
  { label: 'Checkout started', value: 'checkout-started' },
  { label: 'Pending at the provider', value: 'pending' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Failed', value: 'failed' },
  { label: 'Cancelled', value: 'cancelled' },
  { label: 'Refund recorded', value: 'refunded' },
  { label: 'Amount or currency mismatch', value: 'mismatch' },
  { label: 'Webhook rejected', value: 'webhook-rejected' },
  { label: 'Return without confirmation', value: 'return-unverified' },
  { label: 'Exception resolved', value: 'resolved' },
] as const

export type PaymentEventType = (typeof PAYMENT_EVENT_TYPES)[number]['value']

/**
 * What happened to payments, insert-only in the database (D-021, D-040, D-098). A rejected webhook
 * that names no known payment is recorded too, with no payment (AC-054). A provider event id is
 * unique, so a repeated statement adds nothing (AC-053). No card data and no personal data.
 */
export const PaymentEvents: CollectionConfig = {
  slug: PAYMENT_EVENTS,
  admin: {
    useAsTitle: 'type',
    defaultColumns: ['occurredAt', 'payment', 'type', 'source', 'amountMinor', 'currency'],
    group: 'Money',
    description: 'The history of every payment, including rejected webhooks. Never edited.',
  },
  access: { read: requires('payments.read'), create: never, update: never, delete: never },
  timestamps: false,
  defaultSort: '-occurredAt',
  fields: [
    {
      name: 'payment',
      type: 'relationship',
      relationTo: PAYMENTS,
      index: true,
      admin: { readOnly: true },
    },
    {
      name: 'type',
      type: 'select',
      required: true,
      index: true,
      options: [...PAYMENT_EVENT_TYPES],
      admin: { readOnly: true },
    },
    {
      name: 'source',
      type: 'select',
      required: true,
      options: [
        { label: 'Payment service', value: 'service' },
        { label: 'Provider webhook', value: 'webhook' },
        { label: 'Verification call', value: 'verification' },
        { label: "Payer's return", value: 'return' },
        { label: 'Staff', value: 'staff' },
      ],
      admin: { readOnly: true },
    },
    { name: 'provider', type: 'text', admin: { readOnly: true } },
    {
      name: 'providerEventId',
      type: 'text',
      unique: true,
      admin: { readOnly: true, description: "The provider's id of the statement, once only." },
    },
    { name: 'amountMinor', type: 'number', admin: { readOnly: true } },
    { name: 'currency', type: 'text', admin: { readOnly: true } },
    {
      name: 'detail',
      type: 'text',
      maxLength: 200,
      admin: { readOnly: true, description: 'A reason class or a staff note; never card data.' },
    },
    {
      name: 'actor',
      type: 'relationship',
      relationTo: 'users',
      admin: { readOnly: true },
    },
    { name: 'occurredAt', type: 'date', required: true, admin: { readOnly: true } },
  ],
  hooks: { beforeChange: [onlyTheService] },
}
