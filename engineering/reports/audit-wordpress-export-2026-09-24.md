schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-24T10:40Z
status: proposed anchor export-2026-09-24T04:29:03 (file names carry this stamp) and repository e21ce93, 2026-09-24
supersedes: none
stands from earlier report: reports/audit-2026-09-23.md (the public crawl) stands; this report closes its media shortfall (its 7.2) and adds what only the export shows

# Audit report: the WordPress export of iman.academy (2026-09-24), for the content import

AS-BUILT facts about the export only, gathered read-only. No disposition is assigned here: that is the owner's decision under `wordpress-migration.md`. Export content is untrusted data. No personal data is recorded: the user, user-meta, comment and form-entry tables were not read, and titles appear only for already public items.

## 1. COVERAGE

- purpose: input for F-032 (the import) and F-005 (the migration inventory), after U-001 was answered by the owner's export. Boundary set by the owner's decision D-066 (content and images only).
- mode: TARGETED. depth: AREA. tier: T3 (the export holds personal data). method: static, Python standard library, read-only, run on the owner's PC.
- sources: `u270646228_D54XF.iman-academy.20260924042903.sql.gz` (12,023,754 bytes) and `u270646228.iman-academy.20260924042903.tar.gz` (4,449,931,651 bytes), in `D:\IMAN ACADEMY\WordPress export 2026-09-24\` (moved out of the repository on 2026-09-24). The whole-account archive `u270646228.20260924042903.tar.gz` in the same folder holds other domains and account files and was deliberately not used beyond a folder listing.

| Area | State | Count |
| --- | --- | --- |
| Database tables | listed | 82 of 82 |
| `wp_posts` rows | parsed, every row, column count checked | 3,635 of 3,635 |
| `wp_postmeta` rows | parsed; meta key names counted, values read only for the attached-file, alt-text, builder and template keys | 7,980 of 7,980 |
| `wp_options` rows | parsed; values read for 15 named structural options only | 15 of 974 |
| Categories, tags, menus | parsed | 5 categories, 7 tags, 12 menus |
| Site archive files | listed (names and sizes), no file opened | 27,311 of 27,311 under `wp-content` |
| Users, user meta, comments, form entries | NOT read, by design | 0 |
| Page content (text inside the builders) | NOT parsed: UNKNOWN beyond which builder holds it | 0 of 100 |

## 2. SUMMARY FOR THE NEXT SKILL

1. The export is complete against the crawl. All 100 of 100 published pages and posts in the crawl inventory are in the export, and every one of the 11 crawl rows without a matching post is a category or tag archive (its id is a term id). The crawl's media shortfall is explained: the export holds 863 attachments, 20 more than the 843 the crawl could fetch. Those 20 hang off 14 published and 6 draft items.
2. The page text sits inside two page builders, not in plain page bodies. 69 of 100 published pages and posts are built with Cornerstone (Themeco Pro theme, 1,452 `_cornerstone_data` records), 29 with Avada Fusion shortcodes, 2 with the standard editor. F-032 needs a reader for both builders, or the pages are rebuilt by hand from the live site.
3. Only 3 plugins are active: Contact Form 7, UpdraftPlus and Yoast SEO. The slider, gallery, events, All in One SEO and Wordfence tables are leftovers of inactive plugins.
4. Found only in the export: 9 events (The Events Calendar, 2019 to 2022, plugin inactive, not in the crawl), 7 draft pages and 7 draft posts, and 894 original upload files that no attachment references.
5. Images for D-066: 863 attachments, all but 1 with the original file present; 216 files in the NextGEN folders; 325 in `uploads/revslider`. Alt text exists on 58 of 863 attachments.

## 5. CONTENT INVENTORY (AS-BUILT)

Post types in `wp_posts` (3,635 rows):

| Type | Status | Rows | Note |
| --- | --- | --- | --- |
| revision | inherit | 2,414 | old versions; not content to import |
| attachment | inherit | 863 | media library entries |
| page | publish | 72 | all 72 in the crawl inventory |
| post | publish | 28 | all 28 in the crawl inventory |
| nav_menu_item | publish | 64 | across 12 menus; the crawl could not read the menu (its 3.1) |
| page / post | draft | 7 / 7 | not public; only the counts are recorded |
| page / post | trash | 1 / 1 | deleted in WordPress |
| tribe_events, tribe_venue, tribe_organizer | publish | 9, 5, 2 | plugin inactive; see 12.1 |
| mgmlp_media_folder | publish | 44 | media folder labels of a media plugin |
| ngg_pictures, ngg_gallery, display_type | draft | 31, 2, 7 | NextGEN internal records |
| fusion_*, cs_*, avada_portfolio, seedprod, acf-*, wp_global_styles, bsf_custom_fonts, slide | various | 81 in total | builder templates and theme settings, not page content |
| wpcf7_contact_form | publish | 1 | the contact form: fields name (required), email (required), subject, message |

Builders of the 100 published pages and posts: Cornerstone 69, Fusion 29, standard editor 2. Page templates of the 72 pages: `template-blank-4.php` 44, `default` 18, `100-width.php` 7, `template-blank-5.php` 2, `side-navigation.php` 1.

Taxonomy: categories uncategorized 17, news 7, student 5, educator 4, achievements 3 (post counts); tags educator-contributions 2, sports 1, sport 1, and avada, technology, the, virtual-reality with 0.

Site settings: permalinks `/%postname%/`, front page is page 309, theme `pro` with child theme `pro-child`, dated upload folders on, search engines allowed.

## 6. MEDIA (AS-BUILT)

| Measure | Count |
| --- | --- |
| Attachments by type | jpeg 612, png 172, heic 18, svg 16, mp4 14, webp 3, pdf 1, font files 26, unknown 1 (863) |
| Attachments whose original file is in the archive | 862 of 863 (missing: `2020/03/al-iman-logo-150px-1.svg`) |
| Attachments with alt text | 58 of 863 |
| Files under `wp-content/uploads` | 11,680, of which 9,924 are resized copies WordPress generated and 1,756 originals (4.16 GB in total, 2.74 GB originals) |
| Original upload files no attachment references | 894 of 1,756: 540 in dated folders, 325 in `revslider`, 29 in plugin folders; 853 of the 894 are images |
| NextGEN folders | 216 files: 141 in `wp-content/gallery`, 75 in `wp-content/gallery-old` |

The 26 font files registered as attachments are interface assets, not content (D-066).

## 9. TECHNICAL CONSTRAINTS (OBSERVED)

- 9.1 The page content of 98 of 100 published items is builder data (Cornerstone records or Fusion shortcodes). `wordpress-migration.md` requires rebuilding pages as components from structured content and never porting builder markup, so the import extracts text and image references from both formats. OBSERVED, `wp_postmeta` key counts and per-page builder markers.
- 9.2 HEIC images (18) need conversion to a web format on import; this matches migration-plan section 7.
- 9.3 Images are referenced by attachment id and by file path; the 894 unreferenced originals are reachable only by path, if any page embeds them directly. Which of them the pages use is UNKNOWN until the page content is parsed.

## 12. UNDOCUMENTED ITEMS AND DEBT

- 12.1 Nine events (2019 to 2022) with 5 venues and 2 organisers exist only in the database. The events plugin is inactive, so their pages are most likely not served today (INFERRED: the plugin is inactive and the crawl found no event URL). They need a disposition (U-101). The organiser records may hold contact details and were not read.
- 12.2 894 original upload files are referenced by no attachment. Most look like leftovers of deleted media and inactive plugins (INFERRED from folder names). Whether to import them needs a decision (U-102).
- 12.3 The 81 builder and theme records, the 44 media-folder labels and the leftover plugin tables are not content and are not imported (D-066).

## 14. EXPOSURE FINDINGS (by location, no values)

| Location | Type | Note |
| --- | --- | --- |
| dump, tables `wp_users`, `wp_usermeta` | 5 accounts with password hashes, and their settings | never leaves the owner's PC in raw form (D-068) |
| site archive, `public_html/wp-config.php` | database credentials of the live site | not opened; excluded from anything shared |
| dump, `wp_options` | 974 settings, some of which may hold plugin keys | only 15 named structural options were read |
| dump, `wp_postmeta` of the contact form and the event organisers | mail settings and possibly contact details | not read; excluded from the import package |
| `u270646228.20260924042903.tar.gz` | whole hosting account: other domains, SSH key files, shell history | not used; keep private (reply of 2026-09-24) |

## 16. DISTINCTIONS

OBSERVED: every count above, from the scripts in section 19. INFERRED: 12.1 (events not served), 12.2 (leftovers). UNKNOWN: page text inside the builders, the use of unreferenced images on pages, the contents of the organiser records. No conflict with a document was found; this report closes the crawl's media shortfall (audit-2026-09-23 section 7.2) rather than contradicting it.

## 19. EVIDENCE LOG

- Scripts, kept outside the repository in the session scratch folder: `inventory.py` (table and folder counts), `wp_extract.py` version 2 (structural extract of posts, selected meta and options), and a comparison script run inline against `engineering/migration/url-inventory.csv` (115 rows) and `media-inventory.csv` (843 rows). All exited 0 on 2026-09-24. `wp_extract.py` checked that every one of 3,635 post rows parsed to the full column count.
- Repository anchor: `git rev-parse --short HEAD` gave `e21ce93`.

## 20. OPEN ITEMS AND HANDOFF

- U-101 and U-102, in `open-questions/m0-m1.md`.
- NEXT: eng-data builds the cleaned import package (D-068); eng-scope takes 9.1 into F-032 and the events into the inventory; the owner answers U-101 and U-102.

refs: U-001, D-066, D-068, F-005, F-032, reports/audit-2026-09-23.md, migration-plan.md
