// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T06:45Z | Version: 2 (2026-09-24T10:00Z: agentRules off)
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
