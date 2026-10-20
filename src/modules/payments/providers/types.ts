// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T09:40Z | Version: 1
// The one interface every payment provider adapter implements (D-029, D-098, AC-057). Only the
// payment service calls an adapter, and only adapters talk to a provider. No adapter ever receives
// card data: the payer enters it on the provider's own hosted page (R-099, R-100).
import type { Money } from '../money'

/** What a provider says happened to a payment. */
export type ProviderOutcome = 'pending' | 'confirmed' | 'failed' | 'cancelled'

/** A provider's statement about one payment, from a signed webhook or a verification call. */
export interface ProviderReport {
  /** The provider's id of this statement. Unique: a repeated statement is recognised by it. */
  providerEventId: string
  /** The platform's payment reference the provider was given at checkout. */
  reference: string
  outcome: ProviderOutcome
  /** The money the provider says moved, compared with the payment's own before anything counts. */
  money: Money
}

export interface CheckoutRequest {
  reference: string
  money: Money
  /** Shown on the provider's page, such as "Donation to the Building Fund". No personal data. */
  description: string
  /** Where the provider sends the payer back. */
  returnUrl: string
}

export interface PaymentProvider {
  /** The adapter's key, stored on every payment it handles. */
  key: string
  /**
   * Starts the provider's hosted checkout and says where to send the payer. Must be idempotent by
   * reference: asked again for the same reference, the provider returns the same checkout and never
   * opens a second chargeable one. The service calls it once per payment under its lock and keeps
   * the address; an adapter for a real gateway proves this before it is registered (U-026; review
   * of the payment core, finding 2).
   */
  startCheckout(request: CheckoutRequest): Promise<{ checkoutUrl: string }>
  /**
   * Reads a webhook. Returns the report only when its signature proves it came from the provider;
   * otherwise throws InvalidWebhook, and the caller records the rejection (AC-054).
   */
  readWebhook(body: string, headers: Headers): Promise<ProviderReport>
  /** Asks the provider, server to server, what happened to a payment (R-102). */
  verify(reference: string): Promise<ProviderReport | null>
}

/** A webhook that is not provably from the provider. Its message names a class, never content. */
export class InvalidWebhook extends Error {
  constructor(readonly reason: 'signature' | 'malformed') {
    super(`webhook rejected: ${reason}`)
  }
}
