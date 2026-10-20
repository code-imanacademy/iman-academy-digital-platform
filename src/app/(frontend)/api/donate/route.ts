// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T13:25Z | Version: 1
// POST /api/donate (F-040; SCR-027, SCR-028): the donation form's target. A plain form post, so it
// works without JavaScript: on success the donor is sent to the gateway's page (303); on a problem,
// back to the donate page with the reason, which the page shows as text (never as markup). The
// rules are in src/modules/fundraising/donate.ts.
import config from '@payload-config'
import { getPayload } from 'payload'

import { DONATE_PATH } from '../../../../modules/fundraising/funds'
import { submitDonation } from '../../../../modules/fundraising/donate'

const MAX_BODY_BYTES = 16 * 1024

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES)
    return new Response(null, { status: 413 })
  let form: Record<string, unknown>
  try {
    form = Object.fromEntries((await request.formData()).entries())
  } catch {
    return new Response('The form could not be read.', { status: 400 })
  }
  const result = await submitDonation(await getPayload({ config }), {
    headers: request.headers,
    form,
  })
  const location = result.ok
    ? result.checkoutUrl
    : `${DONATE_PATH}?error=${encodeURIComponent(result.error)}${
        typeof form.fund === 'string' && /^\d+$/.test(form.fund) ? `&fund=${form.fund}` : ''
      }`
  // A relative address for an error stays on the request's own site; the checkout address is the
  // site's own, built from configuration (never from the request).
  return new Response(null, {
    status: 303,
    headers: { location, 'cache-control': 'no-store' },
  })
}
