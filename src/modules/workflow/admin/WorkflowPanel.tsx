// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T15:15Z | Version: 1
// The workflow panel of the admin panel (F-024). It stands where Payload's Publish button was: it
// shows the item's workflow state, the steps this person may take (decided on the server by the
// workflow engine), a comment box for returns, and the item's history (AC-033). It never decides
// anything itself: every step is checked again by the server when it is taken.
'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

interface Status {
  state: string
  stateLabel: string
  orphaned: boolean
  requiredApprovals: number
  transitions: Array<{ key: string; label: string; requiresComment: boolean }>
  history: Array<{
    occurredAt: string
    transition: string
    from: string
    to: string
    comment: string | null
  }>
}

const box: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  padding: 12,
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: 8,
  minWidth: 260,
}

export function WorkflowPanel() {
  const pathname = usePathname()
  const router = useRouter()
  const match = pathname?.match(/\/collections\/([^/]+)\/([^/]+)$/)
  const collection = match?.[1]
  const id = match?.[2] && match[2] !== 'create' ? match[2] : null
  const [status, setStatus] = useState<Status | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    if (!id || !collection) return
    const response = await fetch(`/api/${collection}/${id}/workflow`, {
      credentials: 'same-origin',
    })
    if (response.ok) setStatus((await response.json()) as Status)
    else setError('The workflow could not be loaded.')
  }, [collection, id])

  useEffect(() => {
    void load()
  }, [load])

  if (!id)
    return <p style={{ margin: 0 }}>Save the draft first; then it can be submitted for review.</p>
  if (error && !status) return <p role="alert">{error}</p>
  if (!status) return <p style={{ margin: 0 }}>Loading the workflow…</p>

  async function take(key: string) {
    setBusy(true)
    setError(null)
    const response = await fetch(`/api/${collection}/${id}/workflow`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ transition: key, comment: comment || null }),
    })
    setBusy(false)
    if (!response.ok) {
      setError(((await response.json()) as { error?: string }).error ?? 'That step was refused.')
      return
    }
    setComment('')
    await load()
    router.refresh()
  }

  return (
    <div style={box}>
      <strong>Workflow: {status.stateLabel}</strong>
      {status.orphaned && (
        <p role="alert" style={{ margin: 0 }}>
          This state no longer exists in the workflow. An administrator must move this item.
        </p>
      )}
      {status.transitions.length > 0 ? (
        <>
          {status.transitions.some((t) => t.requiresComment) && (
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              Comment (needed to return)
              <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} />
            </label>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {status.transitions.map((t) => (
              <button
                key={t.key}
                type="button"
                className="btn btn--style-primary btn--size-small"
                disabled={busy || (t.requiresComment && !comment.trim())}
                onClick={() => take(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <p style={{ margin: 0 }}>No workflow step is available to you now.</p>
      )}
      {error && <p role="alert">{error}</p>}
      {status.history.length > 0 && (
        <details>
          <summary>History ({status.history.length})</summary>
          <ol style={{ paddingLeft: 18, margin: 0 }}>
            {status.history.map((h, i) => (
              <li key={i}>
                {new Date(h.occurredAt).toLocaleString()}: {h.transition} ({h.from} to {h.to})
                {h.comment ? `: "${h.comment}"` : ''}
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  )
}
