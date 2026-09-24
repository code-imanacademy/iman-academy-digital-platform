// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T06:50Z | Version: 1
// Staff accounts for the admin panel. Scaffold only (F-002): this uses Payload's own local login so
// the admin panel can be opened on a developer PC. Slice S1 replaces it with Better Auth, MFA and
// Google sign-in (D-017, D-034), and disables the local login (architecture section 9, AC-187).
// Payload's default access applies until then: every operation needs a signed-in user.
import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  auth: true,
  fields: [],
}
