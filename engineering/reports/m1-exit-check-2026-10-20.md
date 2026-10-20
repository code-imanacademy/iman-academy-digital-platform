# Milestone 1 exit check, local build (2026-10-20)

```
schema: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-10-20
candidate: 7e2b309 (application 5be54c9, deployed to staging on the dev-ahmed PC)
scope: AC-001 to AC-051 (engineering/requirements/m0-m1.md), 51 of 51
run: WF-002, on Ahmed Azim's direction of 2026-10-20 ("finish the site" as a localhost development build; deployment and cutover later)
based-on: reports/verification-2026-09-26.md to reports/verification-2026-10-20.md, features.md, decisions.md A-062 to A-066
```

## Verdict

**Local build: READY WITH CONDITIONS. Production: NOT READY**, by design of this pass. No Milestone 1 engineering gap is open: every acceptance criterion is met, or waits only on content review, on the owner, or on the deployment and cutover work this pass set aside. This is not the RELEASE gate: releasing to production is the owner's decision (U-002, U-003, U-004), after the deferred items below.

| Class | Count | Meaning |
| --- | --- | --- |
| MET | 31 of 51 | Passed on staging or by an automated test in the suite, nothing open for Milestone 1 |
| MET-LOCAL | 6 of 51 | Passes locally; a production-only part remains (real mailbox, production cache, GitHub Actions, a real-browser click) |
| CONTENT | 5 of 51 | The mechanism passes; it waits only on staff reviewing and publishing the imported drafts (D-050) |
| OWNER | 1 of 51 | The owner's own check |
| DEFERRED | 8 of 51 | Production, backups, CDN, payments, analytics and cutover, out of this pass; AC-029's Milestone 2 and 3 parts |

## Checks re-run for this exit check (2026-10-20, candidate 5be54c9 on staging)

| Check | Command | Result |
| --- | --- | --- |
| Full local CI | `pnpm ci:local` (lint, typecheck, prettier, vitest) | 62 of 62 files, 651 of 651 tests passed; also re-run by the pre-push hook ("local-ci: all stages passed") |
| SEO (AC-041) | `pnpm seo:check` in a migrate container (runbook step 8) | PASS: 3 of 3 pages complete, sitemap 3 of 3, 0 unpublished listed |
| Browser (AC-011, AC-023, AC-038) | `pnpm test:browser` (runbook step 10) | 8 passed |
| Inventory (AC-006) | `pnpm inventory:table-check` (runbook step 9) | PASS: 1,047 of 1,047 rows with a disposition; redirect and merge rows with their redirect 118 of 118 |
| Redirects (AC-042) | `pnpm redirects:check` against http://app:3000 with engineering/migration/url-inventory.csv | NOT MET, content only: 15 of 182 pass; every one of the 167 failures is a 404 of a page or story still in draft (3 of 3 sampled targets confirmed draft); redirect table 122 rows, 0 with more than one hop |

## Per criterion

| AC | Class | Evidence | Note |
| --- | --- | --- | --- |
| AC-001 | MET | verification-2026-10-05.md | Project map (D-091) |
| AC-002 | MET-LOCAL | verification-2026-10-03.md | GitHub Actions part waits for DS-4 |
| AC-003 | DEFERRED | features.md F-003 | Production rollback |
| AC-004 | MET | verification-2026-10-03.md | Secret scan clean |
| AC-005 | DEFERRED | features.md F-004 | Backups and restore |
| AC-006 | MET | inventory:table-check, above | |
| AC-007 | DEFERRED | D-088 | CDN decision before cutover |
| AC-008 | DEFERRED | features.md F-007 | Payment sandbox (U-026, U-027) |
| AC-009 | OWNER | verification-2026-09-26.md | The owner's brand check |
| AC-010 | MET | verification-2026-10-14.md | One h1 per template; the image-alt half is enforced by AC-024's rule; no published page uses an image yet |
| AC-011 | MET | test:browser, above | 0 serious or critical |
| AC-012 | MET-LOCAL | verification-2026-09-28.md | Production cache time not set yet |
| AC-013 | MET | verification-2026-09-28.md | |
| AC-014 | MET | verification-2026-09-26.md | |
| AC-015 | CONTENT | verification-2026-10-06.md | The four programme drafts need their facts |
| AC-016 | CONTENT | verification-2026-09-30.md | Imported stories still draft |
| AC-017 | MET | verification-2026-10-06.md | |
| AC-018 | MET | verification-2026-10-06.md | |
| AC-019 | MET | verification-2026-10-15.md | |
| AC-020 | CONTENT | verification-2026-10-20.md item 4 | Albums are drafts; consent assumed on staging only (A-062); U-083 open for production |
| AC-021 | MET | verification-2026-10-06.md | |
| AC-022 | MET | verification-2026-10-06.md | |
| AC-023 | MET | test:browser, above | |
| AC-024 | MET-LOCAL | verification-2026-10-20.md item 4; D-089 | Description assumed on staging only (A-066); real descriptions before production |
| AC-025 | MET | verification-2026-09-26.md | |
| AC-026 | MET | verification-2026-09-26.md | |
| AC-027 | MET | verification-2026-09-26.md | |
| AC-028 | MET | verification-2026-09-26.md | Seen again 2026-10-20: staging refused the same person reviewing their own submission |
| AC-029 | DEFERRED | verification-2026-09-26.md | Audit part PASS; admissions, fundraising and shop parts wait for those records (Milestones 2 and 3) |
| AC-030 | MET | verification-2026-09-27.md | |
| AC-031 | MET | verification-2026-09-27.md | |
| AC-032 | MET | verification-2026-09-26.md | |
| AC-033 | MET | verification-2026-10-20.md item 5 | Queue half closed by tests/int/notifications.int.test.ts |
| AC-034 | MET | verification-2026-09-26.md | |
| AC-035 | MET | verification-2026-09-27.md | |
| AC-036 | MET-LOCAL | verification-2026-09-27.md | Production mailbox |
| AC-037 | MET | tests/int/access.int.test.ts:419 (in the 651 passing) | Edit and delete refused for everyone, each refusal logged |
| AC-038 | MET-LOCAL | verification-2026-10-05.md; test:browser | Real-mailbox delivery not run (U-007) |
| AC-039 | MET | verification-2026-10-05.md | |
| AC-040 | MET | verification-2026-10-20.md item 1 | Search (A-063) |
| AC-041 | MET | seo:check, above | |
| AC-042 | CONTENT | redirects:check, above | Passes as the imported drafts are published |
| AC-043 | MET | tests/int/wp-import.int.test.ts:224 (in the 651 passing) | A second run adds nothing |
| AC-044 | MET | src/modules/migration/wordpress/html.test.ts, builders.test.ts (in the 651 passing) | |
| AC-045 | MET-LOCAL | verification-2026-10-06.md | The click in a real browser not run; address waits for U-010 |
| AC-046 | DEFERRED | features.md F-034 | Analytics (U-022) |
| AC-047 | CONTENT | verification-2026-10-20.md item 3 | Policy pages are drafts until reviewed (D-095, A-065); the enquiry form's notice is still staging's placeholder |
| AC-048 | DEFERRED | features.md F-036 | Cutover checklist |
| AC-049 | DEFERRED | features.md F-036 | Post-cutover check |
| AC-050 | MET | verification-2026-10-20.md item 2 | Trust site (A-064) |
| AC-051 | MET | verification-2026-10-20.md item 2 | |

## What stands between this build and production

1. **Content review (staff):** 79 of 89 pages and 38 of 40 stories are drafts (D-050). Publishing them closes AC-015, AC-016, AC-020 and AC-042. The policy pages need their review first (AC-047, D-095).
2. **The owner's open questions:** U-083 (photo consent), U-013 and U-007 (privacy law, retention, contact addresses), U-022 (search and analytics at cutover), U-052 and U-051 (the Trust's launch), U-010 (operations link), U-002 to U-004 (cutover), and AC-009 (the brand check).
3. **Remove the development assumptions:** real consents and descriptions replace A-062 and A-066 on every image used (the image-check worklist, SCR-108); in production they never count, so nothing assumed can reach the public.
4. **Deployment:** F-003 production, F-004 backups, F-006 CDN, the mailbox (AC-036, AC-038), then F-036 cutover (AC-048, AC-049).

## What this does not prove

It does not prove anything about a production server, which does not exist. CONTENT items are not shown to pass: their mechanism passes and their data is unpublished. Real-mailbox delivery, the owner's brand judgement and a real-browser click on the operations link were not exercised in this check.
