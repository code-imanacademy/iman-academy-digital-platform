// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:20Z | Version: 4 (2026-09-24T13:10Z: "admin" as a word; payload run swallows --options)
// pnpm staff:create <email> "<name>" [password|google] [admin]
// Creates a staff account from the command line. Used for the first system administrator, who
// cannot be created in the admin panel because nobody can sign in yet. The set-password link goes
// to the local mailbox (U-009). Use synthetic accounts only outside production (R-041).
// "admin" is a plain word, not --admin: `payload run` keeps --options for itself.
import config from '@payload-config'
import { getPayload } from 'payload'

import { systemAdministratorRoleId } from '../modules/access/defaults'

const usage = 'usage: pnpm staff:create <email> "<name>" [password|google] [admin]'
const [email, name, ...rest] = process.argv.slice(2)
const method = rest.find((a) => a === 'password' || a === 'google') ?? 'password'
const asAdministrator = rest.includes('admin')
const unknown = rest.filter((a) => !['password', 'google', 'admin'].includes(a))
if (!email || !name || unknown.length) {
  console.error(unknown.length ? `unrecognised: ${unknown.join(' ')}\n${usage}` : usage)
  process.exit(1)
}

const payload = await getPayload({ config })
const roles = asAdministrator ? [{ role: await systemAdministratorRoleId(payload) }] : []
const user = await payload.create({
  collection: 'users',
  data: { email, name, signInMethod: method, status: 'active', roles },
  overrideAccess: true,
})
console.info(
  `created staff account ${user.email}${asAdministrator ? ' as a system administrator' : ' with no roles'}; next: set the password from the link${asAdministrator ? ', then enrol a second factor' : ''}`,
)
process.exit(0)
