// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T11:30Z | Version: 3 (2026-10-01T08:45Z: test media files in the system's temporary folder, F-020)
// Loaded before every integration test file (vitest.config.mts): the local .env, the test
// environment name, and the separate test database created by global-setup.ts.
import os from 'node:os'
import path from 'node:path'

import { TEST_DATABASE_SUFFIX } from './global-setup'

process.loadEnvFile?.('.env')
process.env.IADP_ENV = 'test'
// Tests do not depend on a developer's Google sign-in settings, complete or partial.
for (const key of Object.keys(process.env)) if (key.startsWith('GOOGLE_')) delete process.env[key]
process.env.DATABASE_NAME = `${process.env.DATABASE_NAME ?? 'iadp'}${TEST_DATABASE_SUFFIX}`
// Uploaded test files never land in the working tree (F-020, D-086).
process.env.IADP_MEDIA_DIR = path.join(os.tmpdir(), 'iadp-test-media')
