// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T13:00Z | Version: 1
// pnpm staff:grant <email> <role-key> [site-key]
// Gives a staff account a role, on every site or on one site (F-022). For the command line, where
// nobody is signed in, such as restoring administration; in normal use an administrator assigns
// roles in the admin panel. The change is audited like any other.
import config from '@payload-config'
import { getPayload } from 'payload'

const [email, roleKey, siteKey] = process.argv.slice(2)
if (!email || !roleKey) {
  console.error('usage: pnpm staff:grant <email> <role-key> [site-key]')
  process.exit(1)
}

const payload = await getPayload({ config })
const one = async (collection: 'users' | 'roles' | 'sites', field: string, value: string) => {
  const found = await payload.find({
    collection,
    where: { [field]: { equals: value } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const doc = found.docs[0]
  if (!doc) {
    console.error(`no ${collection.slice(0, -1)} with ${field} "${value}"`)
    process.exit(1)
  }
  return doc
}

const user = await one('users', 'email', email.trim().toLowerCase())
const role = await one('roles', 'key', roleKey)
const site = siteKey ? await one('sites', 'key', siteKey) : null
const current = ((user as { roles?: Array<{ role: unknown; site?: unknown }> }).roles ?? []).map(
  (a) => ({ role: a.role as number, site: (a.site as number | null | undefined) ?? null }),
)
if (current.some((a) => a.role === role.id && a.site === (site?.id ?? null))) {
  console.info(`${email} already holds ${roleKey}${siteKey ? ` on ${siteKey}` : ''}`)
  process.exit(0)
}
await payload.update({
  collection: 'users',
  id: user.id,
  data: { roles: [...current, { role: role.id, site: site?.id ?? null }] },
  overrideAccess: true,
})
console.info(`${email} now holds ${roleKey}${siteKey ? ` on ${siteKey}` : ' on every site'}`)
process.exit(0)
