// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:20Z | Version: 1
// pnpm identity:migrate: creates or updates the identity schema (src/modules/identity/migrate.ts).
import { migrateIdentitySchema } from '../modules/identity/migrate'

const changes = await migrateIdentitySchema()
console.info(changes.length ? changes.join('\n') : 'identity schema is up to date')
process.exit(0)
