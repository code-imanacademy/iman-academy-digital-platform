// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T06:50Z | Version: 1
// Unit tests for the environment validation (F-002; R-040: no secret value in an error).
import { describe, expect, it } from 'vitest'

import { databaseConnectionString, parseEnv } from './env'

const local = {
  IADP_ENV: 'local',
  DATABASE_HOST: '127.0.0.1',
  DATABASE_PORT: '5433',
  DATABASE_NAME: 'iadp',
  DATABASE_USER: 'iadp',
  DB_APP_PASSWORD: 'change-me-local-only',
  PAYLOAD_SECRET: 'change-me-local-only',
}

describe('parseEnv', () => {
  it('accepts a local environment with placeholders and applies defaults', () => {
    const env = parseEnv(local)
    expect(env.DATABASE_PORT).toBe(5433)
    expect(env.SITE_URL_MAIN).toBe('http://localhost:3000')
    expect(env.LOG_LEVEL).toBe('info')
  })

  it('names a missing key', () => {
    const { PAYLOAD_SECRET: _omit, ...rest } = local
    expect(() => parseEnv(rest)).toThrow(/PAYLOAD_SECRET/)
  })

  it('refuses an unknown environment name', () => {
    expect(() => parseEnv({ ...local, IADP_ENV: 'prod' })).toThrow(/IADP_ENV/)
  })

  it('refuses placeholder and short secrets outside local development', () => {
    expect(() => parseEnv({ ...local, IADP_ENV: 'staging' })).toThrow(
      /DB_APP_PASSWORD[\s\S]*PAYLOAD_SECRET/,
    )
    const strong = 'x'.repeat(40)
    expect(() =>
      parseEnv({
        ...local,
        IADP_ENV: 'production',
        DB_APP_PASSWORD: strong,
        PAYLOAD_SECRET: strong,
      }),
    ).not.toThrow()
  })

  it('never puts a secret value in the error message', () => {
    const secret = 'short-secret-value'
    let message = ''
    try {
      parseEnv({ ...local, IADP_ENV: 'staging', DB_APP_PASSWORD: secret, PAYLOAD_SECRET: secret })
    } catch (error) {
      message = String(error)
    }
    expect(message).toMatch(/Invalid environment/)
    expect(message).not.toContain(secret)
  })
})

describe('databaseConnectionString', () => {
  it('encodes the user and password', () => {
    const env = parseEnv({ ...local, DB_APP_PASSWORD: 'p@ss:w/rd' })
    expect(databaseConnectionString(env)).toBe(
      'postgres://iadp:p%40ss%3Aw%2Frd@127.0.0.1:5433/iadp',
    )
  })
})
