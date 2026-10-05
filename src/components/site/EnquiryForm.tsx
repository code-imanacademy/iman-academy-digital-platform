// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-05T10:20Z | Version: 1
// A public form on a page (F-028, SCR-022, D-092). It checks the values with the same rules the
// server uses (src/modules/cms/forms.ts), sends them to /api/submit-form, and shows the form's
// confirmation in place once they are accepted. Errors are tied to their fields and announced; the
// privacy notice is shown before the button. Design tokens only (AC-009).
'use client'

import { useRef, useState, type FormEvent } from 'react'

import {
  HONEYPOT_FIELD,
  maxLengthOf,
  validateValues,
  type FieldErrors,
  type FormFieldDefinition,
} from '../../modules/cms/forms'

export interface PublicForm {
  id: number
  title: string
  intro?: string | null
  fields: FormFieldDefinition[]
  privacyNotice: string
  token: string
}

const inputClass =
  'rounded-sm border border-border bg-background px-3 py-2 text-body text-foreground focus:outline-2 focus:outline-offset-2 focus:outline-ring aria-invalid:border-destructive'

const autoComplete: Partial<Record<string, string>> = {
  name: 'name',
  email: 'email',
  phone: 'tel',
  telephone: 'tel',
}

const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

export function EnquiryForm({ form }: { form: PublicForm }) {
  const [errors, setErrors] = useState<FieldErrors>({})
  const [problem, setProblem] = useState<string | null>(null)
  const [confirmation, setConfirmation] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const done = useRef<HTMLDivElement>(null)
  const headingId = `form-${form.id}-heading`

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const values: Record<string, string> = {}
    for (const f of form.fields) values[f.name] = String(data.get(f.name) ?? '')
    const checked = validateValues(form.fields, values)
    setProblem(null)
    if (!checked.ok) {
      setErrors(checked.errors)
      const first = form.fields.find((f) => checked.errors[f.name])
      if (first) document.getElementById(`form-${form.id}-${first.name}`)?.focus()
      return
    }
    setErrors({})
    setBusy(true)
    try {
      const response = await fetch('/api/submit-form', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          formId: form.id,
          token: form.token,
          values: checked.values,
          [HONEYPOT_FIELD]: String(data.get(HONEYPOT_FIELD) ?? ''),
        }),
      })
      const result = (await response.json().catch(() => null)) as {
        confirmation?: string
        errors?: FieldErrors
        error?: string
      } | null
      if (response.ok && result?.confirmation) {
        setConfirmation(result.confirmation)
        requestAnimationFrame(() => done.current?.focus())
      } else if (response.status === 400 && result?.errors) {
        setErrors(result.errors)
        setProblem(result.errors.form ?? 'Some answers need another look.')
      } else {
        setProblem(result?.error ?? 'Your message could not be sent. Please try again.')
      }
    } catch {
      setProblem('Your message could not be sent. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  if (confirmation) {
    return (
      <div
        ref={done}
        tabIndex={-1}
        role="status"
        className="max-w-2xl rounded-sm border border-border bg-muted p-6 focus:outline-2 focus:outline-offset-2 focus:outline-ring"
      >
        <h2 className="text-h3 font-bold text-primary">Message sent</h2>
        {paragraphs(confirmation).map((p, i) => (
          <p key={i} className="mt-2">
            {p}
          </p>
        ))}
      </div>
    )
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-labelledby={headingId}
      className="flex max-w-2xl flex-col gap-5"
    >
      <h2 id={headingId} className="text-h2 font-bold text-primary">
        {form.title}
      </h2>
      {form.intro && paragraphs(form.intro).map((p, i) => <p key={i}>{p}</p>)}
      {form.fields.map((f) => {
        const id = `form-${form.id}-${f.name}`
        const error = errors[f.name]
        const common = {
          id,
          name: f.name,
          maxLength: maxLengthOf(f),
          required: Boolean(f.required),
          'aria-invalid': error ? true : undefined,
          'aria-describedby': error ? `${id}-error` : undefined,
          className: inputClass,
        }
        return (
          <div key={f.name} className="flex flex-col gap-1">
            <label htmlFor={id} className="font-medium">
              {f.label}
              {f.required ? (
                <span aria-hidden="true" className="text-destructive">
                  {' '}
                  *
                </span>
              ) : (
                <span className="text-small font-normal text-muted-foreground"> (optional)</span>
              )}
            </label>
            {f.type === 'textarea' ? (
              <textarea rows={6} {...common} />
            ) : (
              <input
                type={f.type}
                autoComplete={f.type === 'email' ? 'email' : (autoComplete[f.name] ?? 'off')}
                inputMode={f.type === 'tel' ? 'tel' : undefined}
                {...common}
              />
            )}
            {error && (
              <p id={`${id}-error`} className="text-small text-destructive">
                {error}
              </p>
            )}
          </div>
        )
      })}
      {/* People never see or fill this; a bot that fills every field gives itself away (D-092). */}
      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label htmlFor={`form-${form.id}-${HONEYPOT_FIELD}`}>Leave this empty</label>
        <input
          id={`form-${form.id}-${HONEYPOT_FIELD}`}
          name={HONEYPOT_FIELD}
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <div className="text-small text-muted-foreground">
        <h3 className="font-semibold text-foreground">How we use your details</h3>
        {paragraphs(form.privacyNotice).map((p, i) => (
          <p key={i} className="mt-1">
            {p}
          </p>
        ))}
      </div>
      {problem && (
        <p role="alert" className="rounded-sm border border-destructive p-3 text-destructive">
          {problem}
        </p>
      )}
      <div>
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground hover:bg-surface-dark focus:outline-2 focus:outline-offset-2 focus:outline-ring disabled:opacity-60"
        >
          {busy ? 'Sending…' : 'Send'}
        </button>
      </div>
    </form>
  )
}
