// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T11:10Z | Version: 1
// The shop catalogue (F-045, AC-082, AC-083; A-071): products of a site, each with a price in minor
// units and, optionally, variants such as sizes, each with its own SKU and, if set, its own price.
// The public reads a product only while it is published. Prices shown and charged are always read
// here, on the server, from the product: a price from a visitor's browser is never used (AC-084).
import type { Payload } from 'payload'

import { DEFAULT_CURRENCY, type Currency } from '../payments/money'

type Id = number | string

export const PRODUCTS = 'products'
export const PRODUCT_CATEGORIES = 'product-categories'
export const ORDERS = 'orders'
export const ORDER_EVENTS = 'order-events'
export const STOCK_ADJUSTMENTS = 'stock-adjustments'

export const SHOP_BASE = '/en/shop'
export const productHref = (slug: string) => `${SHOP_BASE}/${slug}`
export const CART_PATH = `${SHOP_BASE}/cart`
export const ORDER_RESULT_PATH = `${SHOP_BASE}/order`

export interface VariantLike {
  sku: string
  label: string
  priceMinor?: number | null
}

export interface ProductLike {
  id: Id
  title: string
  slug: string
  sku: string
  priceMinor: number
  currency?: Currency | null
  stockMode: 'tracked' | 'untracked'
  available?: boolean | null
  variants?: VariantLike[] | null
  site: Id | { id: Id }
  entity: Id | { id: Id }
}

/** The product's currency: LKR until more are accepted (U-027). */
export const productCurrency = (p: ProductLike): Currency => p.currency ?? DEFAULT_CURRENCY

/** Whether the product must be bought as one of its variants (AC-083). */
export const hasVariants = (p: ProductLike) => (p.variants ?? []).length > 0

/**
 * The line a buyer may buy: a variant must be named when the product has variants, and only then
 * (AC-083). Returns the SKU and price, or null when the choice is not valid.
 */
export function lineOf(
  p: ProductLike,
  variantSku: string | null | undefined,
): { sku: string; label: string | null; unitPriceMinor: number } | null {
  if (hasVariants(p)) {
    const v = (p.variants ?? []).find((x) => x.sku === variantSku)
    if (!v) return null
    return { sku: v.sku, label: v.label, unitPriceMinor: v.priceMinor ?? p.priceMinor }
  }
  if (variantSku) return null
  return { sku: p.sku, label: null, unitPriceMinor: p.priceMinor }
}

/** The published products of a site, for the catalogue (SCR-031), by category and title. */
export async function listProducts(payload: Payload, site: Id) {
  const found = await payload.find({
    collection: PRODUCTS as never,
    where: { site: { equals: site } },
    sort: ['order', 'title'],
    limit: 200,
    depth: 1,
    overrideAccess: false,
  })
  return found.docs as unknown as (ProductLike & Record<string, unknown>)[]
}

/** The published product of a site at a slug, read with the public's access, or null. */
export async function findPublicProduct(payload: Payload, site: Id, slug: string) {
  const found = await payload.find({
    collection: PRODUCTS as never,
    where: { and: [{ site: { equals: site } }, { slug: { equals: slug } }] },
    limit: 1,
    depth: 1,
    overrideAccess: false,
  })
  return (found.docs[0] as unknown as (ProductLike & Record<string, unknown>) | undefined) ?? null
}
