// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T19:00Z | Version: 1
// Integration tests of workflow notifications and work queues against the test database (F-026:
// AC-036; F-024: the queue half of AC-033; D-025, R-005). Nothing is delivered: the tests read the
// outbox. Synthetic accounts and content (R-041).
import { randomUUID } from 'node:crypto'

import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload
let applyTransition: typeof import('../../src/modules/workflow/service').applyTransition
let notifications: typeof import('../../src/modules/workflow/notifications')

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  ;({ applyTransition } = await import('../../src/modules/workflow/service'))
  notifications = await import('../../src/modules/workflow/notifications')
})

afterAll(async () => {
  await payload?.destroy()
})

const one = async (collection: 'roles' | 'sites' | 'workflows', key: string) =>
  (
    await payload.find({
      collection,
      where: { key: { equals: key } },
      limit: 1,
      overrideAccess: true,
    })
  ).docs[0]!

async function staff(roleKeys: string[], siteKey?: string) {
  const site = siteKey ? (await one('sites', siteKey)).id : null
  const roles = []
  for (const key of roleKeys) roles.push({ role: (await one('roles', key)).id, site })
  const doc = await payload.create({
    collection: 'users',
    data: {
      email: `notify-${randomUUID()}@example.test`,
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

async function newPage(author: Staff) {
  return payload.create({
    collection: 'pages',
    data: {
      title: `Synthetic page ${randomUUID().slice(0, 6)}`,
      slug: `n-${randomUUID().slice(0, 8)}`,
      site: (await one('sites', 'main')).id,
      hero: { heading: 'Synthetic heading', intro: 'Synthetic intro.' },
      layout: [{ blockType: 'quote', quote: 'Synthetic quote.', attribution: 'Synthetic' }],
    },
    draft: true,
    overrideAccess: false,
    user: author,
  })
}

async function step(user: Staff, id: number, transition: string, comment?: string) {
  const req = await createLocalReq({ user: user as never }, payload)
  return applyTransition(req, { collection: 'pages', id, transition, comment })
}

async function outboxFor(template: string, to: string) {
  return (
    await payload.find({
      collection: 'outbox-messages',
      where: { and: [{ template: { equals: template } }, { recipient: { equals: to } }] },
      pagination: false,
      overrideAccess: true,
    })
  ).docs
}

let author: Staff
let reviewer: Staff
let reviewer2: Staff
let trustReviewer: Staff

beforeAll(async () => {
  author = await staff(['content-contributor'])
  reviewer = await staff(['content-reviewer'])
  reviewer2 = await staff(['content-reviewer'], 'main')
  trustReviewer = await staff(['content-reviewer'], 'trust')
})

describe('workflow notifications (AC-036)', () => {
  it("emails every reviewer of the item's site from the current template, and queues it for them", async () => {
    const page = await newPage(author)
    await step(author, page.id, 'submit')
    for (const r of [reviewer, reviewer2]) {
      const mail = (await outboxFor('workflow.review-requested', r.email)).filter((m) =>
        m.subject.includes(page.title),
      )
      expect(mail).toHaveLength(1)
      expect(mail[0]!.templateVersion).toBe(1)
      const queue = await notifications.workQueue(payload, r as never)
      expect(queue.toReview.map((i) => i.id)).toContain(page.id)
    }
    // Not the reviewer of another site, and not the submitter.
    for (const other of [trustReviewer, author]) {
      const mail = (await outboxFor('workflow.review-requested', other.email)).filter((m) =>
        m.subject.includes(page.title),
      )
      expect(mail).toHaveLength(0)
      const queue = await notifications.workQueue(payload, other as never)
      expect(queue.toReview.map((i) => i.id)).not.toContain(page.id)
    }
  })

  it('notifies nobody when the step is refused', async () => {
    const page = await newPage(author)
    await expect(step(reviewer, page.id, 'submit')).rejects.toThrow()
    const mail = (await outboxFor('workflow.review-requested', reviewer2.email)).filter((m) =>
      m.subject.includes(page.title),
    )
    expect(mail).toHaveLength(0)
  })
})

describe('returns reach the author (AC-033, the queue half)', () => {
  it("puts a returned draft and its comment in the author's queue and mail", async () => {
    const page = await newPage(author)
    await step(author, page.id, 'submit')
    await step(reviewer, page.id, 'return', 'Please add the term dates.')

    const mail = (await outboxFor('workflow.returned', author.email)).filter((m) =>
      m.subject.includes(page.title),
    )
    expect(mail).toHaveLength(1)
    expect(mail[0]!.body).toContain('Please add the term dates.')

    const queue = await notifications.workQueue(payload, author as never)
    const item = queue.returned.find((i) => i.id === page.id)
    expect(item?.comment).toBe('Please add the term dates.')
    const reviewerQueue = await notifications.workQueue(payload, reviewer as never)
    expect(reviewerQueue.toReview.map((i) => i.id)).not.toContain(page.id)

    // Resubmitting takes it off the author's returned list.
    await step(author, page.id, 'submit')
    const after = await notifications.workQueue(payload, author as never)
    expect(after.returned.map((i) => i.id)).not.toContain(page.id)
  })
})

describe('a return without a comment still reaches the author (review of part b)', () => {
  it('queues and mails the author when the workflow does not require a comment', async () => {
    const wf = await one('workflows', 'editorial')
    const transitions = (wf as unknown as { transitions: Array<Record<string, unknown>> })
      .transitions
    const relaxed = transitions.map((t) =>
      t.key === 'return' ? { ...t, requiresComment: false } : t,
    )
    await payload.update({
      collection: 'workflows',
      id: wf.id,
      data: { transitions: relaxed } as never,
      overrideAccess: true,
    })
    try {
      const page = await newPage(author)
      await step(author, page.id, 'submit')
      await step(reviewer, page.id, 'return')
      const mail = (await outboxFor('workflow.returned', author.email)).filter((m) =>
        m.subject.includes(page.title),
      )
      expect(mail).toHaveLength(1)
      expect(mail[0]!.body).toContain('No comment was given.')
      const queue = await notifications.workQueue(payload, author as never)
      expect(queue.returned.map((i) => i.id)).toContain(page.id)
    } finally {
      await payload.update({
        collection: 'workflows',
        id: wf.id,
        data: { transitions } as never,
        overrideAccess: true,
      })
    }
  })
})

describe('review reminders (F-023 key notifications.review-reminder-hours)', () => {
  it('sends none while the delay is empty, then one per waiting reviewer per round', async () => {
    const page = await newPage(author)
    await step(author, page.id, 'submit')
    const later = new Date(Date.now() + 3 * 3_600_000)
    const admin = await staff(['system-administrator'])
    const { clearConfigCache } = await import('../../src/modules/config/service')

    await payload.create({
      collection: 'config-changes',
      data: { key: 'notifications.review-reminder-hours', value: '' } as never,
      user: admin,
      overrideAccess: false,
    })
    clearConfigCache()
    expect(await notifications.remindWaitingReviews(payload, later)).toBe(0)

    await payload.create({
      collection: 'config-changes',
      data: { key: 'notifications.review-reminder-hours', value: '2' } as never,
      user: admin,
      overrideAccess: false,
    })
    clearConfigCache()
    // Two approvals keep the item in review after the first one.
    const wf = await one('workflows', 'editorial')
    const before = (wf as { requiredApprovals?: number }).requiredApprovals ?? 1
    await payload.update({
      collection: 'workflows',
      id: wf.id,
      data: { requiredApprovals: 2 },
      overrideAccess: true,
    })
    try {
      await step(reviewer, page.id, 'approve')
    } finally {
      await payload.update({
        collection: 'workflows',
        id: wf.id,
        data: { requiredApprovals: before },
        overrideAccess: true,
      })
    }
    await notifications.remindWaitingReviews(payload, later)
    const mine = async (r: Staff) =>
      (await outboxFor('workflow.review-reminder', r.email)).filter((m) =>
        m.subject.includes(page.title),
      )
    expect(await mine(reviewer2)).toHaveLength(1)
    // The reviewer who already acted is not reminded; a second round adds nothing.
    expect(await mine(reviewer)).toHaveLength(0)
    await notifications.remindWaitingReviews(payload, later)
    expect(await mine(reviewer2)).toHaveLength(1)
  })
})
