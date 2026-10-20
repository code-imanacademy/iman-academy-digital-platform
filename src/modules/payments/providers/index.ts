// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T09:50Z | Version: 1
// The registry of payment provider adapters (D-098, AC-057). The development gateway exists only
// where IADP_ENV is local, test or staging (A-067); in production no adapter is registered until
// the owner's gateway is built (U-026), so a payment cannot start and says so (fail closed).
import type { Payload } from 'payload'

import { getEnv } from '../../system/env'
import { DEVELOPMENT_PROVIDER, developmentProvider } from './development'
import type { PaymentProvider } from './types'

/** Whether the development gateway may run here. */
export function developmentGatewayAllowed(env: { IADP_ENV: string }): boolean {
  return env.IADP_ENV === 'local' || env.IADP_ENV === 'test' || env.IADP_ENV === 'staging'
}

/** The adapter with this key, or null when none is registered here. */
export function providerFor(payload: Payload, key: string): PaymentProvider | null {
  if (key === DEVELOPMENT_PROVIDER && developmentGatewayAllowed(getEnv()))
    return developmentProvider(payload)
  return null
}

/** The adapter new payments use here, or null: in production, none until U-026 is built. */
export function activeProvider(payload: Payload): PaymentProvider | null {
  return providerFor(payload, DEVELOPMENT_PROVIDER)
}
