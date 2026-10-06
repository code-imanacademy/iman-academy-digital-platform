// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T14:50Z | Version: 1
// Integration tests of documents and downloads against the test database (F-018: R-078, AC-022;
// A-054). A document's address serves its current file once published through the workflow
// (R-046); a new version reaches the public only when the document is published again, and the
// previous version stays stored and listed for staff; a version is never replaced or deleted; the
// public never reads the versions; only PDFs; a page cannot take a document address. Synthetic
// accounts and made-up files (R-041).
import { randomUUID } from 'node:crypto'

import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload
let service: typeof import('../../src/modules/workflow/service')
let documents: typeof import('../../src/modules/cms/documents')
let route: typeof import('../../src/app/(frontend)/en/documents/[slug]/route')

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  service = await import('../../src/modules/workflow/service')
  documents = await import('../../src/modules/cms/documents')
  route = await import('../../src/app/(frontend)/en/documents/[slug]/route')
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
      email: `documents-${randomUUID()}@example.test`,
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

/** A small, made-up PDF whose text names its version. */
const pdf = (label: string) =>
  Buffer.from(
    `%PDF-1.4\n% synthetic ${label}\n1 0 obj<<>>endobj\nxref\n0 1\n0000000000 65535 f \ntrailer<<>>\nstartxref\n0\n%%EOF\n`,
  )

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

async function newDocument(data: Record<string, unknown> = {}) {
  return payload.create({
    collection: 'documents',
    data: {
      title: 'Synthetic admission form',
      slug: `d-${short()}`,
      site: main,
      category: 'admissions',
      ...data,
    } as never,
    draft: true,
    overrideAccess: false,
    user: author,
  })
}

async function upload(document: number, label: string, mimetype = 'application/pdf') {
  const data = mimetype === 'application/pdf' ? pdf(label) : Buffer.from('plain text')
  return payload.create({
    collection: 'document-files',
    data: { document, site: main, note: label } as never,
    file: { data, mimetype, name: `${label}-${short()}.pdf`, size: data.length },
    overrideAccess: false,
    user: author,
  })
}

const setCurrent = (id: number, current: number) =>
  payload.update({
    collection: 'documents',
    id,
    data: { current } as never,
    draft: true,
    overrideAccess: false,
    user: author,
  })

async function step(user: Staff, id: number, transition: string) {
  const req = await createLocalReq({ user: user as never }, payload)
  return service.applyTransition(req, { collection: 'documents', id, transition })
}

async function publish(id: number) {
  await step(author, id, 'submit')
  await step(reviewer, id, 'approve')
  await step(publisher, id, 'publish')
}

/** What a visitor gets at the document's address. */
async function visit(slug: string) {
  const response = await route.GET(
    new Request(`http://localhost/en/documents/${slug}`, { headers: { host: 'localhost' } }),
    { params: Promise.resolve({ slug }) },
  )
  return { status: response.status, body: Buffer.from(await response.arrayBuffer()).toString() }
}

describe('documents (F-018, AC-022)', () => {
  it('a new version reaches the address only once published, and the old one stays for staff', async () => {
    const doc = await newDocument()
    const v1 = await upload(doc.id, 'version-one')
    await setCurrent(doc.id, v1.id)
    expect((await visit(doc.slug)).status).toBe(404) // a draft is not public
    await publish(doc.id)
    const first = await visit(doc.slug)
    expect(first.status).toBe(200)
    expect(first.body).toContain('synthetic version-one')

    const v2 = await upload(doc.id, 'version-two')
    await setCurrent(doc.id, v2.id)
    expect((await visit(doc.slug)).body).toContain('synthetic version-one') // until published
    await publish(doc.id)
    const second = await visit(doc.slug)
    expect(second.body).toContain('synthetic version-two')

    // The previous version is still stored, and listed in the document's history for staff.
    const stored = await payload.findByID({
      collection: 'document-files',
      id: v1.id,
      overrideAccess: false,
      user: author,
    })
    expect(stored.id).toBe(v1.id)
    const withHistory = await payload.findByID({
      collection: 'documents',
      id: doc.id,
      draft: true,
      depth: 0,
      overrideAccess: false,
      user: author,
    })
    const history = (withHistory.history?.docs ?? []).map((d) => (typeof d === 'object' ? d.id : d))
    expect(history).toEqual(expect.arrayContaining([v1.id, v2.id]))
  })

  it('the public never reads the versions themselves', async () => {
    const doc = await newDocument()
    const v1 = await upload(doc.id, 'public-check')
    await setCurrent(doc.id, v1.id)
    await publish(doc.id)
    await expect(
      payload.find({ collection: 'document-files', overrideAccess: false }),
    ).rejects.toThrow(/not allowed/)
    await expect(
      payload.findByID({ collection: 'document-files', id: v1.id, overrideAccess: false }),
    ).rejects.toThrow(/not allowed/)
  })

  it('is not published without a current file', async () => {
    const doc = await newDocument()
    await step(author, doc.id, 'submit')
    await step(reviewer, doc.id, 'approve')
    await expect(step(publisher, doc.id, 'publish')).rejects.toThrow(/current file/)
  })

  it("refuses another document's version as the current file", async () => {
    const other = await newDocument()
    const theirs = await upload(other.id, 'theirs')
    const doc = await newDocument()
    await expect(setCurrent(doc.id, theirs.id)).rejects.toThrow(/own versions/)
  })

  it('never replaces a stored version, never moves it, and never deletes it', async () => {
    const doc = await newDocument()
    const v1 = await upload(doc.id, 'fixed')
    const data = pdf('replacement')
    await expect(
      payload.update({
        collection: 'document-files',
        id: v1.id,
        data: {},
        file: { data, mimetype: 'application/pdf', name: 'replacement.pdf', size: data.length },
        overrideAccess: false,
        user: author,
      }),
    ).rejects.toThrow(/never replaced/)
    const other = await newDocument()
    await expect(
      payload.update({
        collection: 'document-files',
        id: v1.id,
        data: { document: other.id } as never,
        overrideAccess: false,
        user: author,
      }),
    ).rejects.toThrow(/stays with its document/)
    await expect(
      payload.delete({
        collection: 'document-files',
        id: v1.id,
        overrideAccess: false,
        user: publisher,
      }),
    ).rejects.toThrow()
    await expect(
      payload.delete({
        collection: 'documents',
        id: doc.id,
        overrideAccess: false,
        user: publisher,
      }),
    ).rejects.toThrow()
  })

  // Review of 2026-10-06, finding 5: the site rule holds for uploads too.
  it("staff of another site cannot add a version to this site's document", async () => {
    const doc = await newDocument()
    const trustEditor = await staff(['trust-content-editor'], 'trust')
    const trust = (await one('sites', 'trust')).id
    const data = pdf('other-site')
    for (const site of [main, trust])
      await expect(
        payload.create({
          collection: 'document-files',
          data: { document: doc.id, site } as never,
          file: { data, mimetype: 'application/pdf', name: `x-${short()}.pdf`, size: data.length },
          overrideAccess: false,
          user: trustEditor,
        }),
      ).rejects.toThrow()
  })

  it('takes PDFs only', async () => {
    const doc = await newDocument()
    await expect(upload(doc.id, 'not-a-pdf', 'text/plain')).rejects.toThrow()
  })

  it('lists listed documents only; an unlisted one still answers at its address', async () => {
    const listed = await newDocument({ category: 'policies' })
    const unlisted = await newDocument({ category: 'policies', visibility: 'unlisted' })
    for (const doc of [listed, unlisted]) {
      const file = await upload(doc.id, `v-${doc.slug}`)
      await setCurrent(doc.id, file.id)
      await publish(doc.id)
    }
    const ids = (await documents.listDocuments(payload, main, 'policies')).map((d) => d.id)
    expect(ids).toContain(listed.id)
    expect(ids).not.toContain(unlisted.id)
    expect((await visit(unlisted.slug)).status).toBe(200)
    const forms = (await documents.listDocuments(payload, main, 'forms')).map((d) => d.id)
    expect(forms).not.toContain(listed.id)
  })

  it('an unknown address answers 404', async () => {
    expect((await visit(`no-such-${short()}`)).status).toBe(404)
  })

  it('a page cannot take a document address, but /en/documents stays a page', async () => {
    await expect(
      payload.create({
        collection: 'pages',
        data: {
          title: 'Clash',
          slug: `en/documents/${short()}`,
          site: main,
          hero: { heading: 'Clash' },
        },
        draft: true,
        overrideAccess: false,
        user: author,
      }),
    ).rejects.toThrow(/or document pages/)
    const list = await payload.create({
      collection: 'pages',
      data: {
        title: 'Documents',
        slug: `en/documents`,
        site: main,
        hero: { heading: 'Documents' },
      },
      draft: true,
      overrideAccess: false,
      user: author,
    })
    expect(list.slug).toBe('en/documents')
  })
})
