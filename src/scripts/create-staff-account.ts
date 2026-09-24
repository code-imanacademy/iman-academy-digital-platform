// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:20Z | Version: 2 (2026-09-24T10:30Z: --admin)
// pnpm staff:create <email> "<name>" [password|google] [--admin]
// Creates a staff account from the command line. Used for the first system administrator, who
// cannot be created in the admin panel because nobody can sign in yet. The set-password link goes
// to the local mailbox (U-009). Use synthetic accounts only outside production (R-041).
import config from '@payload-config'
import { getPayload } from 'payload'

const args = process.argv.slice(2)
const systemAdministrator = args.includes('--admin')
const [email, name, method = 'password'] = args.filter((a) => a !== '--admin')
if (!email || !name || (method !== 'password' && method !== 'google')) {
  console.error('usage: pnpm staff:create <email> "<name>" [password|google] [--admin]')
  process.exit(1)
}

const payload = await getPayload({ config })
const user = await payload.create({
  collection: 'users',
  data: { email, name, signInMethod: method, status: 'active', systemAdministrator },
  overrideAccess: true,
})
console.info(
  `created staff account ${user.email}; next: set the password from the link, then enrol a second factor`,
)
process.exit(0)
