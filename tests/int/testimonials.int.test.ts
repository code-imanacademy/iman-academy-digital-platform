// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-15T09:40Z | Version: 1
// Integration tests of testimonials against the test database (F-015: R-075, AC-019; D-094, A-059).
// A testimonial follows the editorial workflow (R-046); it is not published unless its consent is
// recorded, and the refusal names the missing consent; the public reads it only while it is
// published with consent recorded, through the API and a page's testimonial list; when consent is
// withdrawn a publisher unpublishes it and it cannot be published again; staff of another site
// cannot create one here; it is never deleted. Synthetic accounts and quotes (R-041).
import { randomUUID } from 'node:crypto'

import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload
let service: typeof import('../../src/modules/workflow/service')
let testimonials: typeof import('../../src/modules/cms/testimonials')

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  service = await import('../../src/modules/workflow/service')
  testimonials = await import('../../src/modules/cms/testimonials')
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

async function staff(roleKeys: string[], siteKey: string) {
  const site = (await one('sites', siteKey)).id
  const roles = []
  for (const key of roleKeys) roles.push({ role: (await one('roles', key)).id, site })
  const doc = await payload.create({
    collection: 'users',
    data: {
      email: `testimonials-${randomUUID()}@example.test`,
      name: 'Synthetic Staff',
      signInMethod: 'google',
      status: 'active',
      roles,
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

type Staff = Awaited<ReturnType<typeof staff>>

const short = () => randomUUID().slice(0, 8)

let author: Staff
let reviewer: Staff
let publisher: Staff
let main: number

beforeAll(async () => {
  author = await staff(['content-contributor'], 'main')
  reviewer = await staff(['content-reviewer'], 'main')
  publisher = await staff(['publisher'], 'main')
  main = (await one('sites', 'main')).id as number
})

async function newTestimonial(data: Record<string, unknown> = {}, user: Staff = author) {
  return payload.create({
    collection: 'testimonials',
    data: {
      quote: `A synthetic quote ${short()}.`,
      contributorName: 'Parent of a synthetic student',
      slug: `t-${short()}`,
      site: main,
      ...data,
    } as never,
    draft: true,
    overrideAccess: false,
    user,
  })
}

async function step(user: Staff, id: number, transition: string) {
  const req = await createLocalReq({ user: user as never }, payload)
  return service.applyTransition(req, { collection: 'testimonials', id, transition })
}

async function toApproved(id: number) {
  await step(author, id, 'submit')
  await step(reviewer, id, 'approve')
}

async function publish(id: number) {
  await toApproved(id)
  await step(publisher, id, 'publish')
}

const publicIds = async () =>
  (
    await payload.find({
      collection: 'testimonials',
      pagination: false,
      depth: 0,
      overrideAccess: false,
    })
  ).docs.map((d) => d.id)

describe('testimonials (F-015, AC-019)', () => {
  it('start as drafts with no consent recorded, given by a parent', async () => {
    const t = await newTestimonial()
    expect(t).toMatchObject({
      workflowState: 'draft',
      consentState: 'not-recorded',
      contributorType: 'parent',
    })
  })

  it('publishing outside the workflow is refused', async () => {
    const t = await newTestimonial({ consentState: 'recorded' })
    await expect(
      payload.update({
        collection: 'testimonials',
        id: t.id,
        data: { _status: 'published' },
        overrideAccess: false,
        user: author,
      }),
    ).rejects.toThrow(/workflow panel/)
  })

  it('refuses to publish one whose consent is not recorded, naming the missing consent', async () => {
    const t = await newTestimonial()
    await toApproved(t.id)
    await expect(step(publisher, t.id, 'publish')).rejects.toThrow(
      /Record the contributor’s consent/,
    )
    expect(await publicIds()).not.toContain(t.id)
  })

  it('refuses to publish one whose consent was withdrawn', async () => {
    const t = await newTestimonial({ consentState: 'withdrawn' })
    await toApproved(t.id)
    await expect(step(publisher, t.id, 'publish')).rejects.toThrow(/withdrawn/)
  })

  it('publishes one with consent recorded, and the public reads it and its list shows it', async () => {
    const t = await newTestimonial({
      consentState: 'recorded',
      consentNote: 'Given by the parent with the testimonial (D-094)',
    })
    await publish(t.id)
    expect(await publicIds()).toContain(t.id)
    const blocks = await testimonials.withTestimonialLists(payload, main, [
      { blockType: 'testimonialList' },
    ])
    const shown = (blocks[0] as { testimonials?: { id: number }[] }).testimonials ?? []
    expect(shown.map((s) => s.id)).toContain(t.id)
  })

  it('a draft with consent recorded is not public', async () => {
    const t = await newTestimonial({ consentState: 'recorded' })
    expect(await publicIds()).not.toContain(t.id)
  })

  it('lists them in their order', async () => {
    const second = await newTestimonial({ consentState: 'recorded', order: 2 })
    const first = await newTestimonial({ consentState: 'recorded', order: 1 })
    await publish(second.id)
    await publish(first.id)
    const ids = (await testimonials.listTestimonials(payload, main, 48)).map((t) => t.id)
    expect(ids.indexOf(first.id)).toBeGreaterThanOrEqual(0)
    expect(ids.indexOf(first.id)).toBeLessThan(ids.indexOf(second.id))
  })

  it('consent withdrawn: a publisher unpublishes it, and it cannot be published again', async () => {
    const t = await newTestimonial({ consentState: 'recorded' })
    await publish(t.id)
    expect(await publicIds()).toContain(t.id)
    await payload.update({
      collection: 'testimonials',
      id: t.id,
      data: { consentState: 'withdrawn' },
      draft: true,
      overrideAccess: false,
      user: author,
    })
    await step(publisher, t.id, 'unpublish')
    expect(await publicIds()).not.toContain(t.id)
    await toApproved(t.id)
    await expect(step(publisher, t.id, 'publish')).rejects.toThrow(/withdrawn/)
  })

  it('audits each change of consent, without the note itself', async () => {
    const t = await newTestimonial({ consentNote: 'Synthetic note' })
    await payload.update({
      collection: 'testimonials',
      id: t.id,
      data: { consentState: 'recorded' },
      draft: true,
      overrideAccess: false,
      user: author,
    })
    await publish(t.id)
    await payload.update({
      collection: 'testimonials',
      id: t.id,
      data: { consentState: 'withdrawn' },
      draft: true,
      overrideAccess: false,
      user: author,
    })
    const events = await payload.find({
      collection: 'audit-events',
      where: {
        and: [
          { action: { equals: 'testimonials.consent' } },
          { subjectId: { equals: String(t.id) } },
        ],
      },
      sort: 'occurredAt',
      pagination: false,
      overrideAccess: true,
    })
    const states = events.docs.map(
      (e) => (e.after as { consentState?: string } | null)?.consentState,
    )
    expect(states).toEqual(['not-recorded', 'recorded', 'withdrawn'])
    expect(JSON.stringify(events.docs.map((e) => e.after))).not.toContain('Synthetic note')
  })

  it('staff of another site cannot create a testimonial here', async () => {
    const trustEditor = await staff(['trust-content-editor'], 'trust')
    await expect(newTestimonial({}, trustEditor)).rejects.toThrow()
  })

  it('testimonials cannot be deleted', async () => {
    const t = await newTestimonial()
    await expect(
      payload.delete({
        collection: 'testimonials',
        id: t.id,
        overrideAccess: false,
        user: publisher,
      }),
    ).rejects.toThrow()
  })
})
