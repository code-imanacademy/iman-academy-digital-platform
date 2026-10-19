// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-19T09:00Z | Version: 1
// The image-check worklist on its admin screen (F-020, SCR-108, A-061; D-086, D-089): each waiting
// image with its thumbnail, what is missing, where it is used, and the three answers side by side.
// It shows what GET /api/media-worklist returns and saves through PATCH /api/media/:id, so the
// media collection's guard still decides who may answer "Shows a student" and audits the answer;
// a disabled field here is a convenience, not the control. After a save the page reloads from the
// server, so an image that became public leaves the list.
'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import type { StaffWorklist, StaffWorklistRow } from '../media-worklist-staff'

interface Draft {
  alt: string
  decorative: boolean
  showsStudent: string
  consentReference: string
}

const draftOf = (r: StaffWorklistRow): Draft => ({
  alt: r.alt ?? '',
  decorative: r.decorative,
  showsStudent: r.showsStudent,
  consentReference: r.consentReference ?? '',
})

const box: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'minmax(120px, 180px) 1fr',
  gap: 16,
  padding: 16,
  marginBottom: 16,
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: 8,
}
const field: React.CSSProperties = { display: 'block', marginBottom: 12 }
const input: React.CSSProperties = { display: 'block', width: '100%', maxWidth: 560, marginTop: 4 }
const muted: React.CSSProperties = { opacity: 0.75 }

/** "pages/12 Home" becomes the item's admin address. */
const hrefOf = (use: string) => `/admin/collections/${use.split(' ')[0]}`

async function errorOf(r: Response) {
  const body = await r.json().catch(() => null)
  return body?.errors?.[0]?.message ?? body?.error ?? `The server answered ${r.status}.`
}

function Row({
  row,
  onSaved,
}: {
  row: StaffWorklistRow
  onSaved: (message: string) => Promise<void>
}) {
  const [draft, setDraft] = useState<Draft>(() => draftOf(row))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const start = draftOf(row)
  const id = `img-${row.mediaId}`

  const changed: Partial<Draft> = {}
  if (draft.alt.trim() !== start.alt) changed.alt = draft.alt
  if (draft.decorative !== start.decorative) changed.decorative = draft.decorative
  if (row.canAnswer && draft.showsStudent !== start.showsStudent)
    changed.showsStudent = draft.showsStudent
  if (row.canAnswer && draft.consentReference.trim() !== start.consentReference)
    changed.consentReference = draft.consentReference

  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (!Object.keys(changed).length) return
    setSaving(true)
    setError(null)
    try {
      const r = await fetch(`/api/media/${row.mediaId}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(changed),
      })
      if (!r.ok) throw new Error(await errorOf(r))
      await onSaved(`Saved image ${row.order} (${row.filename}).`)
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <li style={box} aria-labelledby={`${id}-name`}>
      <div>
        {row.thumbnail ? (
          // The file name beside it names the image; the thumbnail is only for looking.
          <img src={row.thumbnail} alt="" style={{ width: '100%', height: 'auto' }} />
        ) : (
          <p style={muted}>No image file.</p>
        )}
        <p style={{ margin: '8px 0 0' }}>
          <a href={`/admin/collections/media/${row.mediaId}`}>Open the image</a>
        </p>
      </div>
      <form onSubmit={save} noValidate>
        <h2
          id={`${id}-name`}
          style={{ fontSize: '1rem', margin: '0 0 4px', wordBreak: 'break-all' }}
        >
          {row.order}. {row.filename || `Image ${row.mediaId}`}
        </h2>
        <p style={{ margin: '0 0 4px' }}>
          <strong>To do:</strong> {row.todo}
        </p>
        <p style={{ margin: '0 0 12px', ...muted }}>
          Used by {row.usedBy}: <a href={hrefOf(row.firstUse)}>{row.firstUse}</a>
          {row.usedBy > 1 && ' and others'}
          {row.site && ` · site ${row.site}`}
        </p>
        {row.issue === 'missing' ? null : (
          <>
            <label style={field} htmlFor={`${id}-alt`}>
              Alternative text
              <textarea
                id={`${id}-alt`}
                rows={2}
                maxLength={200}
                value={draft.alt}
                disabled={!row.canDescribe || draft.decorative}
                onChange={(e) => setDraft({ ...draft, alt: e.target.value })}
                style={input}
                aria-describedby={`${id}-alt-help`}
              />
              <span id={`${id}-alt-help`} style={{ fontSize: '0.85em', ...muted }}>
                What the image shows, for people who cannot see it. Never a child&rsquo;s name.
              </span>
            </label>
            <label style={field}>
              <input
                type="checkbox"
                checked={draft.decorative}
                disabled={!row.canDescribe}
                onChange={(e) => setDraft({ ...draft, decorative: e.target.checked })}
              />{' '}
              Decorative only (screen readers skip it)
            </label>
            <label style={field} htmlFor={`${id}-student`}>
              Shows a student
              <select
                id={`${id}-student`}
                value={draft.showsStudent}
                disabled={!row.canAnswer}
                onChange={(e) => setDraft({ ...draft, showsStudent: e.target.value })}
                style={{ ...input, maxWidth: 240 }}
                aria-describedby={row.canAnswer ? undefined : `${id}-student-help`}
              >
                <option value="unchecked">Not checked yet</option>
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
              {!row.canAnswer && (
                <span id={`${id}-student-help`} style={{ fontSize: '0.85em', ...muted }}>
                  Only a publisher of this site answers this.
                </span>
              )}
            </label>
            {draft.showsStudent === 'yes' && (
              <label style={field} htmlFor={`${id}-consent`}>
                Consent reference
                <input
                  id={`${id}-consent`}
                  type="text"
                  maxLength={120}
                  value={draft.consentReference}
                  disabled={!row.canAnswer}
                  onChange={(e) => setDraft({ ...draft, consentReference: e.target.value })}
                  style={input}
                  aria-describedby={`${id}-consent-help`}
                />
                <span id={`${id}-consent-help`} style={{ fontSize: '0.85em', ...muted }}>
                  The consent form version and date, such as &ldquo;Photo consent v2,
                  2026-09-01&rdquo;. Never a name.
                </span>
              </label>
            )}
            <button
              type="submit"
              className="btn btn--style-primary btn--size-small"
              disabled={saving || !Object.keys(changed).length}
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
            {error && (
              <p role="alert" style={{ color: 'var(--theme-error-500)', margin: '8px 0 0' }}>
                {error}
              </p>
            )}
          </>
        )}
      </form>
    </li>
  )
}

export function MediaWorklist() {
  const [list, setList] = useState<StaffWorklist | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState('')
  const [offset, setOffset] = useState(0)
  const [first, setFirst] = useState('')
  const [firstInput, setFirstInput] = useState('')
  const top = useRef<HTMLHeadingElement>(null)

  const load = useCallback(
    async (at: number) => {
      const q = new URLSearchParams({ offset: String(at), first })
      const r = await fetch(`/api/media-worklist?${q}`, { credentials: 'include' })
      if (!r.ok) throw new Error(await errorOf(r))
      const next: StaffWorklist = await r.json()
      // The last image of the last page went public: step back a page.
      if (next.rows.length === 0 && at > 0 && next.total > 0)
        return load(Math.max(0, at - next.limit))
      setOffset(at)
      setList(next)
      setError(null)
    },
    [first],
  )

  useEffect(() => {
    load(0).catch((e: Error) => setError(e.message))
  }, [load])

  const go = (at: number) => {
    setStatus('')
    load(at)
      .then(() => top.current?.focus())
      .catch((e: Error) => setError(e.message))
  }

  const saved = async (message: string) => {
    await load(offset)
    setStatus(message)
  }

  const c = list?.counts
  const waiting = c && Object.values(c.usedNotReady).reduce((a, b) => a + b, 0)
  const from = list ? list.offset + 1 : 0
  const to = list ? list.offset + list.rows.length : 0

  return (
    <section aria-labelledby="worklist-heading">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          setStatus('')
          setFirst(firstInput.trim())
        }}
        style={{ marginBottom: 16 }}
      >
        <label htmlFor="worklist-first">
          Pages to check straight after the home page (their slugs, separated by commas)
        </label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
          <input
            id="worklist-first"
            type="text"
            value={firstInput}
            placeholder="admissions, about"
            onChange={(e) => setFirstInput(e.target.value)}
            style={{ ...input, marginTop: 0, maxWidth: 360 }}
          />
          <button
            type="submit"
            className="btn btn--style-secondary btn--size-small"
            style={{ margin: 0 }}
          >
            Reorder
          </button>
        </div>
      </form>

      <h2 id="worklist-heading" ref={top} tabIndex={-1} style={{ fontSize: '1.15rem' }}>
        {list ? `Waiting: ${list.total} images` : 'Waiting images'}
      </h2>
      <p role="status" aria-live="polite" style={{ minHeight: '1.5em', margin: '0 0 8px' }}>
        {status}
      </p>
      {error && <p role="alert">{error}</p>}
      {!list && !error && <p>Loading…</p>}
      {c && (
        <p style={muted}>
          Of the {c.used} images in use on the sites you can edit, {c.usedReady} are public and{' '}
          {waiting} are waiting: {c.usedNotReady['no-alt']} need alternative text and the answer,{' '}
          {c.usedNotReady['not-checked']} need only the answer, {c.usedNotReady['no-consent']} need
          a consent reference, {c.usedNotReady.missing} point at an image that no longer exists. The{' '}
          {c.unused} images nothing uses are not listed.
        </p>
      )}
      {list && list.total === 0 && <p>Nothing is waiting. Every image in use is public.</p>}
      {list && list.total > 0 && (
        <>
          <p>
            Showing {from} to {to} of {list.total}.
          </p>
          <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {list.rows.map((row) => (
              <Row
                key={`${row.mediaId}:${row.alt}:${row.showsStudent}:${row.consentReference}:${row.decorative}`}
                row={row}
                onSaved={saved}
              />
            ))}
          </ol>
          <nav aria-label="Worklist pages" style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn--style-secondary btn--size-small"
              disabled={list.offset === 0}
              onClick={() => go(Math.max(0, list.offset - list.limit))}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn btn--style-secondary btn--size-small"
              disabled={to >= list.total}
              onClick={() => go(list.offset + list.limit)}
            >
              Next
            </button>
          </nav>
        </>
      )}
    </section>
  )
}
