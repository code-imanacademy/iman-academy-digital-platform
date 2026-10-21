// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T13:00Z | Version: 1
// POST /api/checkout (F-046; SCR-033): the basket's checkout, as JSON from the basket page. The
// answer is the gateway's address on success, or the reason as text. The rules are in
// src/modules/commerce/checkout.ts.
import config from '@payload-config'
import { getPayload } from 'payload'

import { submitCheckout } from '../../../../modules/commerce/checkout'

const MAX_BODY_BYTES = 32 * 1024

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.includes('application/json'))
    return Response.json({ error: 'Send JSON.' }, { status: 415 })
  const text = await request.text()
  if (text.length > MAX_BODY_BYTES) return Response.json({ error: 'Too large.' }, { status: 413 })
  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return Response.json({ error: 'The order could not be read.' }, { status: 400 })
  }
  const result = await submitCheckout(await getPayload({ config }), {
    headers: request.headers,
    body,
  })
  return Response.json(result.ok ? { checkoutUrl: result.checkoutUrl } : { error: result.error }, {
    status: result.ok ? 200 : result.status,
    headers: { 'cache-control': 'no-store' },
  })
}
