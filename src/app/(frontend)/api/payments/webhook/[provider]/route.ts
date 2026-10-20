// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T11:00Z | Version: 2 (2026-10-20: the body is read up to its limit, never more, review finding 4)
// POST /api/payments/webhook/<provider> (F-038, D-098): where a provider tells the platform what
// happened to a payment. The adapter proves the signature over the raw body; an unproven webhook
// changes nothing and is recorded as rejected (AC-054). The body is read in bytes up to the limit
// and refused beyond it, before anything is parsed. Answers carry no detail.
import config from '@payload-config'
import { getPayload } from 'payload'

import { handleWebhook } from '../../../../../../modules/payments/service'

const MAX_BODY_BYTES = 64 * 1024

export const dynamic = 'force-dynamic'

/** The body as text, or null once it passes the limit: reading stops there. */
async function readLimited(request: Request, limit: number): Promise<string | null> {
  if (Number(request.headers.get('content-length') ?? 0) > limit) return null
  if (!request.body) return ''
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > limit) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
  return Buffer.concat(chunks).toString('utf8')
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ provider: string }> },
) {
  const { provider } = await params
  const body = await readLimited(request, MAX_BODY_BYTES)
  if (body === null) return new Response(null, { status: 413 })
  const { status } = await handleWebhook(
    await getPayload({ config }),
    provider,
    body,
    request.headers,
  )
  return new Response(null, { status, headers: { 'cache-control': 'no-store' } })
}
