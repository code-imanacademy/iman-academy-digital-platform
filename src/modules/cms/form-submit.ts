// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-05T10:00Z | Version: 1
// Accepting a public form submission (F-028, R-088, R-054, AC-038, AC-039, D-092). In order: the
// form must be open on the request's site; a submission that trips a bot trap is answered like a
// success and nothing is stored; the values are validated against the form's own fields; then, in
// one transaction, the source's submissions in the last hour are counted against the configured
// limit, the submission is stored, and the mailbox's notification is queued in the outbox. The
// enquiry exists before any email is attempted, and the two are kept or lost together. Nothing a
// visitor typed is logged or put in the email.
import {
  commitTransaction,
  createLocalReq,
  initTransaction,
  killTransaction,
  type Payload,
} from 'payload'

import { getConfig } from '../config/service'
import { enqueueEmail } from '../notify/outbox'
import { getEnv } from '../system/env'
import { adminLink } from '../workflow/notifications'
import { lockItem } from '../workflow/service'
import { checkTraps, RATE_WINDOW_MS, sourceAddress, sourceHash } from './form-guard'
import { HONEYPOT_FIELD, validateValues, type FieldErrors, type FormFieldDefinition } from './forms'
import { siteForHost } from './site'

export type SubmitResult =
  | { status: 200; body: { ok: true; confirmation: string } }
  | { status: 400; body: { ok: false; errors: FieldErrors } }
  | { status: 404 | 429; body: { ok: false; error: string } }

export const NOT_TAKING = 'This form is not taking submissions. Reload the page and try again.'
export const TOO_MANY =
  'We have received several messages from you in the last hour. Please try again later, or call us.'

interface Body {
  formId?: unknown
  token?: unknown
  values?: unknown
  [HONEYPOT_FIELD]?: unknown
}

export async function submitForm(
  payload: Payload,
  input: { headers: { get(name: string): string | null }; body: unknown; now?: Date },
): Promise<SubmitResult> {
  const now = input.now ?? new Date()
  const body = (input.body && typeof input.body === 'object' ? input.body : {}) as Body
  const formId =
    typeof body.formId === 'number' || typeof body.formId === 'string' ? body.formId : null
  if (formId == null || !/^\d+$/.test(String(formId)))
    return { status: 404, body: { ok: false, error: NOT_TAKING } }

  const site = await siteForHost(payload, input.headers.get('host'))
  if (!site) return { status: 404, body: { ok: false, error: NOT_TAKING } }
  const found = await payload.find({
    collection: 'forms',
    where: {
      and: [
        { id: { equals: Number(formId) } },
        { site: { equals: site.id } },
        { status: { equals: 'open' } },
      ],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const form = found.docs[0]
  if (!form) return { status: 404, body: { ok: false, error: NOT_TAKING } }
  const accepted = {
    status: 200 as const,
    body: { ok: true as const, confirmation: form.confirmation },
  }

  const env = getEnv()
  const secret = env.PAYLOAD_SECRET
  const trap = checkTraps(
    secret,
    { formId: form.id, token: body.token, honeypot: body[HONEYPOT_FIELD] },
    now.getTime(),
  )
  // A bot learns nothing: the same answer as a person, and nothing stored or sent (D-092).
  if (!trap.ok) return accepted

  const fields = (form.formFields ?? []) as FormFieldDefinition[]
  const checked = validateValues(fields, body.values)
  if (!checked.ok) return { status: 400, body: { ok: false, errors: checked.errors } }

  const hash = sourceHash(secret, sourceAddress(input.headers, env.IADP_CLIENT_IP_HEADER))
  const limit = await getConfig(payload, 'forms.rate-limit-per-hour', { site: site.id })

  const req = await createLocalReq({}, payload)
  const shouldCommit = await initTransaction(req)
  try {
    // Submissions from one source take turns, so two at once cannot both slip under the limit.
    await lockItem(req, 'form-source', hash)
    const recent = await payload.count({
      collection: 'form-submissions',
      where: {
        and: [
          { site: { equals: site.id } },
          { sourceHash: { equals: hash } },
          { createdAt: { greater_than: new Date(now.getTime() - RATE_WINDOW_MS).toISOString() } },
        ],
      },
      overrideAccess: true,
      req,
    })
    if (recent.totalDocs >= limit) {
      await killTransaction(req)
      return { status: 429, body: { ok: false, error: TOO_MANY } }
    }
    const doc = await payload.create({
      collection: 'form-submissions',
      data: {
        formTitle: form.title,
        answers: fields.map((f) => ({
          label: f.label,
          name: f.name,
          value: checked.values[f.name],
        })),
        status: 'new',
        form: form.id,
        site: site.id,
        noticeVersion: form.noticeVersion ?? 1,
        sourceHash: hash,
      },
      overrideAccess: true,
      req,
    })
    await enqueueEmail(req, {
      to: form.mailbox,
      template: 'forms.submission-received',
      data: { form: form.title, site: site.name, link: adminLink('form-submissions', doc.id) },
      idempotencyKey: `forms.submission-received:${doc.id}`,
    })
    if (shouldCommit) await commitTransaction(req)
    return accepted
  } catch (error) {
    await killTransaction(req)
    throw error
  }
}
