// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-05T11:10Z | Version: 1
// Integration tests of public forms against the test database (F-028: R-088, R-054, D-092; AC-039
// in full and the service half of AC-038). A submission is stored with the notice version shown,
// queued to the form's mailbox with no personal data, and listed in the work queue of the role the
// form names; a source over the configured limit is refused without anything stored while another
// source goes through; bots and bad values store nothing; only enquiry handlers of the site read
// enquiries, and they change nothing but the handling state. Synthetic accounts and values (R-041).
import { randomUUID } from 'node:crypto'

import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { renderToken } from '../../src/modules/cms/form-guard'
import { HONEYPOT_FIELD } from '../../src/modules/cms/forms'
import { getEnv } from '../../src/modules/system/env'

// As behind the production proxy, which sets X-Real-IP on every request, so each test's address is
// its own source. Without it every request is one source (form-guard.test in forms.test.ts).
process.env.IADP_CLIENT_IP_HEADER = 'x-real-ip'

let payload: Payload
let submitForm: typeof import('../../src/modules/cms/form-submit').submitForm
let newEnquiriesFor: typeof import('../../src/modules/cms/enquiries').newEnquiriesFor

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  submitForm = (await import('../../src/modules/cms/form-submit')).submitForm
  newEnquiriesFor = (await import('../../src/modules/cms/enquiries')).newEnquiriesFor
})

afterAll(async () => {
  await payload?.destroy()
})

const one = async (collection: 'roles' | 'sites', key: string) =>
  (
    await payload.find({
      collection,
      where: { key: { equals: key } },
      limit: 1,
      overrideAccess: true,
    })
  ).docs[0]!

async function staff(roleKey: string, siteKey?: string) {
  const site = siteKey ? (await one('sites', siteKey)).id : null
  const doc = await payload.create({
    collection: 'users',
    data: {
      email: `forms-${randomUUID()}@example.test`,
      name: 'Synthetic Staff',
      signInMethod: 'google',
      status: 'active',
      roles: [{ role: (await one('roles', roleKey)).id, site }],
    },
    overrideAccess: true,
  })
  const user = await payload.findByID({
    collection: 'users',
    id: doc.id,
    depth: 1,
    overrideAccess: true,
  })
  return { ...user, collection: 'users' as const }
}

const FIELDS = [
  { label: 'Your name', name: 'name', type: 'text' as const, required: true },
  { label: 'Email', name: 'email', type: 'email' as const, required: true },
  { label: 'Subject', name: 'subject', type: 'text' as const },
  { label: 'Message', name: 'message', type: 'textarea' as const, required: true },
]

async function makeForm(overrides: Record<string, unknown> = {}) {
  return payload.create({
    collection: 'forms',
    data: {
      title: 'Contact and enquiry',
      key: `t-${randomUUID().slice(0, 8)}`,
      status: 'open',
      site: (await one('sites', 'main')).id,
      formFields: FIELDS,
      confirmation: 'Thank you. We will reply soon.',
      privacyNotice: 'Synthetic notice for tests.',
      handlerRole: (await one('roles', 'enquiry-handler')).id,
      mailbox: 'enquiries@example.test',
      ...overrides,
    },
    overrideAccess: true,
  })
}

/** A request as a visitor's browser sends it, from one address, after a person-like pause. */
function send(
  form: { id: number },
  options: { ip?: string; values?: Record<string, unknown>; honeypot?: string; shownAgo?: number },
) {
  const values = options.values ?? {
    name: 'Test Parent',
    email: 'parent@example.test',
    subject: 'Admissions',
    message: 'A synthetic enquiry.',
  }
  return submitForm(payload, {
    headers: new Headers({ host: 'localhost', 'x-real-ip': options.ip ?? '198.51.100.1' }),
    body: {
      formId: form.id,
      token: renderToken(
        getEnv().PAYLOAD_SECRET,
        form.id,
        Date.now() - (options.shownAgo ?? 10_000),
      ),
      values,
      [HONEYPOT_FIELD]: options.honeypot ?? '',
    },
  })
}

const submissionsOf = async (form: { id: number }) =>
  (
    await payload.find({
      collection: 'form-submissions',
      where: { form: { equals: form.id } },
      depth: 0,
      pagination: false,
      overrideAccess: true,
    })
  ).docs

/** A fresh address per test, so the hourly counts of tests never mix. */
const ip = () => `198.51.100.${Math.floor(Math.random() * 250) + 1}-${randomUUID().slice(0, 4)}`

describe('a submission (R-088, R-054, AC-038)', () => {
  it('is stored with the notice version and queued to the mailbox without its contents', async () => {
    const form = await makeForm()
    const result = await send(form, { ip: ip() })
    expect(result).toEqual({
      status: 200,
      body: { ok: true, confirmation: 'Thank you. We will reply soon.' },
    })
    const [stored, ...rest] = await submissionsOf(form)
    expect(rest).toHaveLength(0)
    expect(stored!.status).toBe('new')
    expect(stored!.noticeVersion).toBe(1)
    expect(stored!.answers?.map((a) => [a.name, a.value])).toEqual([
      ['name', 'Test Parent'],
      ['email', 'parent@example.test'],
      ['subject', 'Admissions'],
      ['message', 'A synthetic enquiry.'],
    ])
    expect(stored!.sourceHash).toMatch(/^[0-9a-f]{64}$/)

    const mail = (
      await payload.find({
        collection: 'outbox-messages',
        where: { idempotencyKey: { equals: `forms.submission-received:${stored!.id}` } },
        overrideAccess: true,
      })
    ).docs
    expect(mail).toHaveLength(1)
    expect(mail[0]!.recipient).toBe('enquiries@example.test')
    expect(mail[0]!.body).toContain(`/admin/collections/form-submissions/${stored!.id}`)
    for (const personal of ['Test Parent', 'parent@example.test', 'A synthetic enquiry.'])
      expect(`${mail[0]!.subject}\n${mail[0]!.body}`).not.toContain(personal)
  })

  it('records the notice version the visitor was shown after the notice changes', async () => {
    const form = await makeForm()
    const changed = await payload.update({
      collection: 'forms',
      id: form.id,
      data: { privacyNotice: 'A second synthetic notice.' },
      overrideAccess: true,
    })
    expect(changed.noticeVersion).toBe(2)
    const same = await payload.update({
      collection: 'forms',
      id: form.id,
      data: { title: 'Renamed' },
      overrideAccess: true,
    })
    expect(same.noticeVersion).toBe(2)
    await send(form, { ip: ip() })
    expect((await submissionsOf(form))[0]!.noticeVersion).toBe(2)
  })

  it('appears in the work queue of the role the form names, and nobody else’s', async () => {
    const form = await makeForm()
    await send(form, { ip: ip() })
    const [stored] = await submissionsOf(form)
    const handler = await staff('enquiry-handler')
    const elsewhere = await staff('enquiry-handler', 'trust')
    const publisher = await staff('publisher')
    expect((await newEnquiriesFor(payload, handler)).map((i) => i.id)).toContain(stored!.id)
    expect((await newEnquiriesFor(payload, elsewhere)).map((i) => i.id)).not.toContain(stored!.id)
    expect(await newEnquiriesFor(payload, publisher)).toEqual([])
  })
})

describe('the rate limit (AC-039)', () => {
  it('refuses a source over the limit without storing it, and lets another source through', async () => {
    const form = await makeForm()
    const busy = ip()
    for (let i = 0; i < 5; i++) expect((await send(form, { ip: busy })).status).toBe(200)
    const before = (await submissionsOf(form)).length
    const refused = await send(form, { ip: busy })
    expect(refused.status).toBe(429)
    expect((await submissionsOf(form)).length).toBe(before)
    expect((await send(form, { ip: ip() })).status).toBe(200)
    expect((await submissionsOf(form)).length).toBe(before + 1)
  })
})

describe('what is never stored', () => {
  it('a bot that fills the hidden field, or answers too fast, is thanked and forgotten', async () => {
    const form = await makeForm()
    expect((await send(form, { ip: ip(), honeypot: 'http://spam.test' })).status).toBe(200)
    expect((await send(form, { ip: ip(), shownAgo: 500 })).status).toBe(200)
    expect(await submissionsOf(form)).toHaveLength(0)
  })

  it('values that fail the form’s rules come back per field', async () => {
    const form = await makeForm()
    const result = await send(form, { ip: ip(), values: { name: '', email: 'nope' } })
    expect(result.status).toBe(400)
    if (result.status === 400) {
      expect(Object.keys(result.body.errors).sort()).toEqual(['email', 'message', 'name'])
    }
    const extra = await send(form, {
      ip: ip(),
      values: { name: 'A', email: 'a@example.test', message: 'Hi', role: 'admin' },
    })
    expect(extra.status).toBe(400)
    expect(await submissionsOf(form)).toHaveLength(0)
  })

  it('a closed form, or one of another site, takes nothing', async () => {
    const closed = await makeForm({ status: 'closed' })
    expect((await send(closed, { ip: ip() })).status).toBe(404)
    const trust = await makeForm({ site: (await one('sites', 'trust')).id })
    expect((await send(trust, { ip: ip() })).status).toBe(404)
    expect(await submissionsOf(closed)).toHaveLength(0)
    expect(await submissionsOf(trust)).toHaveLength(0)
  })
})

describe('the enquiry compartment', () => {
  it('only enquiry handlers of the site read enquiries; nobody creates or deletes one', async () => {
    const form = await makeForm()
    await send(form, { ip: ip() })
    const [stored] = await submissionsOf(form)
    // What a person can read: a role with no grant at all is refused outright (Forbidden).
    const read = async (user: Awaited<ReturnType<typeof staff>>) => {
      try {
        const found = await payload.find({
          collection: 'form-submissions',
          where: { id: { equals: stored!.id } },
          user,
          overrideAccess: false,
        })
        return found.docs.length
      } catch (error) {
        if ((error as Error).name === 'Forbidden') return 'forbidden'
        throw error
      }
    }
    expect(await read(await staff('enquiry-handler'))).toBe(1)
    expect(await read(await staff('enquiry-handler', 'trust'))).toBe(0)
    for (const role of ['publisher', 'content-contributor', 'system-administrator'])
      expect(await read(await staff(role))).toBe('forbidden')

    const handler = await staff('enquiry-handler')
    await expect(
      payload.create({
        collection: 'form-submissions',
        data: { ...stored!, id: undefined } as never,
        user: handler,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
    await expect(
      payload.delete({
        collection: 'form-submissions',
        id: stored!.id,
        user: handler,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })

  it('a handler marks one handled, which is audited, and cannot change what was sent', async () => {
    const form = await makeForm()
    await send(form, { ip: ip() })
    const [stored] = await submissionsOf(form)
    const handler = await staff('enquiry-handler')
    const updated = await payload.update({
      collection: 'form-submissions',
      id: stored!.id,
      data: {
        status: 'handled',
        formTitle: 'Altered',
        answers: [{ label: 'Your name', name: 'name', value: 'Altered' }],
      },
      user: handler,
      overrideAccess: false,
    })
    expect(updated.status).toBe('handled')
    expect(updated.handledAt).toBeTruthy()
    expect(updated.formTitle).toBe('Contact and enquiry')
    expect(updated.answers?.map((a) => a.value)).toEqual(stored!.answers?.map((a) => a.value))
    const events = await payload.find({
      collection: 'audit-events',
      where: {
        and: [
          { action: { equals: 'enquiry.status' } },
          { subjectId: { equals: String(stored!.id) } },
        ],
      },
      overrideAccess: true,
    })
    expect(events.docs).toHaveLength(1)
    expect(events.docs[0]!.after).toEqual({ status: 'handled' })
    expect(await newEnquiriesFor(payload, handler)).not.toContainEqual(
      expect.objectContaining({ id: stored!.id }),
    )
  })
})

describe('form definitions', () => {
  it('only form managers of the site create and change forms; the public never sees the mailbox', async () => {
    const site = (await one('sites', 'main')).id
    const data = {
      title: 'Synthetic',
      key: `t-${randomUUID().slice(0, 8)}`,
      status: 'open' as const,
      site,
      formFields: FIELDS,
      confirmation: 'Thanks.',
      privacyNotice: 'Notice.',
      handlerRole: (await one('roles', 'enquiry-handler')).id,
      mailbox: 'enquiries@example.test',
    }
    await expect(
      payload.create({
        collection: 'forms',
        data,
        user: await staff('content-contributor'),
        overrideAccess: false,
      }),
    ).rejects.toThrow()
    const created = await payload.create({
      collection: 'forms',
      data,
      user: await staff('publisher'),
      overrideAccess: false,
    })
    const audit = await payload.find({
      collection: 'audit-events',
      where: {
        and: [{ action: { equals: 'form.create' } }, { subjectId: { equals: String(created.id) } }],
      },
      overrideAccess: true,
    })
    expect(audit.docs).toHaveLength(1)

    const publicView = await payload.findByID({
      collection: 'forms',
      id: created.id,
      overrideAccess: false,
    })
    expect(publicView.title).toBe('Synthetic')
    expect(publicView.mailbox).toBeUndefined()
    expect(publicView.handlerRole).toBeUndefined()
  })

  it('refuses a duplicate key on a site, a duplicate field name and the reserved name', async () => {
    const form = await makeForm()
    await expect(makeForm({ key: form.key })).rejects.toThrow(/already has a form/)
    await expect(
      makeForm({ formFields: [FIELDS[0], { ...FIELDS[1], name: 'name' }] }),
    ).rejects.toThrow(/Two fields/)
    await expect(
      makeForm({ formFields: [{ ...FIELDS[0], name: HONEYPOT_FIELD }] }),
    ).rejects.toThrow(/reserved/)
  })
})
