// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T11:30Z | Version: 1
// Loaded before every integration test file (vitest.config.mts): the local .env, the test
// environment name, and the separate test database created by global-setup.ts.
import { TEST_DATABASE_SUFFIX } from './global-setup'

process.loadEnvFile?.('.env')
process.env.IADP_ENV = 'test'
process.env.DATABASE_NAME = `${process.env.DATABASE_NAME ?? 'iadp'}${TEST_DATABASE_SUFFIX}`
