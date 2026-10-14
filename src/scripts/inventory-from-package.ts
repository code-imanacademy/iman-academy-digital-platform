// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T11:40Z | Version: 1
// pnpm inventory:from-package
// Adds to the migration inventory what only the import package (D-068) at IADP_WP_IMPORT_DIR
// shows (F-005 slice B, src/modules/migration/legacy-addresses.ts): the flat slugs WordPress
// redirects today, the old post slugs, the old event addresses, and the media rows the crawl
// missed. Only adds rows, keyed, so a second run changes nothing. Writes url-inventory.csv and
// media-inventory.csv in engineering/migration/ (or IADP_INVENTORY_DIR) and nothing else. Prints
// addresses and counts only, never page text.
import { readFile, writeFile } from 'node:fs/promises'

import {
  appendAddressRows,
  legacyAddresses,
  missingMedia,
} from '../modules/migration/legacy-addresses'
import { loadPackage } from '../modules/migration/wordpress/package'

const dir = process.env.IADP_WP_IMPORT_DIR
if (!dir) {
  console.error(
    'Set IADP_WP_IMPORT_DIR to the unpacked import package folder (the one holding content.json).',
  )
  process.exit(1)
}
const inv = process.env.IADP_INVENTORY_DIR ?? 'engineering/migration'
const pkg = await loadPackage(dir)

const urlFile = `${inv}/url-inventory.csv`
const urls = await readFile(urlFile, 'utf8')
const { rows, leftOut } = legacyAddresses(pkg, urls)
const nextUrls = appendAddressRows(urls, rows)
if (nextUrls !== urls) await writeFile(urlFile, nextUrls, 'utf8')
const byType = rows.reduce<Record<string, number>>(
  (a, r) => ((a[r.type] = (a[r.type] ?? 0) + 1), a),
  {},
)
console.log(`url-inventory.csv: ${rows.length} rows added ${JSON.stringify(byType)}`)
for (const l of leftOut) console.log(`  left out ${l}`)

const mediaFile = `${inv}/media-inventory.csv`
const media = await readFile(mediaFile, 'utf8')
const nextMedia = missingMedia(pkg, media)
if (nextMedia !== media) await writeFile(mediaFile, nextMedia, 'utf8')
console.log(
  `media-inventory.csv: ${nextMedia.split('\n').length - media.split('\n').length} rows added`,
)
