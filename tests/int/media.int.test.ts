// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-01T08:45Z | Version: 1
// Integration tests of the media library against the test database (F-020: R-080, AC-024, D-086,
// D-047; U-083's recommendation). The public reads an image only once a person has said whether it
// shows a student, and a student image only with a consent reference; consent is recorded by a
// publisher of the image's site and audited; a file is never replaced or deleted; publishing a
// story whose image is not ready is refused, naming the image. Synthetic accounts and a generated
// one-pixel image (R-041).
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
  publisher = await staff(['publisher', 'content-contributor'], 'main')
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

  it('once a person says it shows no student, the public reads it, without consent fields', async () => {
    const image = await upload({ showsStudent: 'no' })
    const seen = await publicRead(image.id)
    expect(seen?.id).toBe(image.id)
    expect(seen).not.toHaveProperty('showsStudent')
    expect(seen).not.toHaveProperty('consentReference')
  })

  it('a student image is public only with a consent reference', async () => {
    const image = await upload({ showsStudent: 'yes' })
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

describe('consent is a publisher decision, audited (D-086, U-083)', () => {
  it('a contributor cannot record a consent, or say a student image is not one', async () => {
    await expect(
      upload({ showsStudent: 'yes', consentReference: 'Photo consent v2, 2026-09-01' }),
    ).rejects.toThrow(/Only a publisher/)
    const image = await upload({ showsStudent: 'yes' })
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
    const image = await upload({ showsStudent: 'yes' })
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

describe('publishing with images (AC-024, U-083)', () => {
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

  it('is refused while an image is not checked, naming it, and the story stays unpublished', async () => {
    const image = await upload()
    const story = await storyWith(image.id)
    await expect(toPublish(story.id)).rejects.toThrow(
      new RegExp(`image ${image.id} is not yet checked`),
    )
    const after = await payload.findByID({
      collection: 'stories',
      id: story.id,
      overrideAccess: true,
    })
    expect(after._status).not.toBe('published')
  })

  it('is refused for an image with no alternative text that is not decorative', async () => {
    const image = await upload({ alt: '', showsStudent: 'no' })
    const story = await storyWith(image.id)
    await expect(toPublish(story.id)).rejects.toThrow(/no alternative text/)
  })

  it('goes ahead once every image is ready, and the public page gets the image', async () => {
    const image = await upload({ showsStudent: 'no' })
    const story = await storyWith(image.id)
    await toPublish(story.id)
    const published = await payload.find({
      collection: 'stories',
      where: { id: { equals: story.id } },
      depth: 1,
      overrideAccess: false,
    })
    const doc = published.docs[0]!
    expect(typeof doc.featuredImage === 'object' && doc.featuredImage?.id).toBe(image.id)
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
