# Verification report: F-030 slice 2, the Yoast search text carried by the import

```
schema: 1
version: 1
status: proposed 2026-10-04
based-on: REQUIREMENTS engineering/requirements/m0-m1.md (R-090, AC-041); DECISIONS D-090, D-066, D-050
refs: F-030, F-032, AC-041, D-090, D-066, D-050, D-068, A-049, U-020
supersedes: none
```

## 1. F-030 slice 2 on staging, candidate f802023

Built in db2cdf8 (D-090): the import copies each imported item's Yoast search description and written search title into its own search fields (src/modules/migration/wordpress/yoast.ts), and the loader's fingerprint counts those fields once set (src/modules/migration/wordpress/load.ts), so a re-run never overwrites a person's text. Local checks: lint, typecheck, format; 448 of 448 tests, 6 of them new (src/modules/migration/wordpress/yoast.test.ts, 5; tests/int/wp-import.int.test.ts, 1). The new integration test failed with the fingerprint rule disabled (a person's description was overwritten: `expected +0 to be 1`), then passed with it restored. Deployed with no migration (16 of 16 already run).

| # | Check on staging | Result |
| --- | --- | --- |
| 1 | Health | `/`, `/admin`, `/sitemap.xml`, `/robots.txt` 200; app iadp-app:f802023 Ready, worker iadp-migrate:f802023. PASS |
| 2 | The import (runbook N4 step 7) | stories 37 planned: updated 5, unchanged 32; pages 69 planned: updated 15, unchanged 54; 0 published, in review, edited, address taken or failed; media 1,200 already there; notes: seo-description-carried 20, seo-description-shortened 9, seo-title-carried 2, seo-title-default 3. Exit 0. PASS |
| 3 | The database | latest draft versions of imported items with a search description: pages 15 of 69, stories 5 of 37; with a search title: pages 1, stories 1; longest description 157 (pages) and 158 (stories) of 160; longest title 34 and 37 of 60; ending in an ellipsis: 7 pages, 2 stories; published imported items: 0. The main rows hold no search text, as expected: a never-published item's draft lives in its version rows. PASS |
| 4 | AC-041, `pnpm seo:check` (runbook N4 step 8) | 5 of 5 pages with title, description and canonical; 5 of 5 in the sitemap; 0 listed but not published; 0 twice. AC-041: PASS |

Package figures (2026-09-24, counts only): 20 Yoast descriptions (15 pages, 5 posts), all 20 on a planned item; 5 Yoast titles, 2 written by someone and carried, 3 equal to the site's own title. The crawl of 2026-09-23 counted 21 pages with a description; the 21st is not in the package's content tables.

Not checked: how a carried description reads on a public page, since every imported item is still a draft; it will show once the content review publishes them, and AC-041 is re-run then.

Fresh-context verifier at cc317f8: VERIFIED, all seven claims reproduced. db2cdf8 changes only the five named files in src/ and tests/ (with the three engineering records); f0c2adf and the map commits touch only engineering/ and map/. `pnpm run ci:local`: 448 of 448 tests (37 files), lint, typecheck and format clean; the 6 new tests confirmed by counting the diff (5 in yoast.test.ts, 10 to 11 in wp-import.int.test.ts), not by re-running the suite at the parent commit. Staging on f802023 with the four addresses 200; the database figures of check 3 exactly; AC-041 PASS by the runbook command; the package's 20 descriptions and 5 titles; and, in the code, no `seo` key in an item's planned data without Yoast text, and the search fields in the fingerprint only once set.

## 2. For the owner

- 9 of the 20 carried descriptions were longer than 160 characters and now end in an ellipsis; the content review (U-020) should rewrite them rather than publish them cut.
