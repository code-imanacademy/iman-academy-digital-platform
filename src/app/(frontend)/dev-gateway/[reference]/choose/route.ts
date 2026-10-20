// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T11:15Z | Version: 1
// POST /dev-gateway/<reference>/choose (A-067): what the tester chose on the development gateway's
// page. The gateway records it on its own charge, then confirms to the platform as a real provider
// would: a signed webhook, through the same handler as any provider's (handleWebhook). "Leave
// pending" sends nothing. Then the payer is sent back to the platform's return address, which
// verifies before showing anything. Not found in production.
import config from '@payload-config'
import { getPayload } from 'payload'

import { developmentGatewayAllowed } from '../../../../../modules/payments/providers'
import {
  DEVELOPMENT_PROVIDER,
  SIGNATURE_HEADER,
  devWebhookBody,
  settleDevCharge,
  signDevWebhook,
} from '../../../../../modules/payments/providers/development'
import type { ProviderOutcome } from '../../../../../modules/payments/providers/types'
import { handleWebhook } from '../../../../../modules/payments/service'
import { getEnv } from '../../../../../modules/system/env'

export const dynamic = 'force-dynamic'

const notFound = () => new Response('Not found', { status: 404 })

export async function POST(
  request: Request,
  { params }: { params: Promise<{ reference: string }> },
) {
  if (!developmentGatewayAllowed(getEnv())) return notFound()
  const { reference } = await params
  const outcome = String((await request.formData()).get('outcome') ?? '') as ProviderOutcome
  const payload = await getPayload({ config })
  const charge = await settleDevCharge(payload, reference, outcome)
  if (!charge) return notFound()
  if (charge.outcome !== 'pending' && charge.outcome !== 'open') {
    const body = devWebhookBody(charge)
    await handleWebhook(
      payload,
      DEVELOPMENT_PROVIDER,
      body,
      new Headers({ [SIGNATURE_HEADER]: signDevWebhook(body) }),
    )
  }
  return new Response(null, {
    status: 303,
    headers: { location: charge.returnUrl, 'cache-control': 'no-store' },
  })
}
