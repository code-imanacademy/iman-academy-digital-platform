---
path: "src/scripts/wp-import.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 3307
lines: 74
commits: 3
first_commit: 2026-09-30
last_commit: "2026-09-30 da92eb9"
---
# wp-import.ts

`src/scripts/wp-import.ts` in **Application**. [Open the file](../../../../src/scripts/wp-import.ts).

## Screens and workflows

Screens: [[screens/Migration import report (SCR-056)|Migration import report]]

## Links to

- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (mention, line 8)
- [[files/engineering/migration/url-inventory.csv.md|engineering/migration/url-inventory.csv]] (mention, line 6)
- [[files/src/modules/migration/wordpress/load-plan.ts.md|src/modules/migration/wordpress/load-plan.ts]] (import, line 13)
- [[files/src/modules/migration/wordpress/load.ts.md|src/modules/migration/wordpress/load.ts]] (import, line 14)
- [[files/src/modules/migration/wordpress/package.ts.md|src/modules/migration/wordpress/package.ts]] (import, line 15)

## Linked from

- [[files/package.json.md|package.json]] (mention, line 36)

## Packages imported

- [[packages/@payload-config|@payload-config]]
- [[packages/payload|payload]]

## Changes

- 2026-09-30 [[changes/2026-09|da92eb9]] fix(m1): F-032 import can adopt drafts written before fingerprints, on request (+4 -1)
- 2026-09-30 [[changes/2026-09|ac4590e]] fix(m1): F-032 review findings (never overwrite a person's edits; term failures, errors, every category) (+3 -3)
- 2026-09-30 [[changes/2026-09|d65e695]] feat(m1): F-032 slice B, the WordPress loader into draft pages and stories (R-092; D-050, D-070, D-073, D-085) (+70 -0)
