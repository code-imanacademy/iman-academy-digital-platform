'use client'
// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T12:30Z | Version: 1
// The shop basket and checkout form (F-046, A-071; AC-083 to AC-087, AC-092; SCR-033). The basket
// lives in this browser's local storage (no cookie) and holds only product, variant and quantity;
// titles and prices shown here are for the eye, and the server reads every price again at checkout
// (AC-084). Checkout posts JSON to /api/checkout and sends the buyer to the gateway's page.
import { useEffect, useState } from 'react'

export interface BasketLine {
  product: number
  variant: string | null
  quantity: number
  title: string
  label: string | null
  unitPrice: string
}

const KEY = 'iadp-basket'

export function readBasket(): BasketLine[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) ?? '[]') as BasketLine[]
    return Array.isArray(parsed) ? parsed.slice(0, 20) : []
  } catch {
    return []
  }
}

function writeBasket(lines: BasketLine[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(lines))
  } catch {
    // Storage refused (a private window): the basket lasts for this page only.
  }
}

/** "Add to basket" on a product page. A product with variants needs one chosen (AC-083). */
export function AddToBasket({
  product,
  title,
  variants,
  price,
}: {
  product: number
  title: string
  variants: { sku: string; label: string; price: string }[]
  price: string
}) {
  const [variant, setVariant] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const needsVariant = variants.length > 0
  function add() {
    if (needsVariant && !variant) return
    const v = variants.find((x) => x.sku === variant)
    const lines = readBasket()
    const same = lines.find((l) => l.product === product && l.variant === (v?.sku ?? null))
    if (same) same.quantity = Math.min(50, same.quantity + quantity)
    else
      lines.push({
        product,
        variant: v?.sku ?? null,
        quantity,
        title,
        label: v?.label ?? null,
        unitPrice: v?.price ?? price,
      })
    writeBasket(lines)
    setAdded(true)
  }
  return (
    <div className="mt-6 grid max-w-sm gap-3">
      {needsVariant && (
        <label className="grid gap-1">
          <span className="font-bold">Choose</span>
          <select
            value={variant}
            onChange={(e) => {
              setVariant(e.target.value)
              setAdded(false)
            }}
            className="min-h-12 rounded-lg border border-border px-3"
            required
          >
            <option value="">Select an option</option>
            {variants.map((v) => (
              <option key={v.sku} value={v.sku}>
                {v.label} ({v.price})
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="grid gap-1">
        <span className="font-bold">Quantity</span>
        <input
          type="number"
          min={1}
          max={50}
          value={quantity}
          onChange={(e) => setQuantity(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
          className="min-h-12 w-28 rounded-lg border border-border px-3"
        />
      </label>
      <button
        type="button"
        onClick={add}
        disabled={needsVariant && !variant}
        className="justify-self-start rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground disabled:opacity-50"
      >
        Add to basket
      </button>
      {added && (
        <p role="status">
          Added.{' '}
          <a className="underline" href="/en/shop/cart">
            Go to your basket
          </a>
        </p>
      )}
    </div>
  )
}

/** The basket and the checkout form (SCR-033). */
export function Checkout({
  methods,
  policyVersion,
}: {
  methods: ('pickup' | 'delivery')[]
  policyVersion: number
}) {
  const [lines, setLines] = useState<BasketLine[]>([])
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [fulfilment, setFulfilment] = useState(methods[0] ?? 'pickup')
  useEffect(() => setLines(readBasket()), [])
  function remove(i: number) {
    const next = lines.filter((_, j) => j !== i)
    writeBasket(next)
    setLines(next)
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const data = new FormData(e.currentTarget)
    const r = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        lines: lines.map((l) => ({ product: l.product, variant: l.variant, quantity: l.quantity })),
        buyerName: data.get('buyerName'),
        buyerEmail: data.get('buyerEmail'),
        buyerPhone: data.get('buyerPhone') || undefined,
        fulfilment,
        deliveryAddress: data.get('deliveryAddress') || undefined,
        policyVersion,
      }),
    })
    const body = (await r.json().catch(() => ({}))) as { checkoutUrl?: string; error?: string }
    if (r.ok && body.checkoutUrl) {
      writeBasket([])
      window.location.assign(body.checkoutUrl)
      return
    }
    setBusy(false)
    setError(body.error ?? 'The order could not be placed.')
  }
  if (!lines.length)
    return (
      <p>
        Your basket is empty.{' '}
        <a className="underline" href="/en/shop">
          Browse the shop
        </a>
        .
      </p>
    )
  if (!methods.length) return <p>The shop is not taking orders at the moment.</p>
  return (
    <form onSubmit={submit} className="grid max-w-2xl gap-6">
      <table className="w-full">
        <thead>
          <tr className="text-left">
            <th className="py-2">Item</th>
            <th>Quantity</th>
            <th>Price each</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={`${l.product}-${l.variant}`} className="border-t border-border">
              <td className="py-2">
                {l.title}
                {l.label ? ` (${l.label})` : ''}
              </td>
              <td>{l.quantity}</td>
              <td>{l.unitPrice}</td>
              <td>
                <button type="button" className="underline" onClick={() => remove(i)}>
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-small text-muted-foreground">
        The total is confirmed on the next page, before you pay.
      </p>
      <fieldset className="grid gap-2">
        <legend className="font-bold">Receiving your order</legend>
        {methods.map((m) => (
          <label key={m} className="flex items-center gap-2">
            <input
              type="radio"
              name="fulfilment"
              value={m}
              checked={fulfilment === m}
              onChange={() => setFulfilment(m)}
            />
            {m === 'pickup' ? 'Pick up from the Academy' : 'Delivery to an address'}
          </label>
        ))}
      </fieldset>
      {fulfilment === 'delivery' && (
        <label className="grid gap-1">
          <span className="font-bold">Delivery address</span>
          <textarea
            name="deliveryAddress"
            required
            maxLength={400}
            className="rounded-lg border border-border px-4 py-2"
          />
        </label>
      )}
      <label className="grid gap-1">
        <span className="font-bold">Your name</span>
        <input
          name="buyerName"
          required
          maxLength={120}
          autoComplete="name"
          className="min-h-12 rounded-lg border border-border px-4"
        />
      </label>
      <label className="grid gap-1">
        <span className="font-bold">Your email, for the confirmation</span>
        <input
          name="buyerEmail"
          type="email"
          required
          maxLength={200}
          autoComplete="email"
          className="min-h-12 rounded-lg border border-border px-4"
        />
      </label>
      <label className="grid gap-1">
        <span className="font-bold">Phone (optional)</span>
        <input
          name="buyerPhone"
          maxLength={30}
          autoComplete="tel"
          className="min-h-12 rounded-lg border border-border px-4"
        />
      </label>
      <p className="text-small">
        Refund policy version {policyVersion}: [TO CONFIRM: refund policy (U-046)]. By paying you
        accept it. See also our{' '}
        <a className="underline" href="/en/legal/terms">
          terms
        </a>{' '}
        and{' '}
        <a className="underline" href="/en/legal/privacy">
          privacy policy
        </a>
        .
      </p>
      {error && (
        <p role="alert" className="rounded-md border border-destructive px-4 py-3 text-destructive">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="justify-self-start rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground"
      >
        Continue to payment
      </button>
    </form>
  )
}
