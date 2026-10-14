# Verification report: F-005 inventory table (MG-019) on staging; browser checks in Chrome (D-093): AC-011, and the browser halves of AC-023 and AC-038

```
schema: 1
version: 1
status: proposed 2026-10-14
based-on: REQUIREMENTS engineering/requirements/m0-m1.md (R-064, AC-006, R-023, AC-011, R-079, AC-023, R-088, AC-038); DECISIONS D-050, D-084, A-058, D-093, D-076, D-092, D-059, D-060, A-057; MIGRATION engineering/migration-plan.md MG-019, MG-015
refs: F-005, R-064, AC-006, MG-019, MG-015, A-058, D-050, D-084, F-031, F-008, R-023, AC-011, D-076, D-093, DP-025, DP-026, F-019, AC-023, A-057, F-028, AC-038, D-092, D-081
supersedes: none
```

Session: Claude Code on the dev-ahmed PC, on the owner's "go ahead with what you can do" and the choices "Build the inventory table", "Browser check tooling" and "Open PR to main" (2026-10-14). The pull request is not opened: the GitHub CLI on this PC is not signed in (section 4).

## 1. F-005 the inventory table, candidate 03bb040

Built in 187c244 (A-058) and f5839d7 (review fixes), with one additive migration, 20261014_132451_migration_inventory. The inventory of engineering/migration/ (url-inventory.csv, media-inventory.csv, downloads-and-forms.csv) becomes one row each of `migration_inventory_item` (collection `migration-inventory`): `pnpm inventory:load` upserts by (site, kind, source key, sub-key), audits each write and never deletes; `pnpm inventory:table-check` counts each kind N of M against the files, requires a disposition and approval on every row, and checks that every redirect or merge row on its own site has exactly one imported redirect and every imported redirect names a row (MG-015). Read-only in the admin; holders of cms.navigation.manage read their own site's rows (A-058).

Independent review (fresh context, reviewer agent, static reading): needs changes, one HIGH, one MEDIUM, two LOW, one note, none wrong in use today. Taken: HIGH, the migration's hand-written NOT NULL and check constraint are untested by the push-built test schema, answered by checks 2 and 3 below and recorded in A-058 item 8; MEDIUM, split rows are not told apart by the redirect link check, recorded in A-058 item 7 (no split row exists); LOW, a media row without a WordPress id is refused (new unit test); LOW, changes to the WordPress id and sub-key are audited. Note, not changed: `site_id` NOT NULL with ON DELETE SET NULL is Payload's generated pattern, the same in the redirects migration.

Local checks: lint, typecheck, format; 584 of 584 tests (53 files) at 187c244, 20 new (inventory-table.test.ts 14, migration-inventory.int.test.ts 6); the pre-push local CI passed again at 03bb040. With the target rule of the collection switched off, the test "refuses a redirect or merge row without a new address" failed, then passed restored.

| # | Check | Result |
| --- | --- | --- |
| 1 | Images | `IADP_IMAGE_TAG=03bb040 docker compose --profile staging build`: iadp-app:03bb040 and iadp-migrate:03bb040 built. PASS |
| 2 | Migration proof on a scratch database (`iadp_scratch_mg019`, iadp-migrate:03bb040, dropped afterwards) | 24 of 24 up from empty (146 tables). The new migration alone down (table, both enum types and the `payload_locked_documents_rels` column gone, 23 left) and up again. Then each migration in its own batch: 24 of 24 rolled back one at a time, 0 failures, to 0 tables and 0 enum types; 24 of 24 up again, 146 tables. PASS |
| 3 | The database's own rules, on the scratch database, in one transaction rolled back | a second row with the same (site, kind, key, sub-key): refused by `site_kind_sourceKey_subKey_idx`; a redirect row with no target and a merge row with an empty target: refused by `migration_inventory_item_target_check`; a null sub-key: refused by NOT NULL; a keep row and a redirect row with a target: stored (2). PASS |
| 4 | Deploy (runbook N4) | migrate:status: 23 run, 1 new; migrate: 20261014_132451_migration_inventory, identity up to date; app and worker started, app Ready; `/`, `/admin`, `/sitemap.xml`, `/admin/collections/migration-inventory` 200 on 127.0.0.1 and 192.168.1.200. PASS |
| 5 | Load, in a one-off migrate container with engineering/migration mounted read-only | 1,047 rows in the files: created 1,047, updated 0, failed 0. A second run: created 0, updated 0, unchanged 1,047, failed 0. Stored rows the files no longer hold: 0. PASS |
| 6 | AC-006 against the table (`pnpm inventory:table-check`) | url 124 of 124, media 863 of 863, download 1 of 1, form 0 of 0, redirect 59 of 59; rows with a disposition 1,047 of 1,047; redirect and merge rows with their one redirect 112 of 112 (112 imported redirects on staging, no orphan). PASS |
| 7 | AC-006 against the files (`pnpm inventory:check`, unchanged) | pages 72 of 72, posts 28 of 28, categories 5 of 5, tags 7 of 7, author archives 1 of 1, media 863 of 863, downloads and forms 1 (no audit total); rows with a disposition 1,047 of 1,047. PASS |
| 8 | Audit and access | 1,047 audit events `migration-inventory.create`, actor `system`, each with field names and values of public addresses only; anonymous `GET` and `POST /api/migration-inventory` 403. PASS |

The 1,047 rows are the 1,044 of reports/verification-2026-09-30.md section 6 plus the 3 redirects A-048 added on 2026-10-01. Not built (A-058): the redirect's link as a foreign key, staff editing of a disposition with an approval step, `approved_at`, and TS-015's use of the table at run time.

Found on the way, not part of this change: `payload migrate:reset` fails on this schema ("table users_sessions does not exist") after rolling back the newest migration, so the runbook's whole-schema rollback must keep using one batch at a time, as check 2 did. Routed to eng-data.

## 2. Browser checks in Chrome (D-093), against staging at 03bb040

`pnpm test:browser` (playwright.config.ts, tests/browser/) drives the Chrome installed on the PC through Playwright 1.63.0, headless, at a desktop viewport (1280 by 800) and a phone viewport (390 by 844). 8 of 8 tests passed on 03bb040; the same checks had passed on 8940c77 before the deploy.

| # | Criterion | Result |
| --- | --- | --- |
| 1 | AC-011 (D-076: after slice S3) | 18 addresses at both viewports: the home page, the 16 addresses of the sitemap (every published template on staging: page, story, story index, category, tag, event, event list, publication, publication list, programme, programmes, people, documents, Arabic, contact form) and a missing address (the 404 page). axe-core 4.13.0 with the WCAG 2.0, 2.1 and 2.2 A and AA rules: 0 serious or critical violations, 0 colour-contrast failures, 0 contrast pairs axe could not decide. PASS on staging's content |
| 2 | The scan can fail | the same scan on the home page with injected pale text (#cccccc on white) and an unlabelled field reports `color-contrast` and `label`. PASS |
| 3 | AC-023, the browser half (NOT RUN on 2026-10-06) | /verify-0610-arabic: the ordinary Arabic paragraph is computed `direction: rtl` in IBM Plex Sans Arabic, the Qur'anic quotation `rtl` in Amiri Quran, and a face of each family has status `loaded` in `document.fonts`, so neither falls back. PASS. Seen in a screenshot (not committed): both right-aligned in their faces |
| 4 | AC-038, the browser half (NOT RUN on 2026-10-05) | /verify-0510-contact: Send with the fields empty marks "Your name" `aria-invalid`; a synthetic submission sent after 3.5 seconds shows "Message sent. Thank you. We have received your message and will reply soon." in a `role="status"` region. The database then holds 7 submissions (5 on 2026-10-05, 2 today, one per run), and their two notifications are queued and `blocked`, `not-on-allowlist`, so no email left staging. PASS for the confirmation; real-mailbox delivery still NOT RUN |

A first run of check 4 filled the form in under a second: the visitor saw the confirmation and nothing was stored, which is the bot trap working as D-092 intends (MIN_FILL_MS, 3 seconds). The check now waits as a person would, and its stored row is counted above, so it cannot pass on the trap's answer alone.

Limits. AC-011 covers the templates as staging holds them, with synthetic test content; the 65 imported pages and 37 stories are drafts and are scanned when they are published. The scan is automated; the owner's brand confirmation (AC-009) and a manual keyboard and screen-reader pass are separate. AC-045's click is not run: no operations link shows until U-010 is answered.

For the design review (eng-uiux), seen in the Arabic page's screenshot: the English translation sits at the far left under the Arabic, which is at the far right, so the two read as unrelated; the Qur'anic phrase is drawn small. Neither fails a criterion.

## 3. For the owner

- The migration inventory is now in the database on staging: 1,047 rows, every one with your approved disposition, and every old address that should redirect has exactly one redirect. Nothing can be edited in the admin; a change still goes through you (A-058).
- The accessibility scan you put off until the content types existed (D-076) has run in a real browser: no serious problem and no contrast failure on any public template on staging, on a desktop and a phone screen. It runs again with `pnpm test:browser` after every deploy, and again once the imported pages are published.
- The Arabic fonts load and draw right to left in a real browser, and the contact form shows its thank-you message in one. Two small layout points on the Arabic block are passed to design.
- The pull request into main is ready to open once the GitHub CLI on this PC is signed in (`gh auth login`). It would carry the whole application (main holds only the specification work so far).

## 4. Not done

- Pull request into main: `gh pr list` answered "To get started with GitHub CLI, please run: gh auth login". Nothing was opened.
- F-004 backups: not started. infrastructure.md section 10 applies once production exists, and DS-6 (where backups live) and U-011 (recovery targets) are open.
- The F-032 image check: a person answers "Shows a student" and records consent for each of 1,200 images (D-047, D-086); not automated.

## 5. Fresh-context verification

A verifier agent with no context from this session, at adacd01: VERIFIED. Reproduced: the change confined to the named paths (10 commits, the rest map/ only); lint, typecheck and format clean; 20 of 20 new tests; the lockfile gaining exactly @playwright/test 1.63.0, playwright 1.63.0, playwright-core 1.63.0, @axe-core/playwright 4.13.0 and axe-core 4.13.0, pinned exactly; staging on iadp-app:03bb040 with the four addresses 200 and the anonymous API 403; 1,047 rows (url 124, media 863, download 1, redirect 59), 1,047 audit events, 112 imported redirects, the check constraint, the NOT NULL sub-key and the unique index present, 7 submissions; `pnpm inventory:table-check` PASS with every figure of section 1 check 6; the AC-011 and AC-023 browser checks 6 of 6 at both viewports. Not re-run by the verifier: the scratch-database proof, the deploy and the load (section 1 checks 1 to 5 and 7), and the enquiry check, which writes a submission.
