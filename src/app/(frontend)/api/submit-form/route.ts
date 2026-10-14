// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-05T10:10Z | Version: 1
// POST /api/submit-form (F-028, D-092): the one way a visitor's form submission enters the
// platform. Payload's REST create stays closed on form submissions. The body is JSON of at most
// 64 KB; the rules are in src/modules/cms/form-submit.ts.
import config from '@payload-config'
import { getPayload } from 'payload'

import { submitForm } from '../../../../modules/cms/form-submit'

const MAX_BODY_BYTES = 64 * 1024

export async function POST(request: Request) {
  const text = await request.text()
  if (text.length > MAX_BODY_BYTES)
    return Response.json({ ok: false, error: 'The message is too long.' }, { status: 413 })
  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return Response.json({ ok: false, error: 'The form could not be read.' }, { status: 400 })
  }
  const result = await submitForm(await getPayload({ config }), { headers: request.headers, body })
  return Response.json(result.body, {
    status: result.status,
    headers: { 'cache-control': 'no-store' },
  })
}
