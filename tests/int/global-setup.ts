// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T11:30Z | Version: 2 (2026-09-24T12:40Z: recreated on every run)
// Integration tests run against their own database, "<DATABASE_NAME>_test", on the local server,
// so they never touch the development data a person is looking at. It is dropped and recreated at
// the start of every run; its contents are synthetic and disposable (R-041).
import { Pool } from 'pg'

export const TEST_DATABASE_SUFFIX = '_test'

export default async function setup() {
  process.loadEnvFile?.('.env')
  const base = process.env.DATABASE_NAME ?? 'iadp'
  const name = `${base}${TEST_DATABASE_SUFFIX}`
  if (!/^[a-z0-9_]+$/.test(name))
    throw new Error('DATABASE_NAME must be lower-case letters, digits or _')
  const pool = new Pool({
    host: process.env.DATABASE_HOST,
    port: Number(process.env.DATABASE_PORT ?? 5432),
    user: process.env.DATABASE_USER,
    password: process.env.DB_APP_PASSWORD,
    database: 'postgres',
    max: 1,
  })
  try {
    // Recreated on every run: each run starts from the same empty state, and the schema is pushed
    // fresh, so a changed collection never stops the run with an interactive rename question.
    await pool.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`)
    await pool.query(`CREATE DATABASE ${name}`)
  } finally {
    await pool.end()
  }
}
