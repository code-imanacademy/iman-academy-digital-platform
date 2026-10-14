// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-14T07:00Z | Version: 1
// Browser checks in a real browser (DP-025, DP-026, D-093): the accessibility scan of AC-011 and the
// checks earlier reports marked NOT RUN for want of a browser. They run against a running site,
// staging by default (IADP_BROWSER_BASE), in the Chrome installed on the PC, so no browser is
// downloaded. Not part of `pnpm test` or the local CI: run `pnpm test:browser` after a deploy.
// The checks: tests/browser/accessibility.spec.ts (AC-011), tests/browser/arabic.spec.ts (AC-023)
// and tests/browser/enquiry.spec.ts (AC-038).
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests/browser',
  testMatch: '**/*.spec.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  timeout: 60_000,
  use: {
    baseURL: process.env.IADP_BROWSER_BASE ?? 'http://127.0.0.1:3100',
    channel: process.env.IADP_BROWSER_CHANNEL ?? 'chrome',
    headless: true,
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    {
      name: 'phone',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
})
