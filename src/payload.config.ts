// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T06:50Z | Version: 1
// Payload CMS configuration (D-002, D-016). The database is PostgreSQL (D-003, D-055). GraphQL is
// turned off (architecture section 6). Collections arrive with their features from slice S1 onwards.
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'

import { Users } from './collections/Users'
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
  collections: [Users],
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
