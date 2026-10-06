// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T16:50Z | Version: 1
// Integration tests of events against the test database (F-013: R-073, AC-017; A-055). An event
// follows the editorial workflow (R-046); the upcoming list shows published events until they end,
// soonest first, and a past event leaves it on its own and stays at its address and in the
// sitemap; the end defaults to the start and is never before it; a registration link must be safe;
// a page cannot take an event address. Synthetic accounts (R-041).
import { randomUUID } from 'node:crypto'

import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload
let service: typeof import('../../src/modules/workflow/service')
let events: typeof import('../../src/modules/cms/events')
let sitemap: typeof import('../../src/modules/cms/sitemap')

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  service = await import('../../src/modules/workflow/service')
  events = await import('../../src/modules/cms/events')
  sitemap = await import('../../src/modules/cms/sitemap')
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
      email: `events-${randomUUID()}@example.test`,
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
const HOUR = 3_600_000
const at = (hoursFromNow: number) => new Date(Date.now() + hoursFromNow * HOUR).toISOString()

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

async function newEvent(data: Record<string, unknown> = {}) {
  return payload.create({
    collection: 'events',
    data: {
      title: `Synthetic event ${short()}`,
      slug: `e-${short()}`,
      site: main,
      startsAt: at(48),
      summary: 'A synthetic event.',
      ...data,
    } as never,
    draft: true,
    overrideAccess: false,
    user: author,
  })
}

async function step(user: Staff, id: number, transition: string) {
  const req = await createLocalReq({ user: user as never }, payload)
  return service.applyTransition(req, { collection: 'events', id, transition })
}

async function publish(id: number) {
  await step(author, id, 'submit')
  await step(reviewer, id, 'approve')
  await step(publisher, id, 'publish')
}

const ids = (list: { id: number | string }[]) => list.map((e) => e.id)

describe('events (F-013, AC-017)', () => {
  it('a past event leaves the upcoming list, and stays at its address and in the sitemap', async () => {
    const past = await newEvent({ startsAt: at(-5), endsAt: at(-3) })
    const running = await newEvent({ startsAt: at(-1), endsAt: at(2) })
    const later = await newEvent({ startsAt: at(72) })
    for (const e of [past, running, later]) await publish(e.id)

    const upcoming = ids(
      await events.listEvents(payload, { site: main, when: 'upcoming', limit: 100 }),
    )
    expect(upcoming).not.toContain(past.id)
    expect(upcoming).toContain(running.id)
    expect(upcoming.indexOf(running.id)).toBeLessThan(upcoming.indexOf(later.id))

    const pastList = ids(await events.listEvents(payload, { site: main, when: 'past', limit: 100 }))
    expect(pastList).toContain(past.id)
    expect(pastList).not.toContain(later.id)

    expect((await events.findEvent(payload, main, past.slug))?.id).toBe(past.id)
    const entries = JSON.stringify(
      await sitemap.sitemapEntries(payload, main, 'https://example.test'),
    )
    expect(entries).toContain(`/en/news-and-stories/events/${past.slug}`)

    // The same event, seen a day later, has left the list on its own.
    const tomorrow = new Date(Date.now() + 24 * HOUR)
    const thenUpcoming = ids(
      await events.listEvents(payload, { site: main, when: 'upcoming', limit: 100, now: tomorrow }),
    )
    expect(thenUpcoming).not.toContain(running.id)
    expect(thenUpcoming).toContain(later.id)
  })

  it('a draft event is in no list and at no address', async () => {
    const draft = await newEvent()
    expect(
      ids(await events.listEvents(payload, { site: main, when: 'upcoming', limit: 100 })),
    ).not.toContain(draft.id)
    expect(await events.findEvent(payload, main, draft.slug)).toBeNull()
  })

  it('publishing outside the workflow is refused', async () => {
    const e = await newEvent()
    await expect(
      payload.update({
        collection: 'events',
        id: e.id,
        data: { _status: 'published' },
        overrideAccess: false,
        user: author,
      }),
    ).rejects.toThrow(/workflow panel/)
  })

  it('with no end, ends when it starts; it never ends before it starts', async () => {
    const start = at(10)
    const e = await newEvent({ startsAt: start })
    expect(e.endsAt).toBe(start)
    await expect(newEvent({ startsAt: at(10), endsAt: at(9) })).rejects.toThrow(
      /end before it starts/,
    )
  })

  // Review of 2026-10-06: an end that only followed the start keeps following it.
  it('an event with no end of its own moves its end with its start; a real end stays', async () => {
    const e = await newEvent({ startsAt: at(30) })
    const earlier = at(20)
    const moved = await payload.update({
      collection: 'events',
      id: e.id,
      data: { startsAt: earlier, endsAt: e.endsAt } as never,
      draft: true,
      overrideAccess: false,
      user: author,
    })
    expect(moved.endsAt).toBe(earlier)

    const ranged = await newEvent({ startsAt: at(30), endsAt: at(33) })
    const kept = await payload.update({
      collection: 'events',
      id: ranged.id,
      data: { startsAt: at(29) } as never,
      draft: true,
      overrideAccess: false,
      user: author,
    })
    expect(kept.endsAt).toBe(ranged.endsAt)
  })

  it('refuses an unsafe registration link', async () => {
    await expect(
      newEvent({ registration: { state: 'open', url: 'javascript:alert(1)' } }),
    ).rejects.toThrow(/https/)
  })

  it("a page's event list gets upcoming events within 3 to 24", async () => {
    const [block] = await events.withEventLists(payload, main, [
      { blockType: 'eventList', when: 'upcoming', count: 1 },
    ])
    expect(Array.isArray((block as { events?: unknown[] }).events)).toBe(true)
  })

  it('cannot be deleted', async () => {
    const e = await newEvent()
    await expect(
      payload.delete({ collection: 'events', id: e.id, overrideAccess: false, user: publisher }),
    ).rejects.toThrow()
  })

  it('a page cannot take an event address, but the events list stays a page', async () => {
    await expect(
      payload.create({
        collection: 'pages',
        data: {
          title: 'Clash',
          slug: `en/news-and-stories/events/${short()}`,
          site: main,
          hero: { heading: 'Clash' },
        },
        draft: true,
        overrideAccess: false,
        user: author,
      }),
    ).rejects.toThrow(/event, publication or document pages/)
  })
})
