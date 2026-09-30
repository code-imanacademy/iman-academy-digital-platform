---
path: "tests/int/wp-import.int.test.ts"
group: "Tests"
tags: [area/tests, ext/ts]
bytes: 14956
lines: 389
commits: 4
first_commit: 2026-09-30
last_commit: "2026-09-30 01dbd85"
---
# wp-import.int.test.ts

`tests/int/wp-import.int.test.ts` in **Tests**. [Open the file](../../../../tests/int/wp-import.int.test.ts).

## Screens and workflows

Screens: [[screens/Migration import report (SCR-056)|Migration import report]]

## Links to

- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (mention, line 182)
- [[files/src/modules/identity/migrate.ts.md|src/modules/identity/migrate.ts]] (import, line 25)
- [[files/src/modules/migration/csv.ts.md|src/modules/migration/csv.ts]] (import, line 15)
- [[files/src/modules/migration/wordpress/load-plan.ts.md|src/modules/migration/wordpress/load-plan.ts]] (import, line 16)
- [[files/src/modules/migration/wordpress/load.ts.md|src/modules/migration/wordpress/load.ts]] (import, line 17)
- [[files/src/modules/migration/wordpress/package.ts.md|src/modules/migration/wordpress/package.ts]] (import, line 18)
- [[files/src/modules/workflow/service.ts.md|src/modules/workflow/service.ts]] (import, line 19)
- [[files/src/payload-types.ts.md|src/payload-types.ts]] (import, line 14)

## Linked from

- none

## Packages imported

- [[packages/@payload-config|@payload-config]]
- [[packages/payload|payload]]
- [[packages/vitest|vitest]]

## Changes

- 2026-09-30 [[changes/2026-09|01dbd85]] fix(m1): F-032 plan finds a page by its own inventory row only (found on staging) (+10 -0)
- 2026-09-30 [[changes/2026-09|da92eb9]] fix(m1): F-032 import can adopt drafts written before fingerprints, on request (+23 -0)
- 2026-09-30 [[changes/2026-09|ac4590e]] fix(m1): F-032 review findings (never overwrite a person's edits; term failures, errors, every category) (+71 -5)
- 2026-09-30 [[changes/2026-09|d65e695]] feat(m1): F-032 slice B, the WordPress loader into draft pages and stories (R-092; D-050, D-070, D-073, D-085) (+289 -0)
