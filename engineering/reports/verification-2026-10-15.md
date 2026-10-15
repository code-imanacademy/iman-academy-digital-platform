# Verification report: F-015 testimonials with consent state (AC-019) on staging; the D-097 inventory reload

```
schema: 1
version: 1
status: proposed 2026-10-15
based-on: REQUIREMENTS engineering/requirements/m0-m1.md (R-075, AC-019, R-064, AC-006); DECISIONS D-094, D-097, A-059, A-058, D-084
refs: F-015, R-075, AC-019, D-094, A-059, MG-012, SCR-014, F-005, D-097, AC-006
supersedes: none
```

Session: Claude Code on the dev-ahmed PC, 2026-10-15, on the owner's answers to U-095, U-008, U-103 and U-104, "commit and reload staging", "yes start" (F-015) and "Push and deploy".

## 1. The D-097 inventory reload (ed08c8d), on 03bb040

| # | Check | Result |
| --- | --- | --- |
| 1 | `pnpm inventory:check` against the files | 1,047 of 1,047 rows with a disposition; class counts as the audit. PASS |
| 2 | `pnpm inventory:load`, one-off migrate container, inventory mounted read-only | updated 6, unchanged 1,041, failed 0. PASS |
| 3 | `pnpm redirects:load` | created 6, unchanged 112, failed 0. PASS |
| 4 | `pnpm inventory:table-check` | url 124 of 124, media 863 of 863, download 1 of 1, redirect 59 of 59; redirect and merge rows with their one redirect 118 of 118. PASS |
| 5 | The six addresses | /learning/, /early-learning-centre/, /dap-unit-lower-primary/, /girls-section/, /boys-section/, /sdg-action/ each 301 to its D-097 target: /en/explore/our-curriculum, /en/explore/early-years, /en/explore/primary-years, /en/explore/our-learners (both sections) and /en/student-life/the-community-helper. PASS |

Not done: the six pages' earlier drafts (WordPress 2440, 2471, 2473, 2476, 2478, 2490) remain on staging, unpublished; their removal waits for the owner.

## 2. F-015 testimonials, candidate d7155bc

Built in 5653ccc (A-059) and 3d5997e (review fix: consent changes audited). One additive migration, 20261015_055750_testimonials. Independent review of 5653ccc: approve with fixes; warning 1 (consent changes not audited) fixed in 3d5997e; notes 2 to 8 need no change (A-059 addendum).

| # | Check | Result |
| --- | --- | --- |
| 1 | Local checks | lint, typecheck, format clean; 601 of 601 tests (55 files), 17 more than at 03bb040 (inventory.test.ts 1 for D-097, testimonials.int.test.ts 11, testimonials.test.tsx 5). With the consent rule switched off, 3 of the then 10 integration tests failed, then passed restored. PASS |
| 2 | Migration proof on a scratch database (`iadp_scratch_f015`, dropped afterwards) | iadp-migrate:03bb040 up from empty: 146 tables. iadp-migrate:d7155bc up: 150 tables, 4 testimonial tables. `migrate:down`: only 20261015_055750_testimonials went down; 146 tables, 0 testimonial tables, 0 testimonial enum types. Up again: 150. The migration renames no existing index (the collection is registered last). PASS |
| 3 | Deploy (runbook N4), after pushing dev-ahmed | migrate:status: 1 new; migrate: 20261015_055750_testimonials, identity up to date; app and worker started, Ready; `/`, `/admin`, `/sitemap.xml`, `/admin/collections/testimonials`, `/api/testimonials` 200. PASS |
| 4 | AC-019 on staging | engineering/work/verify-f015/zz-f015-check.ts (git-ignored), copied into the worker, run as the synthetic author, reviewer and publisher, then removed (16 scripts, as shipped): a synthetic testimonial with no consent recorded, submitted and approved, was refused at publishing with "Record the contributor’s consent before this testimonial is published."; one with consent recorded published. PASS |
| 5 | The public read | /verify-1510-testimonials 200, one h1, shows "Synthetic parent B" only; the public API lists 1 testimonial (also with `draft=true`); the unconsented one by id 404, the consented one 200; the versions endpoint 403; the sitemap lists no testimonial (only the verification page itself). PASS |
| 6 | Browser checks (D-093), `pnpm test:browser` against staging | 8 of 8 at both viewports; AC-011 scanned 19 addresses (the testimonial list page among them), 0 failures, 0 undecided contrast pairs. PASS |

The synthetic testimonials and page stay on staging as test content, as the earlier verification pages do.

Not run: the withdrawal flow on staging (covered by the integration test "consent withdrawn: a publisher unpublishes it, and it cannot be published again"); the real testimonials, which staff enter from the imported draft of /en/news-and-stories/testimonials (A-059).

## 3. Fresh-context verification

A verifier agent with no context from this session, at a432d26: VERIFIED. Reproduced: the change confined to the 23 named files (the five map commits touch map/ only); `pnpm run ci:local` exit 0 with 601 of 601 tests in 55 files; exactly 6 inventory rows changed from keep to redirect with D-097, `pnpm inventory:check` 1,047 of 1,047; staging on iadp-app:d7155bc with the six redirects to the targets above, the public API listing 1 testimonial (also with `draft=true`), the unconsented one 404, versions 403, and the verification page with one h1 showing only the consented testimonial; the migration's up() adds only. Its one finding, that this report did not print the six targets, is fixed above. Not re-run by the verifier: the scratch-database proof, the deploy, the browser checks and the AC-019 publishing script (section 2 checks 2 to 4 and 6).

## 4. D-096 Instagram cards, candidate e0d7a7a

Built in f91367d. The reader turns an Instagram reel or post (a Cornerstone video element or an iframe) into an instagram block, its address rebuilt from the kind and id only; the converter makes it a Call to action block, "Video on Instagram" with "Watch on Instagram" linking to the reel. No Instagram script or embed reaches the new site.

| # | Check | Result |
| --- | --- | --- |
| 1 | Local checks | lint, typecheck, format clean; 612 of 612 tests (57 files), 4 new (an embed becomes a card with no flag; the address finder, which refuses other hosts, profiles and short ids; an Instagram iframe; the converter's card, whose link passes the publishing rule). PASS |
| 2 | Dry run on the 2026-09-24 package (`pnpm wp:dry-run`, report in C:\IADP-import\reports\) | instagram blocks 11; no `unsupported-video:instagram` flag (4 `unsupported-video:no-source` remain, elements with no embed at all); needs restructuring 13 of 109, against 20 of 109 on 2026-09-26: the 7 reel items (3898, 4186, 4423, 4731, 4735, 5241, 5252) now import unattended. PASS |
| 3 | Deploy and import re-run on staging (runbook N4 step 7, package mounted read-only) | iadp-app:e0d7a7a, no migration; `pnpm wp:import`: pages updated 5, unchanged 58; stories updated 2, unchanged 35; failed 0; none left for being published or edited by staff; conversion note instagram-as-card 11. PASS |
| 4 | The stored cards | in the latest versions: 9 Instagram call-to-action blocks on 5 pages and 2 on 2 stories, 11 in all, each linking to https://www.instagram.com/<kind>/<id>/ with no query. PASS |

Not done: thumbnails beside the cards (D-096: when the owner supplies them, staff add an Image block); the items stay drafts until the content review.
