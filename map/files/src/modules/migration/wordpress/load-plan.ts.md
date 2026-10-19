---
path: "src/modules/migration/wordpress/load-plan.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 12703
lines: 328
commits: 6
first_commit: 2026-09-30
last_commit: "2026-10-06 4aea09e"
---
# load-plan.ts

`src/modules/migration/wordpress/load-plan.ts` in **Application**. [Open the file](../../../../../../src/modules/migration/wordpress/load-plan.ts).

## Screens and workflows

Screens: [[screens/Home (SCR-001)|Home]], [[screens/Programme page (SCR-004)|Programme page]], [[screens/Section landing page (SCR-006)|Section landing page]], [[screens/Content list (SCR-048)|Content list]], [[screens/Migration import report (SCR-056)|Migration import report]], [[screens/Image checks (SCR-108)|Image checks]]

## Links to

- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (mention, line 14)
- [[files/src/modules/cms/legacy-source.ts.md|src/modules/cms/legacy-source.ts]] (import, line 16)
- [[files/src/modules/cms/media.ts.md|src/modules/cms/media.ts]] (import, line 25)
- [[files/src/modules/cms/redirect-rules.ts.md|src/modules/cms/redirect-rules.ts]] (import, line 15)
- [[files/src/modules/migration/csv.ts.md|src/modules/migration/csv.ts]] (import, line 17)
- [[files/src/modules/migration/inventory.ts.md|src/modules/migration/inventory.ts]] (import, line 18)
- [[files/src/modules/migration/wordpress/load.ts.md|src/modules/migration/wordpress/load.ts]] (mention, line 316)
- [[files/src/modules/migration/wordpress/package.ts.md|src/modules/migration/wordpress/package.ts]] (import, line 19)
- [[files/src/modules/migration/wordpress/read.ts.md|src/modules/migration/wordpress/read.ts]] (import, line 21)
- [[files/src/modules/migration/wordpress/to-payload.ts.md|src/modules/migration/wordpress/to-payload.ts]] (import, line 22)
- [[files/src/modules/migration/wordpress/types.ts.md|src/modules/migration/wordpress/types.ts]] (import, line 23)
- [[files/src/modules/migration/wordpress/yoast.ts.md|src/modules/migration/wordpress/yoast.ts]] (import, line 24)

## Linked from

- [[files/src/modules/migration/wordpress/load.ts.md|src/modules/migration/wordpress/load.ts]] (import, line 23)
- [[files/src/modules/migration/wordpress/to-payload.ts.md|src/modules/migration/wordpress/to-payload.ts]] (mention, line 32)
- [[files/src/scripts/wp-import.ts.md|src/scripts/wp-import.ts]] (import, line 15)
- [[files/tests/int/programmes.int.test.ts.md|tests/int/programmes.int.test.ts]] (import, line 14)
- [[files/tests/int/wp-import.int.test.ts.md|tests/int/wp-import.int.test.ts]] (import, line 19)

## Changes

- 2026-10-06 [[changes/2026-10|4aea09e]] feat(m1): F-011 programmes and F-014 people profiles (A-052, A-053; AC-015, AC-018) (+13 -3)
- 2026-10-04 [[changes/2026-10|db2cdf8]] feat(m1): F-030 slice 2, the import carries the Yoast search descriptions and titles (D-090) (+18 -7)
- 2026-10-01 [[changes/2026-10|fd74262]] feat(m1): F-020 the media library, and the import's images (D-086; AC-024; F-032) (+105 -8)
- 2026-09-30 [[changes/2026-09|01dbd85]] fix(m1): F-032 plan finds a page by its own inventory row only (found on staging) (+7 -1)
- 2026-09-30 [[changes/2026-09|ac4590e]] fix(m1): F-032 review findings (never overwrite a person's edits; term failures, errors, every category) (+10 -6)
- 2026-09-30 [[changes/2026-09|d65e695]] feat(m1): F-032 slice B, the WordPress loader into draft pages and stories (R-092; D-050, D-070, D-073, D-085) (+199 -0)
