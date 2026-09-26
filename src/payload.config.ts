// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T06:50Z | Version: 5 (2026-09-26T17:00Z: configuration changes and values, F-023)
// Payload CMS configuration (D-002, D-016). The database is PostgreSQL (D-003, D-055). GraphQL is
// turned off (architecture section 6). Collections arrive with their features from slice S1 onwards.
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig, createLocalReq } from 'payload'
import { fileURLToPath } from 'url'

import { AuditEvents } from './collections/AuditEvents'
import { ConfigChanges } from './collections/ConfigChanges'
import { ConfigValues } from './collections/ConfigValues'
import { Pages } from './collections/Pages'
import { Roles } from './collections/Roles'
import { Sites } from './collections/Sites'
import { Users } from './collections/Users'
import { WorkflowEvents } from './collections/WorkflowEvents'
import { Workflows } from './collections/Workflows'
import { ensureAccessDefaults } from './modules/access/defaults'
import { installAdministrationGuard } from './modules/access/protection'
import { installAuditProtection } from './modules/audit/audit'
import { ensureWorkflowDefaults } from './modules/workflow/service'
import { databaseConnectionString, getEnv } from './modules/system/env'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const env = getEnv()

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [
    Pages,
    Users,
    Roles,
    Sites,
    Workflows,
    WorkflowEvents,
    ConfigChanges,
    ConfigValues,
    AuditEvents,
  ],
  // Default sites and roles (A-005, D-023), the append-only audit table (D-021), and the database
  // rule that one active system administrator always remains (F-022).
  onInit: async (payload) => {
    await installAuditProtection(payload)
    await ensureAccessDefaults(payload)
    await installAdministrationGuard(payload)
    await ensureWorkflowDefaults(await createLocalReq({}, payload))
  },
  editor: lexicalEditor(),
  graphQL: {
    disable: true,
  },
  secret: env.PAYLOAD_SECRET,
  serverURL: env.SITE_URL_MAIN,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: databaseConnectionString(env),
    },
    migrationDir: path.resolve(dirname, 'migrations'),
    // Schema push is for local development and tests only; every other environment migrates.
    push: env.IADP_ENV === 'local' || env.IADP_ENV === 'test',
  }),
  telemetry: false,
})
