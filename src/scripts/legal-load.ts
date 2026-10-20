// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T09:00Z | Version: 1
// pnpm legal:load
// Enters the drafts of the privacy policy, terms of use and cookie policy (engineering/content/
// policies, D-095, F-035, A-065) as draft pages of the main site at their SCR-023 addresses, so
// staff can preview and edit them in place. They stay drafts: none is published before the review
// D-095 names, and the "[TO CONFIRM ...]" markers stay in the text so nothing unsettled reads as
// settled. The fenced draft header and the (P1) review markers are left out, as the README says.
// A page that exists already is never changed: staff edits win. Reads IADP_POLICIES_DIR, by
// default engineering/content/policies, which a staging container mounts read-only.
import { readFile } from 'node:fs/promises'
import path from 'node:path'

import config from '@payload-config'
import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { getPayload } from 'payload'

import { academyRichText } from '../modules/cms/blocks'
import { POLICIES, policyParts } from '../modules/cms/legal'

const dir = path.resolve(process.env.IADP_POLICIES_DIR ?? 'engineering/content/policies')
const payload = await getPayload({ config })
const resolved = await config
const editorConfig = await editorConfigFactory.fromEditor({
  config: resolved,
  editor: academyRichText,
})
const main = (
  await payload.find({
    collection: 'sites',
    where: { key: { equals: 'main' } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
).docs[0]
if (!main) {
  console.error('no main site')
  process.exit(1)
}

const counts = { created: 0, existing: 0 }
for (const policy of POLICIES) {
  const existing = await payload.count({
    collection: 'pages',
    where: { and: [{ site: { equals: main.id } }, { slug: { equals: policy.slug } }] },
    overrideAccess: true,
  })
  if (existing.totalDocs) {
    counts.existing++
    continue
  }
  const { title, body } = policyParts(await readFile(path.join(dir, policy.file), 'utf8'))
  await payload.create({
    collection: 'pages',
    data: {
      title,
      slug: policy.slug,
      site: main.id,
      hero: { heading: title },
      layout: [
        {
          blockType: 'richText',
          content: convertMarkdownToLexical({ editorConfig, markdown: body }),
        },
      ],
    } as never,
    draft: true,
    overrideAccess: true,
  })
  counts.created++
  console.info(`draft page /${policy.slug}: ${title}`)
}
console.info(`legal pages: created ${counts.created} drafts, already there ${counts.existing}`)
await payload.destroy()
process.exit(0)
