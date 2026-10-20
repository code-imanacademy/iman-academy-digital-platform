// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T11:05Z | Version: 1
// GET /payments/return/<reference> (F-038, D-098): where a provider sends the payer back. Coming
// back proves nothing (AC-052): the payment service asks the provider itself, server to server,
// and then sends the payer to the result page of what they paid for, which shows the status the
// service holds: confirmed, pending, failed or cancelled (AC-060, AC-071).
import config from '@payload-config'
import { getPayload } from 'payload'

import { verifyPayment } from '../../../../../modules/payments/service'

export const dynamic = 'force-dynamic'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ reference: string }> },
) {
  const { reference } = await params
  const payment = await verifyPayment(await getPayload({ config }), reference, 'return')
  if (!payment)
    return new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } })
  return new Response(null, {
    status: 303,
    headers: { location: payment.resultUrl, 'cache-control': 'no-store' },
  })
}
