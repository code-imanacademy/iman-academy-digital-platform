// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T11:30Z | Version: 2 (2026-09-24T17:25Z: tests never use a developer's Google sign-in settings)
// Loaded before every integration test file (vitest.config.mts): the local .env, the test
// environment name, and the separate test database created by global-setup.ts.
import { TEST_DATABASE_SUFFIX } from './global-setup'

process.loadEnvFile?.('.env')
process.env.IADP_ENV = 'test'
// Tests do not depend on a developer's Google sign-in settings, complete or partial.
for (const key of Object.keys(process.env)) if (key.startsWith('GOOGLE_')) delete process.env[key]
process.env.DATABASE_NAME = `${process.env.DATABASE_NAME ?? 'iadp'}${TEST_DATABASE_SUFFIX}`
