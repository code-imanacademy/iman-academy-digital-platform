// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T13:05Z | Version: 2 (2026-10-21: only an order of the site asked)
// POST /api/shop-pay-again (F-046, AC-087): pay again for an order whose payment failed or was
// cancelled, named by its unguessable reference. A plain form post: the buyer is sent to the
// gateway (303), or back to the basket with the reason. The order's stock is reserved again if its
// reservation ran out and the stock is still there (src/modules/commerce/checkout.ts payFor).
import config from '@payload-config'
import { getPayload } from 'payload'

import { siteForHost } from '../../../../modules/cms/site'
import { CART_PATH, ORDERS } from '../../../../modules/commerce/catalogue'
import { payFor } from '../../../../modules/commerce/checkout'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  let reference = ''
  try {
    reference = String((await request.formData()).get('order') ?? '')
  } catch {
    return new Response('The form could not be read.', { status: 400 })
  }
  if (!/^O[A-Z0-9]{12}$/.test(reference)) return new Response('Not found', { status: 404 })
  const payload = await getPayload({ config })
  const site = await siteForHost(payload, request.headers.get('host'))
  if (!site) return new Response('Not found', { status: 404 })
  const order = (
    await payload.find({
      collection: ORDERS as never,
      where: { and: [{ reference: { equals: reference } }, { site: { equals: site.id } }] },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
  ).docs[0] as { id: number } | undefined
  if (!order) return new Response('Not found', { status: 404 })
  const result = await payFor(payload, order.id)
  const location = result.ok
    ? result.checkoutUrl
    : `${CART_PATH}?error=${encodeURIComponent(result.error)}`
  return new Response(null, { status: 303, headers: { location, 'cache-control': 'no-store' } })
}
