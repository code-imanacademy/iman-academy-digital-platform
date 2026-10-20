---
path: "tests/int/wp-import.int.test.ts"
group: "Tests"
tags: [area/tests, ext/ts]
bytes: 22720
lines: 563
commits: 6
first_commit: 2026-09-30
last_commit: "2026-10-04 db2cdf8"
---
# wp-import.int.test.ts

`tests/int/wp-import.int.test.ts` in **Tests**. [Open the file](../../../../tests/int/wp-import.int.test.ts).

## Screens and workflows

Screens: [[screens/Standard content page (SCR-002)|Standard content page]], [[screens/Story article (SCR-011)|Story article]], [[screens/Event detail (SCR-013)|Event detail]], [[screens/Gallery album (SCR-018)|Gallery album]], [[screens/Page not found or gone (SCR-025)|Page not found or gone]], [[screens/Content editor (SCR-049)|Content editor]], [[screens/Media library (SCR-052)|Media library]], [[screens/Migration import report (SCR-056)|Migration import report]], [[screens/Image checks (SCR-108)|Image checks]]

## Links to

- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (mention, line 185)
- [[files/src/modules/identity/migrate.ts.md|src/modules/identity/migrate.ts]] (import, line 28)
- [[files/src/modules/migration/csv.ts.md|src/modules/migration/csv.ts]] (import, line 18)
- [[files/src/modules/migration/wordpress/load-plan.ts.md|src/modules/migration/wordpress/load-plan.ts]] (import, line 19)
- [[files/src/modules/migration/wordpress/load.ts.md|src/modules/migration/wordpress/load.ts]] (import, line 20)
- [[files/src/modules/migration/wordpress/package.ts.md|src/modules/migration/wordpress/package.ts]] (import, line 21)
- [[files/src/modules/workflow/service.ts.md|src/modules/workflow/service.ts]] (import, line 22)
- [[files/src/payload-types.ts.md|src/payload-types.ts]] (import, line 17)

## Linked from

- [[files/engineering/reports/m1-exit-check-2026-10-20.md.md|engineering/reports/m1-exit-check-2026-10-20.md]] (mention, line 82)
- [[files/engineering/reports/verification-2026-10-01.md.md|engineering/reports/verification-2026-10-01.md]] (mention, line 14)
- [[files/engineering/reports/verification-2026-10-04.md.md|engineering/reports/verification-2026-10-04.md]] (mention, line 14)

## Packages imported

- [[packages/@payload-config|@payload-config]]
- [[packages/payload|payload]]
- [[packages/vitest|vitest]]

## Changes

- 2026-10-04 [[changes/2026-10|db2cdf8]] feat(m1): F-030 slice 2, the import carries the Yoast search descriptions and titles (D-090) (+49 -1)
- 2026-10-01 [[changes/2026-10|fd74262]] feat(m1): F-020 the media library, and the import's images (D-086; AC-024; F-032) (+127 -1)
- 2026-09-30 [[changes/2026-09|01dbd85]] fix(m1): F-032 plan finds a page by its own inventory row only (found on staging) (+10 -0)
- 2026-09-30 [[changes/2026-09|da92eb9]] fix(m1): F-032 import can adopt drafts written before fingerprints, on request (+23 -0)
- 2026-09-30 [[changes/2026-09|ac4590e]] fix(m1): F-032 review findings (never overwrite a person's edits; term failures, errors, every category) (+71 -5)
- 2026-09-30 [[changes/2026-09|d65e695]] feat(m1): F-032 slice B, the WordPress loader into draft pages and stories (R-092; D-050, D-070, D-073, D-085) (+289 -0)
