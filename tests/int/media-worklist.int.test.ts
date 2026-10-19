// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-19T09:00Z | Version: 1
// Integration tests of the image-check worklist served to the admin screen (F-020, SCR-108, A-061;
// D-086, D-089) against the test database: a person sees only the waiting images of the sites
// their roles let them edit, a contributor may describe but not answer, a publisher may answer,
// someone with neither role is refused, and an image leaves the list once it is public. Synthetic
// accounts and a generated one-pixel image (R-041).
import { randomUUID } from 'node:crypto'

import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { StaffWorklistRow } from '../../src/modules/cms/media-worklist-staff'

let payload: Payload
let worklist: typeof import('../../src/modules/cms/media-worklist-staff')

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  worklist = await import('../../src/modules/cms/media-worklist-staff')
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
      email: `worklist-${randomUUID()}@example.test`,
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

// A one-pixel PNG.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
)

let contributor: Staff
let publisher: Staff
let reviewer: Staff
let trustContributor: Staff
let main: number
let image: { id: number }

/** Every row this person's worklist holds, page by page. */
async function rowsOf(user: Staff): Promise<StaffWorklistRow[]> {
  const rows: StaffWorklistRow[] = []
  for (let offset = 0; ; offset += 100) {
    const page = await worklist.mediaWorklistFor(payload, user as never, { offset, limit: 100 })
    rows.push(...page.rows)
    if (offset + page.limit >= page.total) return rows
  }
}

const rowOf = async (user: Staff) =>
  (await rowsOf(user)).find((r) => String(r.mediaId) === String(image.id))

beforeAll(async () => {
  contributor = await staff(['content-contributor'], 'main')
  publisher = await staff(['publisher'], 'main')
  reviewer = await staff(['content-reviewer'], 'main')
  trustContributor = await staff(['trust-content-editor'], 'trust')
  main = (await one('sites', 'main')).id as number

  image = await payload.create({
    collection: 'media',
    data: { site: main } as never,
    file: {
      data: PNG,
      mimetype: 'image/png',
      name: `pixel-${randomUUID().slice(0, 8)}.png`,
      size: PNG.length,
    },
    overrideAccess: false,
    user: contributor,
  })
  await payload.create({
    collection: 'stories',
    data: {
      title: 'Worklist day',
      slug: `w-${randomUUID().slice(0, 8)}`,
      site: main,
      summary: 'A synthetic story.',
      date: '2026-03-01T00:00:00.000Z',
      featuredImage: image.id,
    },
    draft: true,
    overrideAccess: false,
    user: contributor,
  })
})

describe('who may open the image checks (SCR-108)', () => {
  it('admits media editors and publishers, and refuses a reviewer with neither', () => {
    expect(worklist.mayCheckImages(contributor as never)).toBe(true)
    expect(worklist.mayCheckImages(publisher as never)).toBe(true)
    expect(worklist.mayCheckImages(reviewer as never)).toBe(false)
  })
})

describe('what each person sees and may change', () => {
  it('a contributor of the site sees the waiting image, may describe it, may not answer', async () => {
    const row = await rowOf(contributor)
    expect(row).toMatchObject({
      issue: 'no-alt',
      site: 'main',
      showsStudent: 'unchecked',
      canDescribe: true,
      canAnswer: false,
    })
    expect(row!.firstUse).toMatch(/^stories\/\d+ Worklist day$/)
    expect(row!.thumbnail).toBeTruthy()
  })

  it('a publisher of the site may answer', async () => {
    expect(await rowOf(publisher)).toMatchObject({ canDescribe: true, canAnswer: true })
  })

  it('an editor of another site does not see it', async () => {
    expect(await rowOf(trustContributor)).toBeUndefined()
    expect((await rowsOf(trustContributor)).every((r) => r.site === 'trust')).toBe(true)
  })

  it('pages are bounded and ordered without gaps', async () => {
    const page = await worklist.mediaWorklistFor(payload, contributor as never, { limit: 1000 })
    expect(page.limit).toBe(100)
    const second = await worklist.mediaWorklistFor(payload, contributor as never, {
      offset: 1,
      limit: 1,
    })
    expect(second.rows[0]?.order ?? 2).toBe(2)
  })
})

describe('the image leaves the list once it is public (D-089)', () => {
  it('described by the contributor, then answered by the publisher', async () => {
    await payload.update({
      collection: 'media',
      id: image.id,
      data: { alt: 'Synthetic pixel' },
      overrideAccess: false,
      user: contributor,
    })
    expect(await rowOf(contributor)).toMatchObject({
      issue: 'not-checked',
      alt: 'Synthetic pixel',
    })
    await payload.update({
      collection: 'media',
      id: image.id,
      data: { showsStudent: 'no' },
      overrideAccess: false,
      user: publisher,
    })
    expect(await rowOf(contributor)).toBeUndefined()
  })
})
