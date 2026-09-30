---
path: "src/modules/migration/wordpress/load-plan.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 7769
lines: 210
commits: 3
first_commit: 2026-09-30
last_commit: "2026-09-30 01dbd85"
---
# load-plan.ts

`src/modules/migration/wordpress/load-plan.ts` in **Application**. [Open the file](../../../../../../src/modules/migration/wordpress/load-plan.ts).

## Screens and workflows

Screens: [[screens/Migration import report (SCR-056)|Migration import report]]

## Links to

- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (mention, line 8)
- [[files/src/modules/cms/legacy-source.ts.md|src/modules/cms/legacy-source.ts]] (import, line 10)
- [[files/src/modules/cms/redirect-rules.ts.md|src/modules/cms/redirect-rules.ts]] (import, line 9)
- [[files/src/modules/migration/csv.ts.md|src/modules/migration/csv.ts]] (import, line 11)
- [[files/src/modules/migration/inventory.ts.md|src/modules/migration/inventory.ts]] (import, line 12)
- [[files/src/modules/migration/wordpress/package.ts.md|src/modules/migration/wordpress/package.ts]] (import, line 13)
- [[files/src/modules/migration/wordpress/read.ts.md|src/modules/migration/wordpress/read.ts]] (import, line 15)
- [[files/src/modules/migration/wordpress/to-payload.ts.md|src/modules/migration/wordpress/to-payload.ts]] (import, line 16)

## Linked from

- [[files/src/modules/migration/wordpress/load.ts.md|src/modules/migration/wordpress/load.ts]] (import, line 19)
- [[files/src/scripts/wp-import.ts.md|src/scripts/wp-import.ts]] (import, line 13)
- [[files/tests/int/wp-import.int.test.ts.md|tests/int/wp-import.int.test.ts]] (import, line 16)

## Changes

- 2026-09-30 [[changes/2026-09|01dbd85]] fix(m1): F-032 plan finds a page by its own inventory row only (found on staging) (+7 -1)
- 2026-09-30 [[changes/2026-09|ac4590e]] fix(m1): F-032 review findings (never overwrite a person's edits; term failures, errors, every category) (+10 -6)
- 2026-09-30 [[changes/2026-09|d65e695]] feat(m1): F-032 slice B, the WordPress loader into draft pages and stories (R-092; D-050, D-070, D-073, D-085) (+199 -0)
