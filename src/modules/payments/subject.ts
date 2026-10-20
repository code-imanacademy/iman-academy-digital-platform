// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T11:30Z | Version: 1
// What the payment service and the owners of what is paid for (fundraising, later the shop) share
// (D-098): the payment as an owner sees it, the handler an owner provides, and the refusal it may
// raise. Kept apart from the service so an owner never imports the service (no import cycle), and
// the service finds each owner's handler by a static import (purposes.ts), not by start-up
// registration, which the production server's two module runtimes would split (debugging of
// 2026-10-20: "No handler for donation payments").
import type { PayloadRequest } from 'payload'

import type { PaymentPurpose, PaymentStatus } from '../../collections/Payments'
import type { Money } from './money'

type Id = number | string

export interface PaymentRecord {
  id: Id
  reference: string
  purpose: PaymentPurpose
  subject: string
  entity: Id | { id: Id }
  site: Id | { id: Id }
  amountMinor: number
  currency: Money['currency']
  provider: string
  status: PaymentStatus
  description?: string | null
  resultUrl: string
  checkoutUrl?: string | null
}

/** What the owner of a subject does once its payment is confirmed or refunded, inside the step. */
export interface PurposeHandler {
  onConfirmed(req: PayloadRequest, payment: PaymentRecord): Promise<void>
  onRefunded?(req: PayloadRequest, payment: PaymentRecord): Promise<void>
}

/**
 * Thrown by a purpose handler that refuses a confirmation, such as a payment that does not match
 * its donation. The confirmation is rolled back, and the payment is then made an exception with a
 * mismatch event, so it is visible to staff and never paid (second review, finding 4).
 */
export class SubjectRefused extends Error {}
