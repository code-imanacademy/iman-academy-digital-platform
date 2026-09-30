---
path: "src/modules/migration/wordpress/load.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 8716
lines: 256
commits: 3
first_commit: 2026-09-30
last_commit: "2026-09-30 da92eb9"
---
# load.ts

`src/modules/migration/wordpress/load.ts` in **Application**. [Open the file](../../../../../../src/modules/migration/wordpress/load.ts).

## Screens and workflows

Screens: [[screens/Migration import report (SCR-056)|Migration import report]]

## Links to

- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (mention, line 14)
- [[files/src/modules/migration/wordpress/load-plan.ts.md|src/modules/migration/wordpress/load-plan.ts]] (import, line 19)

## Linked from

- [[files/src/modules/cms/legacy-source.ts.md|src/modules/cms/legacy-source.ts]] (mention, line 26)
- [[files/src/scripts/wp-import.ts.md|src/scripts/wp-import.ts]] (import, line 14)
- [[files/tests/int/wp-import.int.test.ts.md|tests/int/wp-import.int.test.ts]] (import, line 17)

## Packages imported

- [[packages/payload|payload]]

## Changes

- 2026-09-30 [[changes/2026-09|da92eb9]] fix(m1): F-032 import can adopt drafts written before fingerprints, on request (+26 -7)
- 2026-09-30 [[changes/2026-09|ac4590e]] fix(m1): F-032 review findings (never overwrite a person's edits; term failures, errors, every category) (+119 -25)
- 2026-09-30 [[changes/2026-09|d65e695]] feat(m1): F-032 slice B, the WordPress loader into draft pages and stories (R-092; D-050, D-070, D-073, D-085) (+142 -0)
