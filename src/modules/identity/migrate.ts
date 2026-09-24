// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:15Z | Version: 1
// Creates or updates the identity schema's tables (users, sessions, accounts, verification codes,
// second factors) from the Better Auth configuration. Idempotent: it adds only what is missing.
// Before staging exists (F-003), eng-data turns this into versioned migrations beside Payload's.
import { getMigrations } from 'better-auth/db/migration'
import { Pool } from 'pg'

import { databaseConnectionString, getEnv } from '../system/env'
import { IDENTITY_SCHEMA, getAuth } from './auth'

export async function migrateIdentitySchema(): Promise<string[]> {
  const pool = new Pool({ connectionString: databaseConnectionString(getEnv()), max: 1 })
  try {
    await pool.query(`CREATE SCHEMA IF NOT EXISTS ${IDENTITY_SCHEMA}`)
  } finally {
    await pool.end()
  }
  const { toBeCreated, toBeAdded, runMigrations } = await getMigrations(getAuth().options)
  await runMigrations()
  return [
    ...toBeCreated.map((t) => `created ${t.table}`),
    ...toBeAdded.map((t) => `added ${Object.keys(t.fields).join(', ')} to ${t.table}`),
  ]
}
