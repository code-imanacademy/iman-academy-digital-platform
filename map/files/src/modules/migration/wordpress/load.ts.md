---
path: "src/modules/migration/wordpress/load.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 12260
lines: 344
commits: 6
first_commit: 2026-09-30
last_commit: "2026-10-06 4aea09e"
---
# load.ts

`src/modules/migration/wordpress/load.ts` in **Application**. [Open the file](../../../../../../src/modules/migration/wordpress/load.ts).

## Screens and workflows

Screens: [[screens/Home (SCR-001)|Home]], [[screens/Programme page (SCR-004)|Programme page]], [[screens/Section landing page (SCR-006)|Section landing page]], [[screens/Gallery album (SCR-018)|Gallery album]], [[screens/Content list (SCR-048)|Content list]], [[screens/Media library (SCR-052)|Media library]], [[screens/Migration import report (SCR-056)|Migration import report]], [[screens/Image checks (SCR-108)|Image checks]]

## Links to

- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (mention, line 16)
- [[files/src/modules/cms/media.ts.md|src/modules/cms/media.ts]] (import, line 22)
- [[files/src/modules/migration/wordpress/load-plan.ts.md|src/modules/migration/wordpress/load-plan.ts]] (import, line 23)

## Linked from

- [[files/engineering/reports/verification-2026-10-04.md.md|engineering/reports/verification-2026-10-04.md]] (mention, line 14)
- [[files/src/modules/cms/legacy-source.ts.md|src/modules/cms/legacy-source.ts]] (mention, line 26)
- [[files/src/modules/migration/wordpress/load-plan.ts.md|src/modules/migration/wordpress/load-plan.ts]] (mention, line 316)
- [[files/src/scripts/wp-import.ts.md|src/scripts/wp-import.ts]] (import, line 16)
- [[files/tests/int/programmes.int.test.ts.md|tests/int/programmes.int.test.ts]] (import, line 15)
- [[files/tests/int/wp-import.int.test.ts.md|tests/int/wp-import.int.test.ts]] (import, line 20)

## Packages imported

- [[packages/payload|payload]]

## Changes

- 2026-10-06 [[changes/2026-10|4aea09e]] feat(m1): F-011 programmes and F-014 people profiles (A-052, A-053; AC-015, AC-018) (+6 -1)
- 2026-10-04 [[changes/2026-10|db2cdf8]] feat(m1): F-030 slice 2, the import carries the Yoast search descriptions and titles (D-090) (+6 -1)
- 2026-10-01 [[changes/2026-10|fd74262]] feat(m1): F-020 the media library, and the import's images (D-086; AC-024; F-032) (+83 -5)
- 2026-09-30 [[changes/2026-09|da92eb9]] fix(m1): F-032 import can adopt drafts written before fingerprints, on request (+26 -7)
- 2026-09-30 [[changes/2026-09|ac4590e]] fix(m1): F-032 review findings (never overwrite a person's edits; term failures, errors, every category) (+119 -25)
- 2026-09-30 [[changes/2026-09|d65e695]] feat(m1): F-032 slice B, the WordPress loader into draft pages and stories (R-092; D-050, D-070, D-073, D-085) (+142 -0)
