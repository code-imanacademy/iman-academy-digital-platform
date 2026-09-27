// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-27T09:40Z | Version: 1
// Integration tests of scheduled publishing and unpublishing against the test database (F-025:
// AC-035, R-085, R-052, R-046; D-038). The worker's round is called directly with the time it
// would run at, so no test waits. Nothing is delivered: failure notices are read from the outbox.
// Synthetic accounts and content (R-041).
import { randomUUID } from 'node:crypto'

import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload
let service: typeof import('../../src/modules/workflow/service')
let schedule: typeof import('../../src/modules/workflow/schedule')

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  service = await import('../../src/modules/workflow/service')
  schedule = await import('../../src/modules/workflow/schedule')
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

async function staff(roleKeys: string[], siteKey?: string) {
  const site = siteKey ? (await one('sites', siteKey)).id : null
  const roles = []
  for (const key of roleKeys) roles.push({ role: (await one('roles', key)).id, site })
  const doc = await payload.create({
    collection: 'users',
    data: {
      email: `schedule-${randomUUID()}@example.test`,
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

const reqAs = (user: Staff) => createLocalReq({ user: user as never }, payload)

async function step(user: Staff, id: number, transition: string) {
  return service.applyTransition(await reqAs(user), { collection: 'pages', id, transition })
}

async function approvedPage() {
  const page = await payload.create({
    collection: 'pages',
    data: {
      title: 'Open day notice',
      slug: `s-${randomUUID().slice(0, 8)}`,
      site: (await one('sites', 'main')).id,
      hero: { heading: 'Open day on Saturday', intro: 'Visit the school.' },
    },
    draft: true,
    overrideAccess: false,
    user: author,
  })
  await step(author, page.id, 'submit')
  await step(reviewer, page.id, 'approve')
  return page
}

async function edit(id: number, heading: string) {
  await payload.update({
    collection: 'pages',
    id,
    data: { hero: { heading } },
    draft: true,
    overrideAccess: false,
    user: author,
  })
}

async function isPublic(slug: string) {
  const found = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    overrideAccess: false,
  })
  return found.docs.length === 1
}

async function set(user: Staff, id: number, direction: 'publish' | 'unpublish', runAt: Date) {
  return schedule.scheduleStep(await reqAs(user), {
    collection: 'pages',
    id,
    direction,
    runAt: runAt.toISOString(),
  })
}

const run = (now: Date) => schedule.runDueSchedules(payload, { now })

const scheduleDoc = async (id: number | string) =>
  payload.findByID({ collection: 'publish-schedules', id, overrideAccess: true })

const auditActions = async (pageId: number) =>
  (
    await payload.find({
      collection: 'audit-events',
      where: {
        and: [{ subjectType: { equals: 'pages' } }, { subjectId: { equals: String(pageId) } }],
      },
      sort: 'occurredAt',
      pagination: false,
      overrideAccess: true,
    })
  ).docs.map((e) => e.action)

const hour = 3_600_000
const later = (hours: number) => new Date(Date.now() + hours * hour)

let author: Staff
let reviewer: Staff
let publisher: Staff

beforeAll(async () => {
  author = await staff(['content-contributor'])
  reviewer = await staff(['content-reviewer'])
  publisher = await staff(['publisher'])
})

describe('AC-035: public between the scheduled times, and each change audited', () => {
  it('publishes at 09:00 and unpublishes at 17:00, not before and not after', async () => {
    const page = await approvedPage()
    const nine = later(1)
    const five = new Date(nine.getTime() + 8 * hour)
    await set(publisher, page.id, 'publish', nine)
    await set(publisher, page.id, 'unpublish', five)

    await run(new Date(nine.getTime() - 1000))
    expect(await isPublic(page.slug)).toBe(false)

    await run(nine)
    expect(await isPublic(page.slug)).toBe(true)

    await run(new Date(five.getTime() - 1000))
    expect(await isPublic(page.slug)).toBe(true)

    await run(five)
    expect(await isPublic(page.slug)).toBe(false)

    const actions = await auditActions(page.id)
    expect(actions).toEqual(
      expect.arrayContaining(['workflow.publish', 'workflow.unpublish', 'workflow.schedule.done']),
    )
    expect(actions.filter((a) => a === 'workflow.schedule.set')).toHaveLength(2)
    expect(actions.filter((a) => a === 'workflow.schedule.done')).toHaveLength(2)

    // The steps are in the item's history, taken as the publisher who set them.
    const status = await service.workflowStatus(await reqAs(publisher), 'pages', page.id)
    const scheduled = status.history.filter(
      (h) => h.transition !== 'submit' && h.transition !== 'approve',
    )
    expect(scheduled.map((h) => [h.transition, h.actor])).toEqual([
      ['publish', publisher.id],
      ['unpublish', publisher.id],
    ])
  })

  it('a done schedule does not run again', async () => {
    const page = await approvedPage()
    const at = later(1)
    const { id } = await set(publisher, page.id, 'publish', at)
    await run(at)
    await run(new Date(at.getTime() + hour))
    expect((await scheduleDoc(id)).status).toBe('done')
    const status = await service.workflowStatus(await reqAs(publisher), 'pages', page.id)
    expect(status.history.filter((h) => h.transition === 'publish')).toHaveLength(1)
  })
})

describe('who may schedule what (R-085, R-046)', () => {
  it('an author cannot schedule, and a publisher cannot schedule unapproved content', async () => {
    const page = await approvedPage()
    await expect(set(author, page.id, 'publish', later(1))).rejects.toThrow(/roles do not allow/)
    await edit(page.id, 'Changed after approval')
    await expect(set(publisher, page.id, 'publish', later(1))).rejects.toThrow(/approved content/)
  })

  it('a time in the past, a second publish, or an unpublish of unpublished content is refused', async () => {
    const page = await approvedPage()
    await expect(set(publisher, page.id, 'publish', later(-1))).rejects.toThrow(/future/)
    await expect(set(publisher, page.id, 'unpublish', later(2))).rejects.toThrow(
      /published content/,
    )
    await set(publisher, page.id, 'publish', later(2))
    await expect(set(publisher, page.id, 'publish', later(3))).rejects.toThrow(/Cancel it first/)
    // An unpublish before the scheduled publish would never apply.
    await expect(set(publisher, page.id, 'unpublish', later(1))).rejects.toThrow(
      /published content/,
    )
  })
})

describe('a scheduled step that cannot happen is visible (R-052, D-038)', () => {
  it('content edited after scheduling is refused at run time, stays private, and publishers hear of it', async () => {
    const page = await approvedPage()
    const at = later(1)
    const { id } = await set(publisher, page.id, 'publish', at)
    await edit(page.id, 'Edited after scheduling')

    const counts = await run(at)
    expect(counts?.refused).toBeGreaterThanOrEqual(1)
    expect(await isPublic(page.slug)).toBe(false)
    const doc = await scheduleDoc(id)
    expect(doc.status).toBe('refused')
    expect(doc.outcome).toMatch(/not available/)
    expect(await auditActions(page.id)).toContain('workflow.schedule.refused')

    const mail = await payload.find({
      collection: 'outbox-messages',
      where: { idempotencyKey: { like: `workflow.schedule-failed:${id}:` } },
      pagination: false,
      overrideAccess: true,
    })
    expect(mail.docs.map((m) => m.recipient)).toContain(publisher.email)
    expect(mail.docs.map((m) => m.recipient)).not.toContain(author.email)

    // Listed for publishers until one dismisses it; never for the author.
    const listed = async (user: Staff) =>
      (await schedule.failedSchedulesFor(payload, user as never)).some((f) => f.schedule === id)
    expect(await listed(publisher)).toBe(true)
    expect(await listed(author)).toBe(false)
    await expect(schedule.dismissSchedule(await reqAs(author), { id })).rejects.toThrow()
    await schedule.dismissSchedule(await reqAs(publisher), { id })
    expect(await listed(publisher)).toBe(false)
  })

  it('a schedule whose setter is no longer active is refused', async () => {
    const page = await approvedPage()
    const leaver = await staff(['publisher'])
    const at = later(1)
    const { id } = await set(leaver, page.id, 'publish', at)
    await payload.update({
      collection: 'users',
      id: leaver.id,
      data: { status: 'suspended' },
      overrideAccess: true,
    })
    await run(at)
    expect(await isPublic(page.slug)).toBe(false)
    expect((await scheduleDoc(id)).status).toBe('refused')
  })
})

describe('cancelling', () => {
  it('a cancelled schedule never runs; only someone who may take the step can cancel it', async () => {
    const page = await approvedPage()
    const at = later(1)
    const { id } = await set(publisher, page.id, 'publish', at)
    await expect(schedule.cancelSchedule(await reqAs(author), { id })).rejects.toThrow(
      /roles do not allow/,
    )
    await schedule.cancelSchedule(await reqAs(publisher), { id })
    await run(at)
    expect(await isPublic(page.slug)).toBe(false)
    expect((await scheduleDoc(id)).status).toBe('cancelled')
    expect(await auditActions(page.id)).toContain('workflow.schedule.cancel')
  })
})

describe('taking down a published page that was edited since (F-024 fix found by F-025)', () => {
  it('a scheduled unpublish still takes it down', async () => {
    const page = await approvedPage()
    await step(publisher, page.id, 'publish')
    await edit(page.id, 'A pending change')
    const at = later(1)
    await set(publisher, page.id, 'unpublish', at)
    await run(at)
    expect(await isPublic(page.slug)).toBe(false)
  })

  it('unpublishing and archiving by hand take it down too, and the panel offers them', async () => {
    for (const transition of ['unpublish', 'archive']) {
      const page = await approvedPage()
      await step(publisher, page.id, 'publish')
      await edit(page.id, 'A pending change')
      const status = await service.workflowStatus(await reqAs(publisher), 'pages', page.id)
      expect(status.isPublic).toBe(true)
      expect(status.transitions.map((t) => t.key)).toContain(transition)
      await step(publisher, page.id, transition)
      expect(await isPublic(page.slug)).toBe(false)
    }
  })
})

describe('review fixes (F-025 review, 2026-09-27)', () => {
  it('staff whose roles do not cover the site see neither schedules nor workflow history', async () => {
    const page = await approvedPage()
    await step(publisher, page.id, 'publish')
    await set(publisher, page.id, 'unpublish', later(1))
    const trustOnly = await staff(['trust-content-editor'], 'trust')
    await expect(schedule.schedulesOf(await reqAs(trustOnly), 'pages', page.id)).rejects.toThrow(
      /do not cover this site/,
    )
    await expect(service.workflowStatus(await reqAs(trustOnly), 'pages', page.id)).rejects.toThrow(
      /do not cover this site/,
    )
    const seen = await schedule.schedulesOf(await reqAs(publisher), 'pages', page.id)
    expect(seen.schedules.map((x) => x.direction)).toContain('unpublish')
    await schedule.cancelSchedule(await reqAs(publisher), { id: seen.schedules[0]!.id })
  })

  it('unpublish is offered only when the page is public or a publish is scheduled first', async () => {
    const page = await approvedPage()
    const before = await schedule.schedulesOf(await reqAs(publisher), 'pages', page.id)
    expect(before).toMatchObject({ canSchedulePublish: true, canScheduleUnpublish: false })
    const { id } = await set(publisher, page.id, 'publish', later(1))
    const after = await schedule.schedulesOf(await reqAs(publisher), 'pages', page.id)
    expect(after.canScheduleUnpublish).toBe(true)
    await schedule.cancelSchedule(await reqAs(publisher), { id })
  })
})
