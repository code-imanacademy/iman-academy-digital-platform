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

## 4. For the owner

- F-002 is verified except the GitHub Actions half of AC-002 (DS-4).
- AC-001: reword it to the map as built (committed content, a note per file, screens and workflows instead of spec-id notes, byte-identical rebuilds), with a D- recording the screens-and-workflows change. Until then F-001 stays "Implemented, awaiting verification".
