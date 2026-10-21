'use client'
// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T13:15Z | Version: 1
// The shop manager's buttons and forms on the shop orders screen (F-047 to F-049): a move, a
// refund, a stock adjustment, each sent as JSON to its endpoint, which checks the permission again.
// Amounts are typed in minor units here, as everywhere in the admin (250000 is 2,500.00 LKR).
import { useState } from 'react'

async function post(path: string, body: unknown): Promise<string | null> {
  const r = await fetch(path, {
    method: 'POST',
    credentials: 'include',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (r.ok) return null
  return ((await r.json().catch(() => ({}))) as { error?: string }).error ?? 'Not saved.'
}

function useAction() {
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  async function run(path: string, body: unknown) {
    setBusy(true)
    setError(null)
    const failed = await post(path, body)
    setBusy(false)
    if (failed) setError(failed)
    else window.location.reload()
  }
  return { error, busy, run }
}

export function OrderActions({
  id,
  moves,
  refundable,
  left,
}: {
  id: string
  moves: string[]
  refundable: boolean
  left: number
}) {
  const { error, busy, run } = useAction()
  const [amount, setAmount] = useState('')
  const [reason, setReason] = useState('')
  const [gatewayReference, setGatewayReference] = useState('')
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      {moves.map((to) => (
        <button
          key={to}
          type="button"
          disabled={busy}
          onClick={() => run(`/api/shop-orders/${id}/move`, { to })}
        >
          Move to {to}
        </button>
      ))}
      {refundable && (
        <details>
          <summary>Record a refund (up to {left} minor units)</summary>
          <div style={{ display: 'grid', gap: 4, marginTop: 6 }}>
            <input
              placeholder="Amount, minor units"
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <input
              placeholder="Reason"
              maxLength={200}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <input
              placeholder="Gateway refund reference"
              maxLength={80}
              value={gatewayReference}
              onChange={(e) => setGatewayReference(e.target.value)}
            />
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                run(`/api/shop-orders/${id}/refund`, {
                  amountMinor: Number(amount),
                  reason,
                  gatewayReference,
                })
              }
            >
              Record refund
            </button>
          </div>
        </details>
      )}
      {error && <span role="alert">{error}</span>}
    </div>
  )
}

export function StockForm({ product, skus }: { product: string; skus: string[] }) {
  const { error, busy, run } = useAction()
  const [sku, setSku] = useState(skus[0] ?? '')
  const [change, setChange] = useState('')
  const [reason, setReason] = useState('')
  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <select value={sku} onChange={(e) => setSku(e.target.value)}>
        {skus.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <input
        placeholder="Change, such as 10 or -2"
        inputMode="numeric"
        value={change}
        onChange={(e) => setChange(e.target.value)}
      />
      <input
        placeholder="Reason, such as delivery received"
        maxLength={200}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />
      <button
        type="button"
        disabled={busy}
        onClick={() =>
          run('/api/shop-stock', { product: Number(product), sku, change: Number(change), reason })
        }
      >
        Adjust stock
      </button>
      {error && <span role="alert">{error}</span>}
    </div>
  )
}
