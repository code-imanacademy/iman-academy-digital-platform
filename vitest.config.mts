// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T06:45Z | Version: 2 (2026-09-24T11:30Z: separate test database)
// Test runner (DP-024, D-032). Unit tests sit beside their module (*.test.ts); integration tests
// against the local database are in tests/int (*.int.test.ts).
import path from 'path'
import { fileURLToPath } from 'url'
import { defineConfig } from 'vitest/config'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  resolve: {
    alias: {
      '@payload-config': path.resolve(dirname, 'src/payload.config.ts'),
      '@': path.resolve(dirname, 'src'),
    },
  },
  test: {
    environment: 'node',
    // The integration tests share one local database, so test files run one at a time.
    fileParallelism: false,
    include: ['src/**/*.test.{ts,tsx}', 'tests/int/**/*.int.test.ts'],
    // Integration tests use their own database (tests/int/global-setup.ts), never the development one.
    globalSetup: ['tests/int/global-setup.ts'],
    setupFiles: ['tests/int/test-env.ts'],
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
})
