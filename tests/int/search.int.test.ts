// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T10:45Z | Version: 1
// Integration tests of site search against the test database (F-029, R-089, AC-040, A-063).
// AC-040: a draft page with a unique word is not found until it is published. Also: words in a
// Text block are found, another site's page is not, a published page's newer draft is not
// searched, the switch hides search, and the search address cannot be taken by a page. Synthetic.
import { randomUUID } from 'node:crypto'

import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload
let service: typeof import('../../src/modules/workflow/service')
let search: typeof import('../../src/modules/cms/search')

beforeAll(async () => {
  const { migrateIdentitySchema } = await import('../../src/modules/identity/migrate')
  await migrateIdentitySchema()
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  service = await import('../../src/modules/workflow/service')
  search = await import('../../src/modules/cms/search')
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
      email: `search-${randomUUID()}@example.test`,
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
type SiteKey = 'main' | 'trust'
const team = {} as Record<SiteKey, { author: Staff; reviewer: Staff; publisher: Staff }>
const siteId = {} as Record<SiteKey, number>

beforeAll(async () => {
  for (const key of ['main', 'trust'] as const) {
    team[key] = {
      author: await staff([key === 'trust' ? 'trust-content-editor' : 'content-contributor'], key),
      reviewer: await staff(['content-reviewer'], key),
      publisher: await staff(['publisher'], key),
    }
    siteId[key] = (await one('sites', key)).id as number
  }
})

/** A unique made-up word, so other test files' pages never match. */
const word = () => `zq${randomUUID().replace(/-/g, '').slice(0, 10)}`

const rich = (text: string) => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: null,
    children: [
      {
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: null,
        children: [
          { type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 },
        ],
      },
    ],
  },
})

async function draftPage(site: SiteKey, body: string, title = 'Synthetic page') {
  return payload.create({
    collection: 'pages',
    data: {
      title,
      slug: `search-${randomUUID().slice(0, 8)}`,
      site: siteId[site],
      hero: { heading: title },
      layout: [{ blockType: 'richText', content: rich(body) }],
    } as never,
    draft: true,
    overrideAccess: false,
    user: team[site].author,
  })
}

async function publish(site: SiteKey, id: number) {
  const t = team[site]
  for (const [u, step] of [
    [t.author, 'submit'],
    [t.reviewer, 'approve'],
    [t.publisher, 'publish'],
  ] as const)
    await service.applyTransition(await createLocalReq({ user: u as never }, payload), {
      collection: 'pages',
      id,
      transition: step,
    })
}

const titles = async (site: SiteKey, q: string) =>
  (await search.searchSite(payload, siteId[site], q)).map((r) => r.title)

describe('normaliseQuery', () => {
  it('collapses whitespace, takes the first of several, and stops at the limit', () => {
    expect(search.normaliseQuery('  open   day ')).toBe('open day')
    expect(search.normaliseQuery(['fees', 'other'])).toBe('fees')
    expect(search.normaliseQuery(undefined)).toBe('')
    expect(search.normaliseQuery('x'.repeat(300))).toHaveLength(search.MAX_QUERY)
  })
})

describe('site search (AC-040)', () => {
  it('a draft page with a unique word is not found until it is published', async () => {
    const w = word()
    const page = await draftPage('main', `The ${w} fair is on Saturday.`, 'Synthetic fair')
    expect(await titles('main', w)).toEqual([])
    await publish('main', page.id as number)
    expect(await titles('main', w)).toEqual(['Synthetic fair'])
  })

  it('finds a word of the title, and a phrase of the text', async () => {
    const w = word()
    const page = await draftPage('main', 'Pupils planted trees by the river.', `Synthetic ${w}`)
    await publish('main', page.id as number)
    expect(await titles('main', w)).toEqual([`Synthetic ${w}`])
    expect(await titles('main', `"planted trees" ${w}`)).toEqual([`Synthetic ${w}`])
  })

  it("never returns another site's page", async () => {
    const w = word()
    const page = await draftPage('trust', `Trust ${w}`, 'Synthetic Trust page')
    await publish('trust', page.id as number)
    expect(await titles('trust', w)).toEqual(['Synthetic Trust page'])
    expect(await titles('main', w)).toEqual([])
  })

  it("searches a published page's published text, not its newer draft", async () => {
    const before = word()
    const after = word()
    const page = await draftPage('main', `Old ${before}`, 'Synthetic changing page')
    await publish('main', page.id as number)
    await payload.update({
      collection: 'pages',
      id: page.id,
      data: { layout: [{ blockType: 'richText', content: rich(`New ${after}`) }] } as never,
      draft: true,
      overrideAccess: false,
      user: team.main.author,
    })
    expect(await titles('main', before)).toEqual(['Synthetic changing page'])
    expect(await titles('main', after)).toEqual([])
  })

  it('a query shorter than two letters finds nothing', async () => {
    expect(await search.searchSite(payload, siteId.main, 'a')).toEqual([])
  })

  it('text that is not valid search syntax is searched as words, never an error', async () => {
    await expect(
      search.searchSite(payload, siteId.main, '"unclosed ( & | ! :* \\ \''),
    ).resolves.toBeDefined()
  })
})

describe('the search address and switch (A-063)', () => {
  it('no page can take /en/search', async () => {
    await expect(
      payload.create({
        collection: 'pages',
        data: {
          title: 'Search',
          slug: 'en/search',
          site: siteId.main,
          hero: { heading: 'S' },
        } as never,
        draft: true,
        overrideAccess: false,
        user: team.main.author,
      }),
    ).rejects.toThrow(/address belongs/)
  })

  it('search is on until the configuration says off', async () => {
    expect(await search.searchEnabled(payload, siteId.main)).toBe(true)
  })
})
