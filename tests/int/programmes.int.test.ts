// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T08:50Z | Version: 2 (2026-10-06: an Arabic block must hold Arabic, F-019)
// Integration tests of programmes against the test database (F-011: R-071, AC-015; A-052). A
// programme is a page of the kind "programme": it publishes only through the workflow (R-046) and
// only with its range, curriculum summary and call to action; programme lists show the site's
// published programmes in their order; a card image is of the page's own site (D-023); the import
// brings the four programme pages of D-073 in as programmes and leaves facts a person filled in.
// Synthetic accounts and a made-up package (R-041).
import { randomUUID } from 'node:crypto'

import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { formatCsv } from '../../src/modules/migration/csv'
import { buildLoadPlan } from '../../src/modules/migration/wordpress/load-plan'
import { runLoad } from '../../src/modules/migration/wordpress/load'
import { buildPackage } from '../../src/modules/migration/wordpress/package'
import type { Page } from '../../src/payload-types'

let payload: Payload
let service: typeof import('../../src/modules/workflow/service')
let programmes: typeof import('../../src/modules/cms/programmes')

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  service = await import('../../src/modules/workflow/service')
  programmes = await import('../../src/modules/cms/programmes')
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
      email: `programmes-${randomUUID()}@example.test`,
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

const FACTS = {
  ageRange: 'Ages 2 to 5',
  curriculum: 'Play-based learning.',
  outcomes: [{ text: 'Counts to twenty' }],
}

// A 1 by 1 transparent PNG.
const PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='

let author: Staff
let reviewer: Staff
let publisher: Staff
let main: number
let trust: number

beforeAll(async () => {
  author = await staff(['content-contributor'], 'main')
  reviewer = await staff(['content-reviewer'], 'main')
  publisher = await staff(['publisher'], 'main')
  main = (await one('sites', 'main')).id as number
  trust = (await one('sites', 'trust')).id as number
})

async function newProgramme(data: Record<string, unknown> = {}) {
  const slug = `en/explore/p-${short()}`
  return payload.create({
    collection: 'pages',
    data: {
      title: `Programme ${slug}`,
      slug,
      site: main,
      kind: 'programme',
      hero: { heading: 'A programme' },
      ...data,
    } as never,
    draft: true,
    overrideAccess: false,
    user: author,
  })
}

async function step(user: Staff, id: number, transition: string) {
  const req = await createLocalReq({ user: user as never }, payload)
  return service.applyTransition(req, { collection: 'pages', id, transition })
}

async function publish(id: number) {
  await step(author, id, 'submit')
  await step(reviewer, id, 'approve')
  await step(publisher, id, 'publish')
}

describe('programmes (F-011, AC-015)', () => {
  it('a new programme carries the admissions call to action by default', async () => {
    const page = await newProgramme()
    expect(page.kind).toBe('programme')
    expect(page.programme?.callToAction).toEqual(programmes.PROGRAMME_CTA_DEFAULT)
  })

  it('is not published without its range and curriculum summary, and is with them', async () => {
    const page = await newProgramme()
    await step(author, page.id, 'submit')
    await step(reviewer, page.id, 'approve')
    await expect(step(publisher, page.id, 'publish')).rejects.toThrow(
      /needs an age range or a year range, a curriculum summary/,
    )

    const ready = await newProgramme({ programme: FACTS })
    await publish(ready.id)
    const seen = await payload.find({
      collection: 'pages',
      where: { slug: { equals: ready.slug } },
      overrideAccess: false,
    })
    expect(seen.docs[0]?.programme).toMatchObject({
      ageRange: 'Ages 2 to 5',
      curriculum: 'Play-based learning.',
      callToAction: programmes.PROGRAMME_CTA_DEFAULT,
    })
  })

  // F-019 (A-057): an Arabic text block must hold Arabic when the page is published.
  it('a page whose Arabic block holds no Arabic is not published; with Arabic it is', async () => {
    const wrong = await newProgramme({
      kind: 'page',
      layout: [{ blockType: 'arabicText', text: 'Not Arabic', kind: 'arabic' }],
    })
    await step(author, wrong.id, 'submit')
    await step(reviewer, wrong.id, 'approve')
    await expect(step(publisher, wrong.id, 'publish')).rejects.toThrow()
    const right = await newProgramme({
      kind: 'page',
      layout: [{ blockType: 'arabicText', text: 'بسم الله', kind: 'arabic' }],
    })
    await publish(right.id)
    const stored = await payload.findByID({
      collection: 'pages',
      id: right.id,
      overrideAccess: true,
    })
    expect(stored._status).toBe('published')
  })

  it('a plain page publishes without programme facts', async () => {
    const page = await newProgramme({ kind: 'page' })
    await publish(page.id)
    const stored = await payload.findByID({
      collection: 'pages',
      id: page.id,
      overrideAccess: true,
    })
    expect(stored._status).toBe('published')
  })

  it('lists only published programmes of the site, in their order', async () => {
    const second = await newProgramme({ programme: { ...FACTS, order: 2 } })
    const first = await newProgramme({ programme: { ...FACTS, order: 1 } })
    const draft = await newProgramme({ programme: { ...FACTS, order: 0 } })
    await publish(second.id)
    await publish(first.id)
    const listed = (await programmes.listProgrammes(payload, main)).map((p) => p.id)
    expect(listed.indexOf(first.id)).toBeGreaterThanOrEqual(0)
    expect(listed.indexOf(first.id)).toBeLessThan(listed.indexOf(second.id))
    expect(listed).not.toContain(draft.id)
    const trustListed = (await programmes.listProgrammes(payload, trust)).map((p) => p.id)
    expect(trustListed).not.toContain(first.id)
  })

  it('a programme with no order comes after those with one', async () => {
    const unordered = await newProgramme({ programme: FACTS })
    const ordered = await newProgramme({ programme: { ...FACTS, order: 99 } })
    await publish(unordered.id)
    await publish(ordered.id)
    const listed = (await programmes.listProgrammes(payload, main)).map((p) => p.id)
    expect(listed.indexOf(ordered.id)).toBeLessThan(listed.indexOf(unordered.id))
  })

  // Review of 2026-10-06, finding 1: a save that is not a draft writes the live record. Payload
  // carries the stored "published" status into it, so the workflow guard refuses it as a publish.
  it('a published programme cannot be emptied by a direct edit; a draft edit leaves it public as it was', async () => {
    const page = await newProgramme({ programme: FACTS })
    await publish(page.id)
    await expect(
      payload.update({
        collection: 'pages',
        id: page.id,
        data: { programme: { ...FACTS, curriculum: '' } } as never,
        overrideAccess: false,
        user: author,
      }),
    ).rejects.toThrow(/workflow panel/)
    await payload.update({
      collection: 'pages',
      id: page.id,
      data: { programme: { ...FACTS, curriculum: '' } } as never,
      draft: true,
      overrideAccess: false,
      user: author,
    })
    const live = await payload.find({
      collection: 'pages',
      where: { id: { equals: page.id } },
      overrideAccess: false,
    })
    expect(live.docs[0]?.programme?.curriculum).toBe('Play-based learning.')
  })

  it("a page's programme list gets the programmes; other blocks are left as they are", async () => {
    const blocks = await programmes.withProgrammeLists(payload, main, [
      { blockType: 'programmeList' },
      { blockType: 'quote' },
    ])
    expect(Array.isArray((blocks[0] as { programmes?: unknown[] }).programmes)).toBe(true)
    expect(blocks[1]).toEqual({ blockType: 'quote' })
  })

  it('refuses a card image of another site (D-023)', async () => {
    const image = await payload.create({
      collection: 'media',
      data: { alt: 'Synthetic', site: trust } as never,
      file: {
        data: Buffer.from(PNG, 'base64'),
        mimetype: 'image/png',
        name: `p-${short()}.png`,
        size: 68,
      },
      overrideAccess: false,
      user: await staff(['trust-content-editor'], 'trust'),
    })
    await expect(newProgramme({ programme: { ...FACTS, cardImage: image.id } })).rejects.toThrow(
      /images of this site only/,
    )
  })
})

describe('the import brings the programme pages in as programmes (D-073, A-052)', () => {
  // Each test its own programme page of D-073, so their legacy keys never meet.
  const fixture = (ID: number) => {
    const tag = short()
    const raw = {
      wp_posts: [
        {
          ID,
          post_type: 'page',
          post_status: 'publish',
          post_content: '<p>Synthetic programme text (Ages 2-5).</p>',
          post_parent: 0,
          post_mime_type: '',
          post_title: 'Synthetic Early Years',
          post_name: `early-years-${tag}`,
          post_excerpt: '',
          post_date_gmt: '2025-05-11 07:56:22',
        },
      ],
      wp_postmeta: [],
      wp_terms: [],
      wp_term_taxonomy: [],
      wp_term_relationships: [],
    }
    const inventory = formatCsv([
      ['key', 'type', 'url', 'wp_id', 'disposition', 'target_url', 'approval'],
      [
        `page-${ID}`,
        'page',
        `https://iman.academy/en/explore/early-years-${tag}/`,
        String(ID),
        'keep',
        '',
        'D-084',
      ],
    ])
    const byKey = async () =>
      (
        await payload.find({
          collection: 'pages',
          where: { legacySourceKey: { equals: `wordpress:page:${ID}` } },
          draft: true,
          overrideAccess: true,
        })
      ).docs as Page[]
    return { pkg: buildPackage(raw as never, []), inventory, byKey }
  }

  it('turns a draft imported before programmes existed into a programme on the next run', async () => {
    const { pkg, inventory, byKey } = fixture(3731)
    const before = buildLoadPlan(pkg, inventory)
    // As the import of 2026-09-30 planned it: no kind.
    for (const item of before.items) delete (item.data as { kind?: string }).kind
    await runLoad(payload, before, main)
    const [old] = await byKey()
    expect(old?.kind).toBe('page')
    const rerun = await runLoad(payload, buildLoadPlan(pkg, inventory), main)
    expect(rerun.items.pages).toMatchObject({ updated: 1, failed: 0 })
    const [after] = await byKey()
    expect(after?.kind).toBe('programme')
  })

  it('imports it as a draft programme with no facts guessed, and leaves facts a person filled in', async () => {
    const ID = 3705
    const { pkg, inventory, byKey } = fixture(ID)
    const result = await runLoad(payload, buildLoadPlan(pkg, inventory), main)
    expect(result.items.pages).toMatchObject({ created: 1, failed: 0 })
    const [page] = await byKey()
    expect(page).toMatchObject({ kind: 'programme', _status: 'draft' })
    expect(page!.programme?.ageRange ?? null).toBeNull()
    expect(page!.programme?.curriculum ?? null).toBeNull()

    // A person fills in the facts; the source then changes (as at the content freeze).
    await payload.update({
      collection: 'pages',
      id: page!.id,
      data: { programme: { ...FACTS } } as never,
      draft: true,
      overrideAccess: true,
    })
    pkg.posts.get(ID)!.title = 'Changed at the source'
    const rerun = await runLoad(payload, buildLoadPlan(pkg, inventory), main)
    expect(rerun.items.pages['edited-left']).toBe(1)
    const [after] = await byKey()
    expect(after!.programme?.ageRange).toBe('Ages 2 to 5')
    expect(after!.title).toBe('Synthetic Early Years')
  })
})
