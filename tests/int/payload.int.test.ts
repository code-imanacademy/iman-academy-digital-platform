// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T06:50Z | Version: 1
// Integration test against the local database (F-002, D-043, D-055): Payload starts on PostgreSQL
// and a collection can be read. Needs the database from `pnpm db:up` and a .env file.
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload

beforeAll(async () => {
  process.loadEnvFile?.('.env')
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
})

afterAll(async () => {
  await payload?.destroy()
})

describe('Payload on PostgreSQL', () => {
  it('starts and reads the users collection', async () => {
    const result = await payload.count({ collection: 'users' })
    expect(result.totalDocs).toBeGreaterThanOrEqual(0)
  })

  it('refuses an anonymous read of staff accounts', async () => {
    await expect(
      payload.find({ collection: 'users', overrideAccess: false, user: null }),
    ).rejects.toThrow()
  })
})
