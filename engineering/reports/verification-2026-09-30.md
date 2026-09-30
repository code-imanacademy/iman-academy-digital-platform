# Verification report: F-031 redirect management, slice 1, on staging

```
schema: 1
version: 1
status: proposed anchor 4b98d99 2026-09-30
based-on: REQUIREMENTS engineering/requirements/m0-m1.md@4b98d99 (F-031 Implemented slice 1, awaiting verification), DECISIONS D-083
refs: F-031, R-091, R-044, AC-042, AC-016, SCR-025, SCR-055, MG-015, D-083, F-005, U-005
supersedes: none
```

## 1. Run

| Field | Value |
| --- | --- |
| Called by | the session on the dev-ahmed PC, on the owner's instruction "go ahead" (2026-09-30) |
| Independence | L0: the session that built F-031 also deployed and verified it. The code was reviewed independently first (a read-only reviewer, 2026-09-30, approve with findings; all five findings fixed in 161e2b3) |
| Candidates | 161e2b3, deployed and found broken for 301s (section 3); then 4b98d99, which fixes it. Images `iadp-app:4b98d99` and `iadp-migrate:4b98d99`. 1 new migration (20260930_065303_redirects), run with 161e2b3 |
| System | staging on Ahmed Azim's PC, database `iadp_staging`, `http://127.0.0.1:3100` and `http://192.168.1.200:3100` |
| Accounts | synthetic only: `verify-publisher-synth@example.test` (publisher on main, holds cms.navigation.manage) and `verify-author-synth@example.test` (content-contributor on main) |
| Scripts | `engineering/work/verify-s2/zz-f031-redirects.ts`, `zz-f031-timing.ts` and the synthetic inventory `zz-f031-inventory.csv` (git-ignored), run in the worker container through `pnpm payload run` and `pnpm redirects:check`, then removed from the container |

## 2. Results

| Id | Status | Evidence |
| --- | --- | --- |
| R-091, staff keep redirects as data | PASS | The publisher created 3 redirects through the platform's own access (`overrideAccess: false`): `/verify-3009-old-news/` to `/en/news-and-stories/` (301), `/category/verify-3009-achievements/` to the verification category listing (301), and `/verify-3009-retired/` (410). Each was stored normalised (no trailing slash, origin staff) and wrote one `redirect.create` audit event attributed to `staff:6` (07:18:07.870Z, .887Z, .900Z) |
| Access and table rules | PASS | Refused: the contributor's create (403); the publisher's delete (403); a chain to `/verify-3009-old-news/` (400, "itself redirects to /en/news-and-stories. Point this redirect at /en/news-and-stories instead"); `https://evil.example/` (400, not an allowed host); `/%5Cadmin` (400, the encoded backslash of review finding 1); `/admin/` (400, a platform address) |
| Served answers | PASS on 4b98d99 | `/verify-3009-old-news/` and `/verify-3009-old-news` answer 301 with `location: /en/news-and-stories` and `cache-control: no-store`, on both addresses; with `?utm_source=x` the query is kept. The category redirect answers 301 to its listing. Followed with curl, each lands on 200 after 1 redirect. `/verify-3009-retired/` answers 410 with "This page has been removed" and a link to `/`. `/en/news-and-stories/` and the category listing with a trailing slash answer 200 in place (no 308). `/admin/` answers 200 and `/admin/login` still answers 307 to `/staff/sign-in` |
| A change without a deployment | PASS | A redirect saved by the publisher (`zz-f031-timing.ts`) was served as 301 5 seconds after the save; the design allows up to 30 seconds (D-083) |
| SCR-025, the not-found screen | PASS (finding A of 2026-09-28 closed) | `/does-not-exist/` answers 404 and its page holds "Page not found" (title and heading), the skip link, "Our Founding" from the menu and "145 Kawdana" from the footer |
| AC-042 checker, synthetic inventory | PASS (the checker works) | 8 rows run against `http://app:3000`: 6 of 8 pass (keep, improve, redirect with its named target, merge, retire as 410, retire as 404). The 2 negative controls fail as they should: a kept address answering 404, counted as 1 never-event, and a redirect whose target differs from the inventory's. Redirect table: 4 rows, 0 with more than one hop. Exit code 1 |
| AC-042 on the real inventory | NOT MET, as expected | `url-inventory.csv`: 114 of 115 rows are on iman.academy; 0 of 114 pass, and all 114 fail for one reason, "no disposition recorded (F-005)". AC-042 can pass only once F-005 records a disposition per address (U-005) and the redirect map is loaded from the export (U-001, F-032) |
| AC-016 | NOT RUN | It needs the 28 migrated posts (F-032) and their redirects |

## 3. Findings

**Finding A (fixed in 4b98d99): every 301 answered 500 on 161e2b3.** The proxy sent a relative `Location`. The app log showed `TypeError: Invalid URL` with the relative path as input, once per request. Next's server reads a proxy's `Location` as an absolute URL, and turns a same-origin one into a path itself. The integration tests had passed because they call `proxy()` directly, without Next's server around it. The proxy now builds the absolute address from the request; the test now asserts the absolute form. On 4b98d99 the log holds 0 "Invalid URL" lines and the header on the wire is still the path.

**Finding B: the checker's default inventory path works only from a clone.** The image leaves out `engineering/` (`.dockerignore`), so in a container `IADP_CHECK_INVENTORY` must name a copied file. Recorded here; no change made.

## 4. Left on staging

Redirects are never deleted (R-044), so the 4 verification redirects stay on staging, each with the note "Verification 2026-09-30 (F-031), synthetic": `/verify-3009-old-news`, `/category/verify-3009-achievements`, `/verify-3009-retired` and `/verify-3009-timing`. No script or file is left in the container.

## 5. The redirect map from the inventory (F-005 slice A, D-084, D-085), at 340ed4c

Candidate 340ed4c (`iadp-app:340ed4c`, `iadp-migrate:340ed4c`), no new migration. `pnpm redirects:load` was run twice in the worker container with the committed `url-inventory.csv` copied in:

| Run | Result |
| --- | --- |
| 1 | 44 of 44 planned rows on iman.academy: created 44, updated 0, unchanged 0, staff redirects kept 0, failed 0 |
| 2 | created 0, updated 0, unchanged 44, failed 0 (idempotent) |

`pnpm redirects:check` against `http://app:3000` with the same inventory, 31 seconds after the load (the cache time):

| Measure | Result |
| --- | --- |
| Addresses on iman.academy | 114 of 115 rows (the other is the Trust site) |
| Pass | 7 of 114: the home page (2 rows) and the 5 addresses that redirect to the news listing (4 empty tags, 1 author archive) |
| Redirect and merge rows | 44 of 44 answer 301 to the inventory's target in one hop; 39 of those targets answer 404, because the stories, listings and merge targets are not on staging yet |
| Keep rows answering 404 | 68 of 71 (every page not yet migrated) |
| Redirect table | 48 rows (44 imported, 4 from section 4), 0 with more than one hop |

AC-042: NOT MET, and now only for want of content. Every failure is an address whose page or story has not been imported; none is a missing or wrong redirect. It closes with F-032 (the import), after which the same check is run again.
