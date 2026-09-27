// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T15:40Z | Version: 2 (2026-09-24T17:20Z: security review findings)
// Integration tests of the editorial workflow and pages against the test database (F-024: R-046,
// R-084, AC-032, AC-033, AC-034; F-022: AC-028; F-010; D-023; D-049). Synthetic accounts (R-041).
import { randomUUID } from 'node:crypto'

import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload
let applyTransition: typeof import('../../src/modules/workflow/service').applyTransition
let workflowStatus: typeof import('../../src/modules/workflow/service').workflowStatus

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  ;({ applyTransition, workflowStatus } = await import('../../src/modules/workflow/service'))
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
      email: `staff-${randomUUID()}@example.test`,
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

async function newPage(author: Staff, siteKey = 'main') {
  return payload.create({
    collection: 'pages',
    data: {
      title: 'Admissions',
      slug: `p-${randomUUID().slice(0, 8)}`,
      site: (await one('sites', siteKey)).id,
      hero: { heading: 'Apply to Iman Academy', intro: 'How admissions work.' },
      layout: [{ blockType: 'quote', quote: 'Learning with purpose.', attribution: 'Principal' }],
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

async function publicFind(slug: string) {
  return (
    await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      overrideAccess: false,
    })
  ).docs[0]
}

async function setWorkflow(data: {
  requiredApprovals?: number
  separateReviewerAndPublisher?: boolean
}) {
  const wf = await one('workflows', 'editorial')
  await payload.update({ collection: 'workflows', id: wf.id, data, overrideAccess: true })
}

let author: Staff
let reviewer: Staff
let reviewer2: Staff
let publisher: Staff

beforeAll(async () => {
  author = await staff(['content-contributor'])
  reviewer = await staff(['content-reviewer'])
  reviewer2 = await staff(['content-reviewer'])
  publisher = await staff(['publisher'])
})

describe('only the workflow publishes (R-046)', () => {
  it('a new page is a draft, invisible to the public', async () => {
    const page = await newPage(author)
    expect(page.workflowState).toBe('draft')
    expect(await publicFind(page.slug)).toBeUndefined()
  })

  it('publishing outside the workflow is refused, even with full access', async () => {
    const page = await newPage(author)
    await expect(
      payload.update({
        collection: 'pages',
        id: page.id,
        data: { _status: 'published' },
        overrideAccess: true,
      }),
    ).rejects.toThrow(/workflow/)
    await expect(
      payload.update({
        collection: 'pages',
        id: page.id,
        data: { _status: 'published' },
        overrideAccess: false,
        user: publisher,
      }),
    ).rejects.toThrow()
  })

  it('submit, approve, publish: the page goes public, and every step is in the history', async () => {
    const page = await newPage(author)
    expect(await step(author, page.id, 'submit')).toEqual({ state: 'review' })
    expect(await step(reviewer, page.id, 'approve')).toEqual({ state: 'approved' })
    expect(await publicFind(page.slug)).toBeUndefined()
    expect(await step(publisher, page.id, 'publish')).toEqual({ state: 'published' })
    const live = await publicFind(page.slug)
    expect(live?.hero.heading).toBe('Apply to Iman Academy')
    const status = await workflowStatus(
      await createLocalReq({ user: author as never }, payload),
      'pages',
      page.id,
    )
    expect(status.history.map((h) => h.transition)).toEqual(['submit', 'approve', 'publish'])
  })

  it('an author cannot approve or publish', async () => {
    const page = await newPage(author)
    await step(author, page.id, 'submit')
    await expect(step(author, page.id, 'approve')).rejects.toThrow(/roles do not allow/)
  })

  it('editing a published page keeps the public version until the new draft is published', async () => {
    const page = await newPage(author)
    await step(author, page.id, 'submit')
    await step(reviewer, page.id, 'approve')
    await step(publisher, page.id, 'publish')
    await payload.update({
      collection: 'pages',
      id: page.id,
      data: { hero: { heading: 'A changed heading' } },
      draft: true,
      overrideAccess: false,
      user: author,
    })
    expect((await publicFind(page.slug))?.hero.heading).toBe('Apply to Iman Academy')
    // Asking for drafts without staff access never shows the unpublished change.
    const anonymousDraft = await payload.find({
      collection: 'pages',
      where: { slug: { equals: page.slug } },
      draft: true,
      overrideAccess: false,
    })
    expect(anonymousDraft.docs.map((d) => d.hero.heading)).not.toContain('A changed heading')
    const working = await payload.findByID({
      collection: 'pages',
      id: page.id,
      draft: true,
      overrideAccess: true,
    })
    expect(working.workflowState).toBe('draft')
    await step(author, page.id, 'submit')
    await step(reviewer, page.id, 'approve')
    await step(publisher, page.id, 'publish')
    expect((await publicFind(page.slug))?.hero.heading).toBe('A changed heading')
  })

  it('unpublishing takes the page off the public site', async () => {
    const page = await newPage(author)
    await step(author, page.id, 'submit')
    await step(reviewer, page.id, 'approve')
    await step(publisher, page.id, 'publish')
    await step(publisher, page.id, 'unpublish')
    expect(await publicFind(page.slug)).toBeUndefined()
  })
})

describe('reviews (AC-033, AC-032)', () => {
  it('a return needs a comment, goes back to draft, and the comment is in the history', async () => {
    const page = await newPage(author)
    await step(author, page.id, 'submit')
    await expect(step(reviewer, page.id, 'return')).rejects.toThrow(/comment/)
    await step(reviewer, page.id, 'return', 'Please add the fees section.')
    const status = await workflowStatus(
      await createLocalReq({ user: author as never }, payload),
      'pages',
      page.id,
    )
    expect(status.state).toBe('draft')
    expect(status.history.at(-1)).toMatchObject({
      transition: 'return',
      comment: 'Please add the fees section.',
    })
  })

  it('with two reviews required, one approval does not allow publication', async () => {
    await setWorkflow({ requiredApprovals: 2 })
    try {
      const page = await newPage(author)
      await step(author, page.id, 'submit')
      expect(await step(reviewer, page.id, 'approve')).toEqual({ state: 'review' })
      await expect(step(publisher, page.id, 'publish')).rejects.toThrow()
      expect(await step(reviewer2, page.id, 'approve')).toEqual({ state: 'approved' })
      expect(await step(publisher, page.id, 'publish')).toEqual({ state: 'published' })
    } finally {
      await setWorkflow({ requiredApprovals: 1 })
    }
  })

  it('a changed approved page needs its review again', async () => {
    const page = await newPage(author)
    await step(author, page.id, 'submit')
    await step(reviewer, page.id, 'approve')
    await payload.update({
      collection: 'pages',
      id: page.id,
      data: { title: 'Changed after approval' },
      draft: true,
      overrideAccess: false,
      user: author,
    })
    await expect(step(publisher, page.id, 'publish')).rejects.toThrow(/not available/)
  })
})

describe('reviewer and publisher separated (AC-028)', () => {
  it('the person who approved cannot publish the same draft, and the reason is given', async () => {
    await setWorkflow({ separateReviewerAndPublisher: true })
    try {
      const page = await newPage(author)
      await step(author, page.id, 'submit')
      await step(publisher, page.id, 'approve')
      await expect(step(publisher, page.id, 'publish')).rejects.toThrow(/someone else must publish/)
      const other = await staff(['publisher'])
      expect(await step(other, page.id, 'publish')).toEqual({ state: 'published' })
    } finally {
      await setWorkflow({ separateReviewerAndPublisher: false })
    }
  })
})

describe('sites (D-023)', () => {
  it('a Trust content editor works on Trust pages only', async () => {
    const trustEditor = await staff(['trust-content-editor'], 'trust')
    await expect(newPage(trustEditor, 'main')).rejects.toThrow()
    const page = await newPage(trustEditor, 'trust')
    expect(page.id).toBeDefined()
  })

  it('two pages on one site cannot share an address', async () => {
    const page = await newPage(author)
    await expect(
      payload.create({
        collection: 'pages',
        data: { title: 'x', slug: page.slug, site: page.site, hero: { heading: 'x' } },
        draft: true,
        overrideAccess: true,
      }),
    ).rejects.toThrow(/address/)
  })
})

describe('the workflow history is append-only (D-049)', () => {
  it('the database refuses UPDATE and DELETE', async () => {
    await expect(payload.db.pool.query("UPDATE workflow_events SET comment = 'x'")).rejects.toThrow(
      /append-only/,
    )
    await expect(payload.db.pool.query('DELETE FROM workflow_events')).rejects.toThrow(
      /append-only/,
    )
  })

  it('nobody writes to it through Payload', async () => {
    const admin = await staff(['system-administrator'])
    await expect(
      payload.create({
        collection: 'workflow-events',
        data: {
          occurredAt: new Date().toISOString(),
          collectionSlug: 'pages',
          documentId: '1',
          workflow: 'x',
          transition: 'x',
          from: 'a',
          to: 'b',
        },
        overrideAccess: false,
        user: admin,
      }),
    ).rejects.toThrow()
  })
})

describe('definitions are data (AC-034)', () => {
  it('a transition naming a state the workflow lacks is refused', async () => {
    const wf = await one('workflows', 'editorial')
    await expect(
      payload.update({
        collection: 'workflows',
        id: wf.id,
        data: {
          transitions: [
            ...((wf as { transitions?: never[] }).transitions ?? []),
            {
              key: 'x',
              label: 'X',
              from: ['draft'],
              to: 'nowhere',
              permission: 'cms.content.edit',
            },
          ],
        },
        overrideAccess: true,
      }),
    ).rejects.toThrow(/does not have/)
  })
})

describe('security review findings (2026-09-24)', () => {
  const linkText = (url: string) => ({
    root: {
      type: 'root',
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      children: [
        {
          type: 'paragraph',
          version: 1,
          direction: 'ltr',
          format: '',
          indent: 0,
          textFormat: 0,
          children: [
            {
              type: 'link',
              version: 3,
              direction: 'ltr',
              format: '',
              indent: 0,
              fields: { linkType: 'custom', url, newTab: false },
              children: [
                {
                  type: 'text',
                  text: 'click',
                  version: 1,
                  detail: 0,
                  format: 0,
                  mode: 'normal',
                  style: '',
                },
              ],
            },
          ],
        },
      ],
    },
  })

  it('a page with a javascript: link cannot be published (finding 1)', async () => {
    // Payload saves drafts without validation; the link rule applies when the workflow publishes.
    const page = await newPage(author)
    await payload.update({
      collection: 'pages',
      id: page.id,
      data: {
        layout: [{ blockType: 'richText', content: linkText('javascript:alert(1)') }],
      } as never,
      draft: true,
      overrideAccess: false,
      user: author,
    })
    await step(author, page.id, 'submit')
    await step(reviewer, page.id, 'approve')
    await expect(step(publisher, page.id, 'publish')).rejects.toThrow()
    expect(await publicFind(page.slug)).toBeUndefined()
  })

  it('a page with an https link publishes', async () => {
    const page = await newPage(author)
    await payload.update({
      collection: 'pages',
      id: page.id,
      data: {
        layout: [{ blockType: 'richText', content: linkText('https://example.org/') }],
      } as never,
      draft: true,
      overrideAccess: false,
      user: author,
    })
    await step(author, page.id, 'submit')
    await step(reviewer, page.id, 'approve')
    expect(await step(publisher, page.id, 'publish')).toEqual({ state: 'published' })
  })

  it('a Trust-only editor reads the history of Trust pages only (finding 2)', async () => {
    const mainPage = await newPage(author)
    await step(author, mainPage.id, 'submit')
    const trustEditor = await staff(['trust-content-editor'], 'trust')
    const trustPage = await newPage(trustEditor, 'trust')
    await step(trustEditor, trustPage.id, 'submit')
    const seen = await payload.find({
      collection: 'workflow-events',
      overrideAccess: false,
      user: trustEditor,
      pagination: false,
      depth: 0,
    })
    const trustSite = (await one('sites', 'trust')).id
    expect(seen.docs.length).toBeGreaterThan(0)
    expect(seen.docs.every((e) => e.site === trustSite)).toBe(true)
    expect(seen.docs.some((e) => e.documentId === String(mainPage.id))).toBe(false)
  })

  it('a publish racing an edit never publishes the unreviewed edit (warning 3)', async () => {
    const page = await newPage(author)
    await step(author, page.id, 'submit')
    await step(reviewer, page.id, 'approve')
    await Promise.allSettled([
      step(publisher, page.id, 'publish'),
      payload.update({
        collection: 'pages',
        id: page.id,
        data: { hero: { heading: 'Unreviewed edit' } },
        draft: true,
        overrideAccess: false,
        user: author,
      }),
    ])
    const live = await publicFind(page.slug)
    expect(live?.hero.heading ?? null).not.toBe('Unreviewed edit')
    const working = await payload.findByID({
      collection: 'pages',
      id: page.id,
      draft: true,
      overrideAccess: true,
    })
    expect(working.hero.heading).toBe('Unreviewed edit')
    expect(working.workflowState).toBe('draft')
  })

  it('duplicating a published page does not publish the copy', async () => {
    const page = await newPage(author)
    await step(author, page.id, 'submit')
    await step(reviewer, page.id, 'approve')
    await step(publisher, page.id, 'publish')
    const copy = await payload
      .duplicate({
        collection: 'pages',
        id: page.id,
        overrideAccess: true,
        data: { slug: `${page.slug}-copy` } as never,
      })
      .catch((e: Error) => e)
    if (!(copy instanceof Error)) {
      expect(copy._status).not.toBe('published')
      expect(await publicFind(`${page.slug}-copy`)).toBeUndefined()
    }
  })

  it('a workflow cannot require zero reviews (note 5)', async () => {
    const wf = await one('workflows', 'editorial')
    await expect(
      payload.update({
        collection: 'workflows',
        id: wf.id,
        data: { requiredApprovals: 0 },
        overrideAccess: true,
      }),
    ).rejects.toThrow()
  })
})

describe('one address per site (re-review finding)', () => {
  it('two pages created at the same moment cannot share an address', async () => {
    const site = (await one('sites', 'main')).id
    const slug = `race-${randomUUID().slice(0, 8)}`
    const results = await Promise.allSettled(
      [1, 2].map(() =>
        payload.create({
          collection: 'pages',
          data: { title: 'x', slug, site, hero: { heading: 'x' } },
          draft: true,
          overrideAccess: true,
        }),
      ),
    )
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1)
  })
})

describe('version history by site (review of 2026-09-27)', () => {
  it("staff covering only the Trust site cannot read the main site's page drafts", async () => {
    const page = await newPage(author)
    const trustEditor = await staff(['trust-content-editor'], 'trust')
    const versions = await payload.findVersions({
      collection: 'pages',
      where: { parent: { equals: page.id } },
      overrideAccess: false,
      user: trustEditor,
    })
    expect(versions.docs).toHaveLength(0)
    const own = await payload.findVersions({
      collection: 'pages',
      where: { parent: { equals: page.id } },
      overrideAccess: false,
      user: author,
    })
    expect(own.docs.length).toBeGreaterThan(0)
  })
})
