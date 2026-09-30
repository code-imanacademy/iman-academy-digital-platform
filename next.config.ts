// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T06:45Z | Version: 3 (2026-09-30T06:20Z: trailing slashes left to the proxy, D-083)
// Next.js configuration wrapped by Payload (Payload 3.89.0 blank template).
import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // A self-contained server for the container image (Dockerfile, F-003, D-074).
  output: 'standalone',
  // Next.js 16 otherwise writes its own agent rules into CLAUDE.md on every `next dev`. CLAUDE.md
  // holds the project's instructions and changes only by the owner's edits.
  agentRules: false,
  // Old WordPress addresses end in "/". Next would answer them with a 308 to the address without
  // it; the proxy serves them in place, or with the one 301 of their redirect (D-083, AC-042).
  skipTrailingSlashRedirect: true,
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }
    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
