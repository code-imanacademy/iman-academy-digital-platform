// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T19:00Z | Version: 3 (2026-10-05: new enquiries, F-028)
// The work queue on the admin dashboard (F-026, AC-036, AC-033): drafts waiting for this person's
// review, their own drafts returned with a comment, and, for publishers, scheduled steps that did
// not happen, until a publisher dismisses them in the item's workflow panel (F-025, R-052). It only shows what the server says
// (GET /api/work-queue); every step is still taken, and checked, in the item's workflow panel.
'use client'

import { useEffect, useState } from 'react'

interface Item {
  collection: string
  id: number | string
  title: string
  since: string
  comment?: string
}

const box: React.CSSProperties = {
  padding: 16,
  margin: '24px 0',
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: 8,
}

const when = (iso: string) => (iso ? new Date(iso).toLocaleString() : '')

function List({ items, empty }: { items: Item[]; empty: string }) {
  if (items.length === 0) return <p style={{ opacity: 0.7 }}>{empty}</p>
  return (
    <ul style={{ margin: 0, paddingLeft: 20 }}>
      {items.map((i) => (
        <li key={`${i.collection}:${i.id}`} style={{ marginBottom: 8 }}>
          <a href={`/admin/collections/${i.collection}/${i.id}`}>{i.title}</a>{' '}
          <span style={{ opacity: 0.7 }}>since {when(i.since)}</span>
          {i.comment && <p style={{ margin: '4px 0 0' }}>Comment: {i.comment}</p>}
        </li>
      ))}
    </ul>
  )
}

export function WorkQueue() {
  const [queue, setQueue] = useState<{
    toReview: Item[]
    returned: Item[]
    failedSchedules?: Item[]
    enquiries?: Item[]
  } | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/work-queue', { credentials: 'include' })
      .then(async (r) => {
        if (!r.ok) throw new Error((await r.json().catch(() => null))?.error ?? 'Not available.')
        setQueue(await r.json())
      })
      .catch((e: Error) => setError(e.message))
  }, [])

  return (
    <section style={box} aria-labelledby="work-queue-heading">
      <h2 id="work-queue-heading" style={{ marginTop: 0 }}>
        Your work queue
      </h2>
      {error && <p role="alert">{error}</p>}
      {!queue && !error && <p>Loading…</p>}
      {queue && (
        <>
          <h3>Waiting for your review ({queue.toReview.length})</h3>
          <List items={queue.toReview} empty="Nothing is waiting for your review." />
          <h3>Returned to you ({queue.returned.length})</h3>
          <List items={queue.returned} empty="None of your drafts has been returned." />
          {(queue.enquiries?.length ?? 0) > 0 && (
            <>
              <h3>New enquiries ({queue.enquiries!.length})</h3>
              <List items={queue.enquiries!} empty="" />
            </>
          )}
          {(queue.failedSchedules?.length ?? 0) > 0 && (
            <>
              <h3>Scheduled steps that did not happen ({queue.failedSchedules!.length})</h3>
              <List items={queue.failedSchedules!} empty="" />
            </>
          )}
        </>
      )}
    </section>
  )
}
