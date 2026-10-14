# Verification report: migration rollback, F-001 project map and F-002 repository and CI

```
schema: 1
version: 1
status: proposed 2026-10-03
based-on: REQUIREMENTS engineering/requirements/m0-m1.md (R-060, AC-001, R-061, AC-002, R-062, AC-004); DECISIONS D-010, D-042, D-043
refs: F-001, F-002, F-003, AC-001, AC-002, AC-004, D-010, D-042, D-043, D-045, A-002, A-045
supersedes: none
```

## 1. Every migration rolls back (F-003)

The release runbook (N4, known gaps) said the six S1 migrations (20260924_*) could not be rolled back with `migrate:down`. Run on a scratch database `iadp_scratch_down` on the local PostgreSQL, dropped afterwards; staging was not touched.

| Step | Result |
| --- | --- |
| Up from empty | 16 of 16 migrations ran. |
| Down, as generated | the ten migrations after 24 September and 20260924_111533_page_address_unique rolled back; 20260924_104605_pages_workflows failed: `constraint "payload_locked_documents_rels_pages_fk" of relation "payload_locked_documents_rels" does not exist` (the `DROP TABLE ... CASCADE` before it had already removed the key). Its transaction rolled back, leaving 5 migrations recorded. |
| Cause, both failures | the generated down() of 20260924_104605_pages_workflows and 20260924_082217_roles_sites_audit drops the tables before the foreign keys, indexes and columns of `payload_locked_documents_rels` that point at them. The other four S1 migrations were correct as generated. |
| Fix | both down() reordered by hand to drop the `payload_locked_documents_rels` keys, indexes and columns first, as 20260926_171434_config_service was. 20260924_082217_roles_sites_audit also lost data: it re-added the interim `system_administrator` flag (A-045) as false for everyone, so after a rollback no account could administer. It now sets the flag for every holder of the system administrator role before the roles are dropped, mirroring its up(). |
| Down, fixed, one migration at a time | with one synthetic administrator (`verify-down@example.test`) added, each migration was given its own batch and rolled back in turn: all five rolled back; after 20260924_082217_roles_sites_audit the account's flag read `t`. After 20260924_063629_initial: 0 tables and 0 enum types left in `public`. |
| Up again | 16 of 16 migrations ran, then `identity:migrate`, then one Payload start (`pnpm media:sizes` on an empty media folder: made for 0, failed 0), which installs the protection triggers in `onInit`. |
| Same schema as staging | `pg_dump --schema-only` of the scratch database and of `iadp_staging` differ only in pg_dump's random `\restrict` session token (2 lines each side, of 4,760). |

Checks on the two changed files: prettier passes; `pnpm typecheck` passes; eslint ignores src/migrations by configuration.

Fresh-context verifier, on its own scratch database `iadp_verify_mig` (dropped afterwards): VERIFIED, every figure reproduced. Commit 2844758 changes only the two down() bodies (both up() bodies byte-identical before and after); 16 of 16 up; 16 rolled back one at a time, each in its own batch; the synthetic administrator's flag read `t` after 20260924_082217_roles_sites_audit; 0 tables and 0 enum types after the last; 16 of 16 up again; after `identity:migrate` and one Payload start the schema equals `iadp_staging` once the two `\restrict` token lines are set aside (4,758 of 4,758 lines identical). The staging containers were untouched throughout.

## 2. F-001 project map (AC-001), fresh-context verifier

Run in a throwaway local clone, deleted afterwards.

| # | Check | Result |
| --- | --- | --- |
| 1 | The tool's tests | build.test.mjs 8 of 8, hooks.test.mjs 6 of 6. PASS |
| 2 | One note per file | 307 of 307 committed, included files have a note. PASS |
| 3 | Second run byte-identical | `diff -rq` of two runs: no difference. PASS |
| 4 | Committed map equals a fresh build at HEAD | `git status --porcelain map/` empty; build: 19 workflows, 107 screens, 307 files, 990 connections, 0 broken references, 472 notes. The pre-push `map-fresh` stage: "472 notes match the committed map". PASS |
| 5 | Hooks | post-commit, post-merge and post-rewrite run `.githooks/update-map`, which commits "chore(map): update the project map" only when the map changed; the last 20 commits alternate content and map commits with no exception. PASS |
| 6 | AC-001 as written | FAIL against the text, not the system. AC-001 (DECIDED, D-010) asks for uncommitted files in the map and one note per spec id. The tool reads HEAD only (tools/project-map/build.mjs, `git ls-tree ... HEAD`), and has no spec-id notes (build.test.mjs asserts "no spec-id notes"). F-001's trigger line also names checkout, which never rebuilds. |

Committed content only and no rebuild on checkout are what the owner decided in D-042 (2026-09-23), which superseded A-002; AC-001 and F-001 were not updated to match. Dropping the spec-id notes in favour of screens and workflows is recorded only in the header of .claude/rules/project-map.md ("Version 3: organised by screens and workflows, owner's request"), with no D-. Both are put to the owner (section 4).

## 3. F-002 repository and CI (AC-004 and the local CI of D-043)

Fresh-context verifier: VERIFIED. Re-run at HEAD 54820ff, after the section 1 commit landed during the check.

| # | Check | Result |
| --- | --- | --- |
| 1 | `pnpm ci:local` | lint, typecheck and format clean; 418 of 418 tests (33 of 33 files). PASS |
| 2 | Pre-push hook | `core.hooksPath` is `.githooks`; `.githooks/pre-push:7` runs `tools/ci/local-ci.mjs --pre-push`, which returns 1 on any failed stage (lines 195-197, 204; established by reading). Run end to end: map-tests 20 of 20, map-fresh 473 notes match, secrets nothing found, application passed. PASS |
| 3 | AC-004 secret scan | the scanner's built-in patterns (gitleaks is not installed, so this is what runs) over 182 of 182 commits reachable from HEAD (185 in the repository; the other 3 are only on main or dev-azim): 0 findings. An independent grep for key, token and connection-string shapes: 0 real credentials; the 3 connection-string matches are test fixtures with made-up passwords, the one the scanner sees is in tools/ci/secret-allowlist.txt. PASS |
| 4 | Local development | the db container is healthy; src/modules/system/env.ts validates the environment with Zod and names keys, never values. `docker compose up` was not run, because the same container serves staging on this PC. PASS |
| 5 | No tracked secret | `.env` is ignored (`.gitignore:5`) and not tracked; the only matching tracked files are `.env.example`, the allow-list and their map notes. PASS |

Not claimed: the GitHub Actions half of AC-002 (a failing pull request blocked from merging) waits for DS-4.

## 4. F-030 slice 1 on staging, candidate 1380f7c

Built in b6bf72d, review fixes in 8652c60 (A-049). Local checks: lint, typecheck, format; 441 of 441 tests, 23 of them new (src/modules/cms/seo.test.ts, src/modules/cms/seo-check.test.ts, tests/int/sitemap.int.test.ts). The noindex-outside-production tests and the published-only sitemap tests were shown to fail with the rule broken (7 of 18 failed), then passed with it restored. Independent review (fresh context): needs changes, one should-fix: a missing address described itself as the home page, with a canonical to "/" and, in production, index; now it carries no canonical or robots of its own and the layout's noindex applies. Two hardening notes also taken: the check reads terms of its own site only, and robots.txt records the longest-match rule. The image built for b6bf72d and 1380f7c; deployed with no migration.

| # | Check on staging | Result |
| --- | --- | --- |
| 1 | Health | `/`, `/admin`, `/sitemap.xml`, `/robots.txt` 200; app iadp-app:1380f7c, worker iadp-migrate:1380f7c. PASS |
| 2 | Staging is not indexed | robots.txt is `User-Agent: *` `Disallow: /`; every page carries `noindex, nofollow`. PASS |
| 3 | Sitemap | 5 addresses: the 5 published items (1 page, 2 stories, 1 category, 1 tag, all synthetic from the F-012 check); none of the 74 draft pages or 38 draft stories. PASS |
| 4 | A story's head | title, description (its summary), canonical, Open Graph (type article, site name, locale), Twitter card, and Article and BreadcrumbList structured data. PASS |
| 5 | A missing address | 404, `noindex`, no canonical. PASS |
| 6 | Old Yoast sitemaps | `/sitemap_index.xml` and `/post-sitemap.xml` each answer one 301 to `/sitemap.xml`. PASS |
| 7 | AC-041, `pnpm seo:check` | pages with a title, meta description and canonical URL 5 of 5; published addresses in the sitemap 5 of 5; listed but not published 0 of 5; listed twice 0. AC-041: PASS. The first run reported every address missing: the migrate container reads `SITE_URL_MAIN` from `.env` (localhost), not the app's override, so the run passes the app's address (release-runbook N4 step 8). |

Found on staging: Next writes the home page's canonical without its final slash (`http://192.168.1.200:3100`) while the sitemap lists `…:3100/`, one address in two spellings; the check now compares them as one (a test shown to fail without it). No home page is published on staging yet, so the home page was not part of the check. AC-041 holds for staging's 5 published items only: it is to be re-run once the content review publishes the 106 migrated drafts. The home page shows no description because staging's site settings have no default description; a page without its own description, introduction or summary will fail the check until one is set.

Fresh-context verifier at 8adab24: VERIFIED, all ten claims reproduced. 442 of 442 tests (36 files), lint, typecheck and format clean; staging on 1380f7c with the four addresses 200; robots.txt disallow-all and noindex on pages; the sitemap's 5 entries equal the database's published set (pages: 1 published of 75; stories: 2 published of 40; the one category and one tag both carried by them); a story's canonical equals its sitemap address, with Open Graph, Twitter and Article and BreadcrumbList data; a missing address 404 with noindex and no canonical; each old Yoast sitemap one 301; `pnpm seo:check` run by the runbook command: AC-041 PASS; `GET /api/media` totalDocs 0 of 1,200, and no sitemap page references `/api/media/file/`. Note: a 404 carries the noindex tag twice (Next's own and the layout's), identical, harmless.

## 5. For the owner

- F-030 slice 1 is verified on staging; AC-041 is to be re-run after the content review publishes the migrated drafts, and staging needs a default site description (site settings) so a page with none of its own still has one.
- F-002 is verified except the GitHub Actions half of AC-002 (DS-4).
- AC-001: reword it to the map as built (committed content, a note per file, screens and workflows instead of spec-id notes, byte-identical rebuilds), with a D- recording the screens-and-workflows change. Until then F-001 stays "Implemented, awaiting verification".
