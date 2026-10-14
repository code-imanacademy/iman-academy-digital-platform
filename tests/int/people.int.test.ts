// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T10:05Z | Version: 1
// Integration tests of people profiles against the test database (F-014: R-074, AC-018; A-053).
// A profile follows the editorial workflow (R-046); the public reads it only while it is published
// and shown, through the API and a page's people list; it starts hidden; staff of
// another site cannot create one here; its image is of its own site (D-023); it is never deleted.
// Synthetic accounts (R-041).
import { randomUUID } from 'node:crypto'

import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload
let service: typeof import('../../src/modules/workflow/service')
let people: typeof import('../../src/modules/cms/people')

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  service = await import('../../src/modules/workflow/service')
  people = await import('../../src/modules/cms/people')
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
      email: `people-${randomUUID()}@example.test`,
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

// A 1 by 1 transparent PNG.
const PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='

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

async function newPerson(data: Record<string, unknown> = {}, user: Staff = author) {
  return payload.create({
    collection: 'people',
    data: {
      name: `Synthetic ${short()}`,
      slug: `p-${short()}`,
      site: main,
      role: 'Class teacher',
      lists: ['educators'],
      ...data,
    } as never,
    draft: true,
    overrideAccess: false,
    user,
  })
}

async function step(user: Staff, id: number, transition: string) {
  const req = await createLocalReq({ user: user as never }, payload)
  return service.applyTransition(req, { collection: 'people', id, transition })
}

async function publish(id: number) {
  await step(author, id, 'submit')
  await step(reviewer, id, 'approve')
  await step(publisher, id, 'publish')
}

const publicIds = async () =>
  (
    await payload.find({ collection: 'people', pagination: false, depth: 0, overrideAccess: false })
  ).docs.map((d) => d.id)

describe('people profiles (F-014, AC-018)', () => {
  it('start hidden, as drafts', async () => {
    const person = await newPerson()
    expect(person).toMatchObject({ showOnSite: false, workflowState: 'draft' })
  })

  it('publishing outside the workflow is refused', async () => {
    const person = await newPerson()
    await expect(
      payload.update({
        collection: 'people',
        id: person.id,
        data: { _status: 'published' },
        overrideAccess: false,
        user: author,
      }),
    ).rejects.toThrow(/workflow panel/)
  })

  it('a published profile that is not shown appears in no public read or list', async () => {
    const hidden = await newPerson()
    await publish(hidden.id)
    const shown = await newPerson({ showOnSite: true })
    await publish(shown.id)

    const ids = await publicIds()
    expect(ids).toContain(shown.id)
    expect(ids).not.toContain(hidden.id)

    const listed = (await people.listPeople(payload, main, 'educators')).map((p) => p.id)
    expect(listed).toContain(shown.id)
    expect(listed).not.toContain(hidden.id)

    const blocks = await people.withPeopleLists(payload, main, [
      { blockType: 'peopleList', list: 'educators' },
    ])
    const inBlock = ((blocks[0] as { people?: { id: number }[] }).people ?? []).map((p) => p.id)
    expect(inBlock).not.toContain(hidden.id)

    // The sitemap lists no profiles at all while there are no profile pages (A-053).
  })

  it('a shown draft is not public either', async () => {
    const draft = await newPerson({ showOnSite: true })
    expect(await publicIds()).not.toContain(draft.id)
  })

  it('a list shows only its own people, in their order', async () => {
    const second = await newPerson({ showOnSite: true, lists: ['board'], order: 2 })
    const first = await newPerson({ showOnSite: true, lists: ['board'], order: 1 })
    await publish(second.id)
    await publish(first.id)
    const board = (await people.listPeople(payload, main, 'board')).map((p) => p.id)
    expect(board.indexOf(first.id)).toBeGreaterThanOrEqual(0)
    expect(board.indexOf(first.id)).toBeLessThan(board.indexOf(second.id))
    const educators = (await people.listPeople(payload, main, 'educators')).map((p) => p.id)
    expect(educators).not.toContain(first.id)
  })

  it('hiding a published profile takes it off the site once the change is published', async () => {
    const person = await newPerson({ showOnSite: true })
    await publish(person.id)
    expect(await publicIds()).toContain(person.id)
    await payload.update({
      collection: 'people',
      id: person.id,
      data: { showOnSite: false },
      draft: true,
      overrideAccess: false,
      user: author,
    })
    await publish(person.id)
    expect(await publicIds()).not.toContain(person.id)
  })

  it('staff of another site cannot create a profile here', async () => {
    const trustEditor = await staff(['trust-content-editor'], 'trust')
    await expect(newPerson({}, trustEditor)).rejects.toThrow()
  })

  it('profiles cannot be deleted', async () => {
    const person = await newPerson()
    await expect(
      payload.delete({
        collection: 'people',
        id: person.id,
        overrideAccess: false,
        user: publisher,
      }),
    ).rejects.toThrow()
  })

  it('refuses an image of another site (D-023)', async () => {
    const trust = (await one('sites', 'trust')).id
    const image = await payload.create({
      collection: 'media',
      data: { alt: 'Synthetic portrait', site: trust } as never,
      file: {
        data: Buffer.from(PNG, 'base64'),
        mimetype: 'image/png',
        name: `p-${short()}.png`,
        size: 68,
      },
      overrideAccess: false,
      user: await staff(['trust-content-editor'], 'trust'),
    })
    await expect(newPerson({ image: image.id })).rejects.toThrow(/images of this site only/)
  })
})
