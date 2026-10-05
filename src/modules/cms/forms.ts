// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-05T09:00Z | Version: 2 (2026-10-05: a missing required field gets its plain message)
// Public forms (F-028, R-088, D-092): the rules shared by the browser and the server. A form's
// fields are data that staff configure; this turns them into one Zod schema, so the browser and
// the server validate with the same rules (D-002). Pure and browser-safe: the bot traps and the
// source hash, which need the server's secret, are in form-guard.ts.
import { z } from 'zod'

export const FIELD_TYPES = ['text', 'email', 'tel', 'textarea'] as const
export type FieldType = (typeof FIELD_TYPES)[number]

export interface FormFieldDefinition {
  name: string
  label: string
  type: FieldType
  required?: boolean | null
  maxLength?: number | null
}

/** A field's name: lower case letters, digits and hyphens, starting with a letter. */
export const FIELD_NAME = /^[a-z][a-z0-9-]{0,39}$/

/** The longest value any field accepts, whatever a form says. */
export const MAX_FIELD_LENGTH = 5000
const DEFAULT_MAX: Record<FieldType, number> = { text: 200, email: 254, tel: 40, textarea: 5000 }

export const maxLengthOf = (field: FormFieldDefinition) =>
  Math.min(field.maxLength ?? DEFAULT_MAX[field.type], MAX_FIELD_LENGTH)

/** Telephone numbers: digits, spaces and + ( ) - only, with at least 7 digits. */
const TEL = /^[+()\-\s\d]+$/

function fieldSchema(field: FormFieldDefinition) {
  const max = maxLengthOf(field)
  const label = field.label
  let text = z
    .string({ error: `Enter ${label.toLowerCase()}.` })
    .trim()
    .max(max, `Use at most ${max} characters.`)
  if (field.type === 'email') {
    const email = z.email()
    text = text.refine(
      (v) => email.safeParse(v).success,
      'Enter an email address, such as name@example.com.',
    )
  } else if (field.type === 'tel') {
    text = text.refine(
      (v) => TEL.test(v) && (v.match(/\d/g)?.length ?? 0) >= 7,
      'Enter a telephone number, such as 071 999 2020.',
    )
  }
  // A required field left out of the request entirely reads like one left empty (staging check of
  // 2026-10-05: it said "Invalid input").
  if (field.required)
    return z
      .string({ error: `Enter ${label.toLowerCase()}.` })
      .trim()
      .min(1, `Enter ${label.toLowerCase()}.`)
      .pipe(text)
  // An optional field left empty is stored as empty, not checked against its type.
  return z
    .string({ error: `Enter ${label.toLowerCase()} as text.` })
    .optional()
    .transform((v) => (v ?? '').trim())
    .superRefine((v, ctx) => {
      if (v === '') return
      const checked = text.safeParse(v)
      if (!checked.success)
        ctx.addIssue({ code: 'custom', message: checked.error.issues[0]?.message ?? 'Check this.' })
    })
}

/**
 * The schema of a form's values: exactly its own fields, each a string. Any other key is refused
 * (strict), so a submission can never store more than the form asks for.
 */
export function valuesSchema(fields: readonly FormFieldDefinition[]) {
  const shape: Record<string, z.ZodType> = {}
  for (const f of fields) shape[f.name] = fieldSchema(f)
  return z.strictObject(shape)
}

export type FieldErrors = Record<string, string>

/** The hidden field's name. Browsers do not autofill it, and it is hidden from people (D-092). */
export const HONEYPOT_FIELD = 'website-address'

/** Validates values against a form's fields: the cleaned values, or a message per field. */
export function validateValues(
  fields: readonly FormFieldDefinition[],
  values: unknown,
): { ok: true; values: Record<string, string> } | { ok: false; errors: FieldErrors } {
  const result = valuesSchema(fields).safeParse(values ?? {})
  if (result.success) {
    const cleaned: Record<string, string> = {}
    for (const f of fields) cleaned[f.name] = String(result.data[f.name] ?? '')
    return { ok: true, values: cleaned }
  }
  const errors: FieldErrors = {}
  for (const issue of result.error.issues) {
    const key = issue.path[0] != null ? String(issue.path[0]) : 'form'
    if (issue.code === 'unrecognized_keys') {
      errors.form = 'The form was sent with fields it does not have. Reload the page and try again.'
    } else {
      errors[key] ??= issue.message
    }
  }
  return { ok: false, errors }
}
