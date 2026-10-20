'use client'
// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T12:15Z | Version: 1
// Records what was done about one payment on the exceptions view (F-086, R-304): a note, sent as
// JSON to POST /api/payment-exceptions/<id>/resolve, where the server checks payments.manage. The
// page then reloads, and the payment has left the list.
import { useState } from 'react'

export function ResolveException({ id }: { id: string }) {
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const r = await fetch(`/api/payment-exceptions/${encodeURIComponent(id)}/resolve`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ note }),
    })
    setBusy(false)
    if (r.ok) window.location.reload()
    else setError(((await r.json().catch(() => ({}))) as { error?: string }).error ?? 'Not saved.')
  }
  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 6 }}>
      <label style={{ display: 'grid', gap: 4 }}>
        <span>What was done</span>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={200}
          rows={2}
          required
        />
      </label>
      <button type="submit" disabled={busy || !note.trim()}>
        Record and close
      </button>
      {error && <span role="alert">{error}</span>}
    </form>
  )
}
