// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T15:15Z | Version: 3 (2026-10-01T12:05Z: images that will not show yet, D-089)
// The workflow panel of the admin panel (F-024). It stands where Payload's Publish button was: it
// shows the item's workflow state, the steps this person may take (decided on the server by the
// workflow engine), a comment box for returns, the item's history (AC-033), and its scheduled
// publish and unpublish times (F-025). It never decides anything itself: every step is checked
// again by the server when it is taken, and a scheduled step again when it runs (D-038).
'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

interface Status {
  state: string
  stateLabel: string
  isPublic: boolean
  orphaned: boolean
  requiredApprovals: number
  /** Images this version uses that the public will not see yet (D-089). */
  imagesNotShown?: Array<{ id: number | string; issue: string }>
  transitions: Array<{ key: string; label: string; requiresComment: boolean }>
  history: Array<{
    occurredAt: string
    transition: string
    from: string
    to: string
    comment: string | null
  }>
}

interface Schedules {
  canSchedulePublish: boolean
  canScheduleUnpublish: boolean
  schedules: Array<{
    id: number | string
    direction: 'publish' | 'unpublish'
    runAt: string
    status: string
    outcome: string | null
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
  const [schedules, setSchedules] = useState<Schedules | null>(null)

  const load = useCallback(async () => {
    if (!id || !collection) return
    const response = await fetch(`/api/${collection}/${id}/workflow`, {
      credentials: 'same-origin',
    })
    if (response.ok) setStatus((await response.json()) as Status)
    else setError('The workflow could not be loaded.')
    const planned = await fetch(`/api/${collection}/${id}/schedule`, {
      credentials: 'same-origin',
    })
    // A collection without scheduling simply shows no schedule section.
    setSchedules(planned.ok ? ((await planned.json()) as Schedules) : null)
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
      {status.isPublic && status.state !== 'published' && (
        <p style={{ margin: 0 }}>The last published version is still public.</p>
      )}
      {(status.imagesNotShown?.length ?? 0) > 0 && (
        <p style={{ margin: 0 }}>
          {status.imagesNotShown!.length === 1
            ? '1 image'
            : `${status.imagesNotShown!.length} images`}{' '}
          on this item will not show on the public site yet (
          {status.imagesNotShown!.length === 1 ? 'image' : 'images'}{' '}
          {status.imagesNotShown!.map((i) => i.id).join(', ')}). Each appears by itself once it has
          alternative text and a publisher has answered &quot;Shows a student&quot; in the media
          library.
        </p>
      )}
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
      {schedules && collection && (
        <ScheduleSection collection={collection} id={id} data={schedules} onChange={load} />
      )}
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

const STATUS_TEXT: Record<string, string> = {
  pending: 'scheduled',
  refused: 'did not happen',
  failed: 'failed',
}

/** The item's scheduled publish and unpublish times (F-025). Times are entered in local time. */
function ScheduleSection({
  collection,
  id,
  data,
  onChange,
}: {
  collection: string
  id: string
  data: Schedules
  onChange: () => Promise<void>
}) {
  const [direction, setDirection] = useState<'publish' | 'unpublish'>(
    data.canSchedulePublish ? 'publish' : 'unpublish',
  )
  const [when, setWhen] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const canSchedule = data.canSchedulePublish || data.canScheduleUnpublish
  if (!canSchedule && data.schedules.length === 0) return null

  async function send(url: string, body?: unknown) {
    setBusy(true)
    setError(null)
    const response = await fetch(url, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    })
    setBusy(false)
    if (!response.ok) {
      setError(((await response.json()) as { error?: string }).error ?? 'That was refused.')
      return
    }
    setWhen('')
    await onChange()
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <strong>Schedule</strong>
      {data.schedules.length > 0 && (
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          {data.schedules.map((s) => (
            <li key={s.id}>
              {s.direction === 'publish' ? 'Publish' : 'Unpublish'} at{' '}
              {new Date(s.runAt).toLocaleString()}: {STATUS_TEXT[s.status] ?? s.status}
              {s.outcome && s.status !== 'pending' ? ` (${s.outcome})` : ''}{' '}
              {s.status === 'pending' && canSchedule && (
                <button
                  type="button"
                  className="btn btn--style-secondary btn--size-small"
                  disabled={busy}
                  onClick={() => send(`/api/publish-schedules/${s.id}/cancel`)}
                >
                  Cancel
                </button>
              )}
              {s.status !== 'pending' && data.canSchedulePublish && (
                <button
                  type="button"
                  className="btn btn--style-secondary btn--size-small"
                  disabled={busy}
                  onClick={() => send(`/api/publish-schedules/${s.id}/dismiss`)}
                >
                  Dismiss
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {canSchedule && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'end' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            Step
            <select
              value={direction}
              onChange={(e) => setDirection(e.target.value as 'publish' | 'unpublish')}
            >
              {data.canSchedulePublish && <option value="publish">Publish</option>}
              {data.canScheduleUnpublish && <option value="unpublish">Unpublish</option>}
            </select>
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            At (your local time)
            <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
          </label>
          <button
            type="button"
            className="btn btn--style-primary btn--size-small"
            disabled={busy || !when}
            onClick={() =>
              send(`/api/${collection}/${id}/schedule`, {
                direction,
                runAt: new Date(when).toISOString(),
              })
            }
          >
            Schedule
          </button>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  )
}
