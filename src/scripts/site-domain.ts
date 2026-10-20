// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T08:00Z | Version: 1
// pnpm site:domain <site-key> <host|none>
// Sets the public host name of one site for this environment (D-023, F-037, A-064), such as
// "trust trust.localhost" on a developer PC or "trust trust.iman.academy" in production. A request
// whose host matches is served that site's pages, menu and footer; any other host gets the main
// site (src/modules/cms/site.ts). "none" clears it. The change is audited as site.update.
import config from '@payload-config'
import { getPayload } from 'payload'

const [key, host] = process.argv.slice(2)
const usage = 'usage: pnpm site:domain <site-key> <host|none>'
// Dot-separated labels, as the redirects' allowed hosts (src/modules/config/keys.ts).
const HOST = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*$/
const domain = host === 'none' ? null : host?.trim().toLowerCase()
if (!key || domain === undefined || (domain !== null && !HOST.test(domain))) {
  console.error(usage)
  process.exit(1)
}

const payload = await getPayload({ config })
const found = await payload.find({
  collection: 'sites',
  where: { key: { equals: key } },
  limit: 1,
  depth: 0,
  overrideAccess: true,
})
const site = found.docs[0]
if (!site) {
  console.error(`no site with the key "${key}"`)
  process.exit(1)
}
if (domain) {
  const taken = await payload.count({
    collection: 'sites',
    where: { and: [{ domain: { equals: domain } }, { id: { not_equals: site.id } }] },
    overrideAccess: true,
  })
  if (taken.totalDocs) {
    console.error(`another site already has the host ${domain}`)
    process.exit(1)
  }
}
await payload.update({ collection: 'sites', id: site.id, data: { domain }, overrideAccess: true })
console.info(`site ${key}: host ${domain ?? 'cleared'}`)
await payload.destroy()
process.exit(0)
