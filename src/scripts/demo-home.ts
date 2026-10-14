// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T16:20Z | Version: 1
// pnpm demo:home
// Local development only: publishes a synthetic home page through the real workflow (submit,
// approve, publish), using three synthetic staff accounts, so the public site has something to
// show. Refuses to run anywhere but IADP_ENV=local. The text is placeholder, not Academy content.
import config from '@payload-config'
import { createLocalReq, getPayload } from 'payload'

import { applyTransition } from '../modules/workflow/service'

if (process.env.IADP_ENV !== 'local') {
  console.error('demo:home runs only in local development (IADP_ENV=local).')
  process.exit(1)
}

const payload = await getPayload({ config })
const one = async (collection: 'roles' | 'sites', key: string) =>
  (
    await payload.find({
      collection,
      where: { key: { equals: key } },
      limit: 1,
      overrideAccess: true,
    })
  ).docs[0]!

async function demoStaff(email: string, roleKey: string) {
  const found = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    overrideAccess: true,
  })
  const doc =
    found.docs[0] ??
    (await payload.create({
      collection: 'users',
      data: {
        email,
        name: `Demo ${roleKey}`,
        signInMethod: 'google',
        status: 'active',
        roles: [{ role: (await one('roles', roleKey)).id }],
      },
      overrideAccess: true,
    }))
  const user = await payload.findByID({
    collection: 'users',
    id: doc.id,
    depth: 1,
    overrideAccess: true,
  })
  return { ...user, collection: 'users' as const }
}

const author = await demoStaff('demo-author@example.test', 'content-contributor')
const reviewer = await demoStaff('demo-reviewer@example.test', 'content-reviewer')
const publisher = await demoStaff('demo-publisher@example.test', 'publisher')
const site = await one('sites', 'main')

const existing = await payload.find({
  collection: 'pages',
  where: { and: [{ slug: { equals: 'home' } }, { site: { equals: site.id } }] },
  limit: 1,
  draft: true,
  overrideAccess: true,
})
if (existing.docs[0]) {
  console.info('A home page already exists; nothing to do.')
  process.exit(0)
}

const rich = (text: string) => ({
  root: {
    type: 'root',
    version: 1,
    direction: 'ltr' as const,
    format: '' as const,
    indent: 0,
    children: [
      {
        type: 'heading',
        tag: 'h2',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        children: [
          {
            type: 'text',
            text: 'A placeholder section',
            version: 1,
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
          },
        ],
      },
      {
        type: 'paragraph',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        textFormat: 0,
        children: [
          { type: 'text', text, version: 1, detail: 0, format: 0, mode: 'normal', style: '' },
        ],
      },
    ],
  },
})

const page = await payload.create({
  collection: 'pages',
  data: {
    title: 'Home',
    slug: 'home',
    site: site.id,
    hero: {
      heading: 'Welcome to Iman Academy',
      intro:
        'Placeholder text for local development. Real content arrives with the WordPress import.',
    },
    layout: [
      {
        blockType: 'richText',
        content: rich(
          'This page was published through the editorial workflow: drafted, reviewed and published by three different demo accounts.',
        ),
      },
      {
        blockType: 'statistics',
        heading: 'Placeholder figures',
        items: [
          { value: '18', label: 'pupils per class' },
          { value: '36', label: 'pupils per grade' },
        ],
      },
      {
        blockType: 'quote',
        quote: 'A placeholder quotation for layout only.',
        attribution: 'Demo',
      },
      {
        blockType: 'callToAction',
        heading: 'Admissions',
        text: 'A placeholder call to action.',
        label: 'Find out more',
        href: '/admissions',
      },
    ],
  } as never,
  draft: true,
  overrideAccess: false,
  user: author,
})

for (const [user, transition] of [
  [author, 'submit'],
  [reviewer, 'approve'],
  [publisher, 'publish'],
] as const) {
  const req = await createLocalReq({ user: user as never }, payload)
  const { state } = await applyTransition(req, { collection: 'pages', id: page.id, transition })
  console.info(`${transition} by ${user.email}: now ${state}`)
}
console.info('Published the demo home page at /')
process.exit(0)
