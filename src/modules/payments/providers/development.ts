// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T09:45Z | Version: 1
// The development gateway (A-067, D-098): a stand-in payment provider for local development, tests
// and staging, until the owner chooses a real one (U-026). Its "hosted page" is /dev-gateway/<ref>
// on this platform, where the tester chooses paid, failed, cancelled or left pending; no card data
// is ever asked for. It keeps its own record of each charge (dev-gateway-charges), so a reference
// is charged at most once (AC-059), and it confirms by a webhook signed with a key derived from
// PAYLOAD_SECRET, through the same handler a real provider's webhooks reach. It is never
// registered in production (src/modules/payments/providers/index.ts).
import { createHmac, timingSafeEqual } from 'node:crypto'

import type { Payload } from 'payload'

import { getEnv } from '../../system/env'
import { isAmountMinor, isCurrency, type Money } from '../money'
import {
  InvalidWebhook,
  type CheckoutRequest,
  type PaymentProvider,
  type ProviderOutcome,
  type ProviderReport,
} from './types'

export const DEVELOPMENT_PROVIDER = 'development'
export const DEV_GATEWAY_PATH = '/dev-gateway'
export const SIGNATURE_HEADER = 'x-iadp-dev-signature'
export const DEV_CHARGES = 'dev-gateway-charges'

/** The signing key: derived from PAYLOAD_SECRET, so no further secret exists to manage. */
function signingKey(): Buffer {
  return createHmac('sha256', getEnv().PAYLOAD_SECRET).update('iadp-development-gateway').digest()
}

export function signDevWebhook(body: string): string {
  return createHmac('sha256', signingKey()).update(body).digest('hex')
}

function signatureValid(body: string, signature: string | null): boolean {
  if (!signature || !/^[0-9a-f]{64}$/.test(signature)) return false
  return timingSafeEqual(Buffer.from(signDevWebhook(body), 'hex'), Buffer.from(signature, 'hex'))
}

export interface DevCharge {
  id: number | string
  reference: string
  outcome: 'open' | ProviderOutcome
  amountMinor: number
  currency: string
  description: string
  returnUrl: string
}

const OUTCOMES: ProviderOutcome[] = ['pending', 'confirmed', 'failed', 'cancelled']

/** The webhook body the gateway sends for a charge's outcome. Its event id is per outcome. */
export function devWebhookBody(charge: DevCharge): string {
  return JSON.stringify({
    eventId: `${charge.reference}:${charge.outcome}`,
    reference: charge.reference,
    outcome: charge.outcome,
    amountMinor: charge.amountMinor,
    currency: charge.currency,
  })
}

function reportOf(charge: DevCharge): ProviderReport | null {
  if (charge.outcome === 'open') return null
  return {
    providerEventId: `${charge.reference}:${charge.outcome}`,
    reference: charge.reference,
    outcome: charge.outcome,
    money: { amountMinor: charge.amountMinor, currency: charge.currency as Money['currency'] },
  }
}

export async function findDevCharge(
  payload: Payload,
  reference: string,
): Promise<DevCharge | null> {
  const found = await payload.find({
    collection: DEV_CHARGES as never,
    where: { reference: { equals: reference } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return (found.docs[0] as unknown as DevCharge | undefined) ?? null
}

/**
 * What the tester chose on the gateway page. A charge that has an outcome other than pending keeps
 * it: a paid reference is never charged again, and a failed one is never paid (AC-059, AC-060).
 */
export async function settleDevCharge(
  payload: Payload,
  reference: string,
  choice: ProviderOutcome,
): Promise<DevCharge | null> {
  const charge = await findDevCharge(payload, reference)
  if (!charge || !OUTCOMES.includes(choice)) return null
  if (charge.outcome !== 'open' && charge.outcome !== 'pending') return charge
  const updated = await payload.update({
    collection: DEV_CHARGES as never,
    id: charge.id,
    data: { outcome: choice } as never,
    overrideAccess: true,
  })
  return updated as unknown as DevCharge
}

export function developmentProvider(payload: Payload): PaymentProvider {
  return {
    key: DEVELOPMENT_PROVIDER,

    async startCheckout(request: CheckoutRequest) {
      const existing = await findDevCharge(payload, request.reference)
      if (!existing)
        // Two checkouts of one reference at once: the reference is unique, so one creates the
        // charge and the other finds it, as a provider answers a repeated checkout.
        await payload
          .create({
            collection: DEV_CHARGES as never,
            data: {
              reference: request.reference,
              outcome: 'open',
              amountMinor: request.money.amountMinor,
              currency: request.money.currency,
              description: request.description,
              returnUrl: request.returnUrl,
            } as never,
            overrideAccess: true,
          })
          .catch(async (error: unknown) => {
            if (!(await findDevCharge(payload, request.reference))) throw error
          })
      const origin = new URL(request.returnUrl).origin
      return {
        checkoutUrl: `${origin}${DEV_GATEWAY_PATH}/${encodeURIComponent(request.reference)}`,
      }
    },

    async readWebhook(body: string, headers: Headers) {
      if (!signatureValid(body, headers.get(SIGNATURE_HEADER)))
        throw new InvalidWebhook('signature')
      let data: Record<string, unknown>
      try {
        data = JSON.parse(body) as Record<string, unknown>
      } catch {
        throw new InvalidWebhook('malformed')
      }
      const { eventId, reference, outcome, amountMinor, currency } = data
      if (
        typeof eventId !== 'string' ||
        typeof reference !== 'string' ||
        !OUTCOMES.includes(outcome as ProviderOutcome) ||
        !isAmountMinor(amountMinor) ||
        !isCurrency(currency)
      )
        throw new InvalidWebhook('malformed')
      return {
        providerEventId: eventId,
        reference,
        outcome: outcome as ProviderOutcome,
        money: { amountMinor, currency },
      }
    },

    async verify(reference: string) {
      const charge = await findDevCharge(payload, reference)
      return charge ? reportOf(charge) : null
    },
  }
}
