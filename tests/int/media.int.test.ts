// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-01T08:45Z | Version: 2 (2026-10-01T12:15Z: pages publish and unready images stay hidden; only publishers answer, D-089)
// Integration tests of the media library against the test database (F-020: R-080, AC-024, D-086,
// D-047, D-089). The public reads an image only once it has alternative text and a publisher has
// said whether it shows a student, and a student image only with a consent reference; that answer
// and consent are a publisher's, audited; a file is never replaced or deleted; a story publishes
// while its images wait, and an image not ready stays off the public page until it is. Synthetic
// accounts and a generated one-pixel image (R-041).
import { randomUUID } from 'node:crypto'

import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload
let service: typeof import('../../src/modules/workflow/service')

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  service = await import('../../src/modules/workflow/service')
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
      email: `media-${randomUUID()}@example.test`,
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
const file = () => ({
  data: PNG,
  mimetype: 'image/png',
  name: `pixel-${randomUUID().slice(0, 8)}.png`,
  size: PNG.length,
})

let contributor: Staff
let reviewer: Staff
let publisher: Staff
let trustContributor: Staff
let main: number

beforeAll(async () => {
  contributor = await staff(['content-contributor'], 'main')
  reviewer = await staff(['content-reviewer'], 'main')
  // The shipped publisher role alone, which holds no media permission (review finding 2).
  publisher = await staff(['publisher'], 'main')
  trustContributor = await staff(['trust-content-editor'], 'trust')
  main = (await one('sites', 'main')).id as number
})

async function upload(data: Record<string, unknown> = {}, user: Staff = contributor) {
  return payload.create({
    collection: 'media',
    // showsStudent left to its default where a test does not set it.
    data: { site: main, alt: 'Pupils planting trees', ...data } as never,
    file: file(),
    overrideAccess: false,
    user,
  })
}

/** As in the library: a contributor uploads, then a publisher answers "shows a student" (D-089). */
async function answered(answer: Record<string, unknown>, data: Record<string, unknown> = {}) {
  const image = await upload(data)
  return payload.update({
    collection: 'media',
    id: image.id,
    data: answer,
    overrideAccess: false,
    user: publisher,
  })
}

/** What the public may read of one image: the record, or null. */
const publicRead = async (id: number) =>
  (
    await payload.find({
      collection: 'media',
      where: { id: { equals: id } },
      limit: 1,
      overrideAccess: false,
    })
  ).docs[0] ?? null

describe('who sees an image (D-086, D-047)', () => {
  it('a new image is not checked yet, and the public cannot read it', async () => {
    const image = await upload()
    expect(image.showsStudent).toBe('unchecked')
    expect(await publicRead(image.id)).toBeNull()
  })

  it('once a publisher says it shows no student, the public reads it, without consent fields', async () => {
    const image = await answered({ showsStudent: 'no' })
    const seen = await publicRead(image.id)
    expect(seen?.id).toBe(image.id)
    expect(seen).not.toHaveProperty('showsStudent')
    expect(seen).not.toHaveProperty('consentReference')
  })

  it('a student image is public only with a consent reference', async () => {
    const image = await answered({ showsStudent: 'yes' })
    expect(await publicRead(image.id)).toBeNull()
    await payload.update({
      collection: 'media',
      id: image.id,
      data: { consentReference: 'Photo consent v2, 2026-09-01' },
      overrideAccess: false,
      user: publisher,
    })
    expect((await publicRead(image.id))?.id).toBe(image.id)
  })

  it('staff of the image site read it unchecked; staff of another site do not', async () => {
    const image = await upload()
    const read = (user: Staff) =>
      payload.find({
        collection: 'media',
        where: { id: { equals: image.id } },
        overrideAccess: false,
        user,
      })
    expect((await read(contributor)).docs).toHaveLength(1)
    expect((await read(trustContributor)).docs).toHaveLength(0)
  })
})

describe('the student answer and consent are a publisher decision, audited (D-086, D-089)', () => {
  it('a contributor cannot answer "shows a student" either way, or record a consent', async () => {
    await expect(upload({ showsStudent: 'no' })).rejects.toThrow(/Only a publisher/)
    await expect(
      upload({ showsStudent: 'yes', consentReference: 'Photo consent v2, 2026-09-01' }),
    ).rejects.toThrow(/Only a publisher/)
    const image = await upload()
    await expect(
      payload.update({
        collection: 'media',
        id: image.id,
        data: { showsStudent: 'no' },
        overrideAccess: false,
        user: contributor,
      }),
    ).rejects.toThrow(/Only a publisher/)
  })

  it("a publisher's consent change writes an audit event without the reference's text", async () => {
    const image = await answered({ showsStudent: 'yes' })
    await payload.update({
      collection: 'media',
      id: image.id,
      data: { consentReference: 'Photo consent v2, 2026-09-01' },
      overrideAccess: false,
      user: publisher,
    })
    const events = await payload.find({
      collection: 'audit-events',
      where: {
        and: [{ subjectType: { equals: 'media' } }, { subjectId: { equals: String(image.id) } }],
      },
      depth: 0,
      overrideAccess: true,
    })
    const consent = events.docs.find(
      (e) => e.action === 'media.consent' && e.actor === publisher.id,
    )
    expect(consent).toBeDefined()
    expect(JSON.stringify(consent?.after)).not.toContain('Photo consent')
  })

  it('a contributor of another site cannot upload to this one', async () => {
    await expect(upload({}, trustContributor)).rejects.toThrow()
  })
})

describe('a file is never replaced or deleted (D-022)', () => {
  it('uploading over an image is refused, and deleting is not allowed', async () => {
    const image = await upload()
    await expect(
      payload.update({
        collection: 'media',
        id: image.id,
        data: {},
        file: file(),
        overrideAccess: false,
        user: contributor,
      }),
    ).rejects.toThrow(/never replaced/)
    await expect(
      payload.delete({ collection: 'media', id: image.id, overrideAccess: false, user: publisher }),
    ).rejects.toThrow()
  })
})

describe('publishing with images (D-089)', () => {
  async function storyWith(imageId: number) {
    return payload.create({
      collection: 'stories',
      data: {
        title: 'Tree day',
        slug: `s-${randomUUID().slice(0, 8)}`,
        site: main,
        summary: 'Planting trees.',
        date: '2026-03-01T00:00:00.000Z',
        featuredImage: imageId,
        layout: [{ blockType: 'image', image: imageId, caption: 'Tree day' }],
      },
      draft: true,
      overrideAccess: false,
      user: contributor,
    })
  }

  async function step(user: Staff, id: number, transition: string) {
    const req = await createLocalReq({ user: user as never }, payload)
    return service.applyTransition(req, { collection: 'stories', id, transition })
  }

  async function toPublish(id: number) {
    await step(contributor, id, 'submit')
    await step(reviewer, id, 'approve')
    return step(publisher, id, 'publish')
  }

  const publicStory = async (id: number) =>
    (
      await payload.find({
        collection: 'stories',
        where: { id: { equals: id } },
        depth: 1,
        overrideAccess: false,
      })
    ).docs[0]!

  const populated = (v: unknown) => typeof v === 'object' && v !== null

  it('publishes with an unchecked image, which the public page leaves out until a publisher checks it', async () => {
    const image = await upload()
    const story = await storyWith(image.id)
    await toPublish(story.id)
    const before = await publicStory(story.id)
    expect(before._status).toBe('published')
    expect(populated(before.featuredImage)).toBe(false)
    expect(populated((before.layout![0] as { image: unknown }).image)).toBe(false)
    // The publisher checks it; the live story shows it with no new publishing step.
    await payload.update({
      collection: 'media',
      id: image.id,
      data: { showsStudent: 'no' },
      overrideAccess: false,
      user: publisher,
    })
    const after = await publicStory(story.id)
    expect(populated(after.featuredImage)).toBe(true)
    expect(populated((after.layout![0] as { image: unknown }).image)).toBe(true)
  })

  it('a checked image without alternative text stays out until it has some (AC-024)', async () => {
    const image = await upload({ alt: '  ' })
    expect(image.alt).toBeNull()
    await payload.update({
      collection: 'media',
      id: image.id,
      data: { showsStudent: 'no' },
      overrideAccess: false,
      user: publisher,
    })
    expect(await publicRead(image.id)).toBeNull()
    await payload.update({
      collection: 'media',
      id: image.id,
      data: { alt: 'Pupils planting trees' },
      overrideAccess: false,
      user: contributor,
    })
    expect((await publicRead(image.id))?.id).toBe(image.id)
  })

  it('the workflow panel learns which images will not show yet, and why', async () => {
    const { imagesNotShown } = await import('../../src/modules/cms/media')
    const waiting = await upload()
    const ready = await answered({ showsStudent: 'no' })
    const story = await storyWith(waiting.id)
    const req = await createLocalReq({ user: contributor as never }, payload)
    const doc = {
      ...story,
      layout: [...(story.layout ?? []), { blockType: 'image', image: ready.id }],
    }
    expect(await imagesNotShown(req, doc)).toEqual([{ id: waiting.id, issue: 'not-checked' }])
  })
})

describe('review of 2026-10-01', () => {
  it('a story cannot use an image of another site, through the API either (finding 1)', async () => {
    const trust = (await one('sites', 'trust')).id as number
    const trustImage = await upload({ site: trust }, trustContributor)
    await expect(
      payload.create({
        collection: 'stories',
        data: {
          title: 'Tree day',
          slug: `s-${randomUUID().slice(0, 8)}`,
          site: main,
          summary: 'Planting trees.',
          date: '2026-03-01T00:00:00.000Z',
          featuredImage: trustImage.id,
        },
        draft: true,
        overrideAccess: false,
        user: contributor,
      }),
    ).rejects.toThrow(/images of this site only/)
  })

  it('a write with no signed-in person is refused unless it is the import (finding 2)', async () => {
    await expect(
      payload.create({
        collection: 'media',
        data: { site: main, showsStudent: 'no' } as never,
        file: file(),
        overrideAccess: true,
      }),
    ).rejects.toThrow(/roles do not cover/)
  })
})

describe('smaller copies (D-087)', () => {
  it('an upload gets WebP copies up to its own width, and none wider', async () => {
    const sharp = (await import('sharp')).default
    const data = await sharp({
      create: { width: 1000, height: 500, channels: 3, background: { r: 10, g: 120, b: 60 } },
    })
      .png()
      .toBuffer()
    const image = await payload.create({
      collection: 'media',
      data: { site: main, alt: 'A green field' } as never,
      file: {
        data,
        mimetype: 'image/png',
        name: `field-${randomUUID().slice(0, 8)}.png`,
        size: data.length,
      },
      overrideAccess: false,
      user: contributor,
    })
    const sizes = image.sizes as Record<string, { width?: number | null; mimeType?: string | null }>
    expect(sizes.thumbnail).toMatchObject({ width: 400, mimeType: 'image/webp' })
    expect(sizes.card).toMatchObject({ width: 800, mimeType: 'image/webp' })
    expect(sizes.medium?.width ?? null).toBeNull()
    expect(sizes.large?.width ?? null).toBeNull()
  })

  it('the sizes script may add sizes and nothing else, with no signed-in person', async () => {
    const { SIZES_CONTEXT } = await import('../../src/modules/cms/media')
    const image = await upload()
    await expect(
      payload.update({
        collection: 'media',
        id: image.id,
        data: { showsStudent: 'no' },
        overrideAccess: true,
        context: { [SIZES_CONTEXT]: true },
      }),
    ).rejects.toThrow(/Only image sizes/)
  })
})

describe('pnpm media:sizes (D-087)', () => {
  it('adds the copies of an image stored before sizes existed, files and record', async () => {
    const { existsSync } = await import('node:fs')
    const path = (await import('node:path')).default
    const sharp = (await import('sharp')).default
    const { SIZES_CONTEXT } = await import('../../src/modules/cms/media')
    const { makeSizes } = await import('../../src/modules/cms/image-sizes')
    const { mediaDir } = await import('../../src/collections/Media')
    const data = await sharp({
      create: { width: 900, height: 600, channels: 3, background: { r: 200, g: 40, b: 40 } },
    })
      .jpeg()
      .toBuffer()
    const image = await payload.create({
      collection: 'media',
      data: { site: main, alt: 'A red wall' } as never,
      file: {
        data,
        mimetype: 'image/jpeg',
        name: `wall-${randomUUID().slice(0, 8)}.jpg`,
        size: data.length,
      },
      overrideAccess: false,
      user: contributor,
    })
    const sizes = await makeSizes(mediaDir(), image.filename!)
    expect(sizes.card).toMatchObject({ width: 800, height: 533, mimeType: 'image/webp' })
    expect(sizes.medium.filename).toBeNull()
    await payload.update({
      collection: 'media',
      id: image.id,
      data: { sizes } as never,
      overrideAccess: true,
      context: { [SIZES_CONTEXT]: true },
    })
    const after = await payload.findByID({
      collection: 'media',
      id: image.id,
      overrideAccess: true,
    })
    const card = (after.sizes as Record<string, { filename?: string | null }>).card
    expect(card?.filename).toBe(sizes.card.filename)
    expect(existsSync(path.join(mediaDir(), card!.filename!))).toBe(true)
  })
})

describe('phone photos (review of 2026-10-01)', () => {
  it('a sideways photo with a rotation flag is stored upright, with no copy wider than itself', async () => {
    const sharp = (await import('sharp')).default
    // Stored 2000 wide by 1200 high, flagged to be shown rotated: really 1200 wide by 2000 high.
    const data = await sharp({
      create: { width: 2000, height: 1200, channels: 3, background: { r: 30, g: 30, b: 200 } },
    })
      .jpeg()
      .withMetadata({ orientation: 6 })
      .toBuffer()
    const image = await payload.create({
      collection: 'media',
      data: { site: main, alt: 'A blue sky' } as never,
      file: {
        data,
        mimetype: 'image/jpeg',
        name: `sky-${randomUUID().slice(0, 8)}.jpg`,
        size: data.length,
      },
      overrideAccess: false,
      user: contributor,
    })
    expect(image).toMatchObject({ width: 1200, height: 2000 })
    const sizes = image.sizes as Record<string, { width?: number | null }>
    expect(sizes.medium?.width).toBe(1200)
    expect(sizes.large?.width ?? null).toBeNull()
  })
})

describe('empty texts (review of D-089, finding 1)', () => {
  it('an empty consent or alt text written past the save hooks still keeps an image private', async () => {
    const image = await answered({ showsStudent: 'yes', consentReference: 'Photo consent v2' })
    expect((await publicRead(image.id))?.id).toBe(image.id)
    // As a row from before the trimming, or a direct write: empty, not null.
    await payload.db.updateOne({
      collection: 'media',
      id: image.id,
      data: { consentReference: '' },
    })
    expect(await publicRead(image.id)).toBeNull()
    await payload.db.updateOne({
      collection: 'media',
      id: image.id,
      data: { consentReference: 'Photo consent v2', alt: '' },
    })
    expect(await publicRead(image.id)).toBeNull()
  })
})

describe('a consent assumed for development (A-062; review of 2026-10-20, finding 1)', () => {
  const env = async () => (await import('../../src/modules/system/env')).getEnv()
  const media = () => import('../../src/modules/cms/media')

  /** Runs `fn` as if this were production, then puts the test environment back. */
  async function asProduction<T>(fn: () => Promise<T>): Promise<T> {
    const e = await env()
    const was = e.IADP_ENV
    ;(e as { IADP_ENV: string }).IADP_ENV = 'production'
    try {
      return await fn()
    } finally {
      ;(e as { IADP_ENV: string }).IADP_ENV = was
    }
  }

  it('the script may write the assumed consent and nothing else, with no signed-in person', async () => {
    const { ASSUME_DEV_CONTEXT, ASSUMED_CONSENT } = await media()
    const image = await upload({ alt: 'Sports day' })
    const assume = (data: Record<string, unknown>) =>
      payload.update({
        collection: 'media',
        id: image.id,
        data,
        overrideAccess: true,
        context: { [ASSUME_DEV_CONTEXT]: true },
      })
    await expect(
      assume({ showsStudent: 'yes', consentReference: ASSUMED_CONSENT, alt: 'Changed' }),
    ).rejects.toThrow(/Only the assumed values/)
    await expect(assume({ showsStudent: 'no' })).rejects.toThrow(/Only the assumed values/)
    await expect(
      assume({ showsStudent: 'yes', consentReference: 'Photo consent v2' }),
    ).rejects.toThrow(/Only the assumed values/)
    const done = await assume({ showsStudent: 'yes', consentReference: ASSUMED_CONSENT })
    expect(done).toMatchObject({ showsStudent: 'yes', alt: 'Sports day' })
    // In tests, as in local development and staging, it counts: the public reads the image.
    expect((await publicRead(image.id))?.id).toBe(image.id)
    const audit = await payload.find({
      collection: 'audit-events',
      where: {
        and: [{ action: { equals: 'media.consent' } }, { subjectId: { equals: String(image.id) } }],
      },
      overrideAccess: true,
    })
    expect(audit.docs[0]).toMatchObject({ actorLabel: 'system' })
  })

  it('in production it is never public, never written, and the script context is refused', async () => {
    const { ASSUME_DEV_CONTEXT, ASSUMED_CONSENT } = await media()
    const image = await upload({ alt: 'Sports day' })
    await payload.update({
      collection: 'media',
      id: image.id,
      data: { showsStudent: 'yes', consentReference: ASSUMED_CONSENT },
      overrideAccess: true,
      context: { [ASSUME_DEV_CONTEXT]: true },
    })
    await asProduction(async () => {
      expect(await publicRead(image.id)).toBeNull()
      const other = await upload({ alt: 'Field' })
      await expect(
        payload.update({
          collection: 'media',
          id: other.id,
          data: { showsStudent: 'yes', consentReference: ASSUMED_CONSENT },
          overrideAccess: false,
          user: publisher,
        }),
      ).rejects.toThrow(/for development only/)
      await expect(
        payload.update({
          collection: 'media',
          id: other.id,
          data: { showsStudent: 'yes', consentReference: ASSUMED_CONSENT },
          overrideAccess: true,
          context: { [ASSUME_DEV_CONTEXT]: true },
        }),
      ).rejects.toThrow()
      // A real consent replaces the assumed one, and the image is public again.
      await payload.update({
        collection: 'media',
        id: image.id,
        data: { consentReference: 'Photo consent v2, 2026-09-01' },
        overrideAccess: false,
        user: publisher,
      })
      expect((await publicRead(image.id))?.id).toBe(image.id)
    })
  })
})

describe('a description assumed for development (A-066)', () => {
  const media = () => import('../../src/modules/cms/media')

  it('the script may fill an empty description and answer an unchecked image, and nothing else', async () => {
    const { ASSUME_DEV_CONTEXT, ASSUMED_ALT, ASSUMED_CONSENT } = await media()
    const image = await upload({ alt: null })
    const assume = (data: Record<string, unknown>) =>
      payload.update({
        collection: 'media',
        id: image.id,
        data,
        overrideAccess: true,
        context: { [ASSUME_DEV_CONTEXT]: true },
      })
    // Not another text, and not over a real one.
    await expect(assume({ alt: 'Something else' })).rejects.toThrow(/Only the assumed values/)
    const done = await assume({
      alt: ASSUMED_ALT,
      showsStudent: 'yes',
      consentReference: ASSUMED_CONSENT,
    })
    expect(done).toMatchObject({ alt: ASSUMED_ALT, showsStudent: 'yes' })
    expect((await publicRead(image.id))?.id).toBe(image.id)
    const described = await upload({ alt: 'Sports day' })
    await expect(
      payload.update({
        collection: 'media',
        id: described.id,
        data: { alt: ASSUMED_ALT },
        overrideAccess: true,
        context: { [ASSUME_DEV_CONTEXT]: true },
      }),
    ).rejects.toThrow(/Only the assumed values/)
  })

  it('in production an assumed description is no description, and cannot be typed', async () => {
    const { ASSUMED_ALT } = await media()
    const e = (await import('../../src/modules/system/env')).getEnv() as { IADP_ENV: string }
    const image = await answered({ showsStudent: 'no' }, { alt: ASSUMED_ALT })
    expect((await publicRead(image.id))?.id).toBe(image.id)
    const was = e.IADP_ENV
    e.IADP_ENV = 'production'
    try {
      expect(await publicRead(image.id)).toBeNull()
      const other = await upload()
      await expect(
        payload.update({
          collection: 'media',
          id: other.id,
          data: { alt: ASSUMED_ALT },
          overrideAccess: false,
          user: contributor,
        }),
      ).rejects.toThrow(/for development only/)
    } finally {
      e.IADP_ENV = was
    }
  })
})
