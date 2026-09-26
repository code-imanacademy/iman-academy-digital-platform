// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T10:00Z | Version: 1
// pnpm wp:dry-run
// Reads the WordPress import package (D-068) at IADP_WP_IMPORT_DIR and writes the dry-run report
// of F-032 slice A (D-073) beside the package, in a `reports` folder. Writes nothing to any
// database: `payload run` only executes this file, and nothing here starts Payload, so its onInit
// never runs (checked 2026-09-26 by running it against an unreachable database; it completed).
// Refuses a package or report location inside this repository: the package is untrusted export
// data and stays outside every repository (wordpress-migration.md, migration-plan.md 7.1).
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { dryRun, formatSummary } from '../modules/migration/wordpress/dry-run'
import { loadPackage } from '../modules/migration/wordpress/package'

const dir = process.env.IADP_WP_IMPORT_DIR
if (!dir) {
  console.error(
    'Set IADP_WP_IMPORT_DIR to the unpacked import package folder (the one holding content.json).',
  )
  process.exit(1)
}

const repo = path.resolve(process.cwd())
const insideRepo = (p: string) => {
  const rel = path.relative(repo, path.resolve(p))
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel))
}
const packageDir = path.resolve(dir)
const reportDir = path.resolve(packageDir, '..', 'reports')
if (insideRepo(packageDir) || insideRepo(reportDir)) {
  console.error('The import package and its reports must stay outside this repository.')
  process.exit(1)
}

const report = dryRun(await loadPackage(packageDir))
await mkdir(reportDir, { recursive: true })
const stamp = report.generatedAt.replace(/[:.]/g, '-')
const file = path.join(reportDir, `dry-run-${stamp}.json`)
await writeFile(file, JSON.stringify(report, null, 2))
console.log(formatSummary(report))
console.log(`\nFull report: ${file}`)
process.exit(0)
