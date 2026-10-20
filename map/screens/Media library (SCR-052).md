---
screen: "SCR-052"
surface: "Staff CMS"
route: "/admin/collections/media"
milestone: "M1"
status: "proposed"
tags: [screen, surface/staff-cms, milestone/m1]
---
# Media library

A screen of the [[surfaces/Staff CMS|Staff CMS]], route `/admin/collections/media`, M1, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: Content contributor, Content publisher.

## Workflows through this screen

- [[workflows/Staff publish through the workflow (J2)|J2 Staff publish through the workflow]], step J2.2: Drafts content from blocks and media, then submits it for review
- [[workflows/Cutover with no lost address (J3)|J3 Cutover with no lost address]], step J3.2: Content is imported and counts are reconciled
- [[workflows/Student image consent is recorded and honoured (J-CONSENT)|J-CONSENT Student image consent is recorded and honoured]], step J-CONSENT.1: Staff upload an image of a student and record its consent state
- [[workflows/Student image consent is recorded and honoured (J-CONSENT)|J-CONSENT Student image consent is recorded and honoured]], step J-CONSENT.4: Content staff see the consent state on each image
- [[workflows/Student image consent is recorded and honoured (J-CONSENT)|J-CONSENT Student image consent is recorded and honoured]], step J-CONSENT.5: Consent is withdrawn and the image leaves the public site

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-020, F-016, F-006.

- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (names this screen) (F-020, F-016, F-006)
- [[files/src/collections/Media.ts.md|src/collections/Media.ts]] (names this screen) (F-020, F-006)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-020, F-016, F-006)
- [[files/engineering/features.md.md|engineering/features.md]] (F-020, F-016, F-006)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (F-020, F-016, F-006)
- [[files/engineering/features/m1-site-and-content.md.md|engineering/features/m1-site-and-content.md]] (F-020, F-016, F-006)
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]] (F-020, F-016, F-006)
- [[files/engineering/requirements/m0-m1.md.md|engineering/requirements/m0-m1.md]] (F-020, F-016, F-006)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-020, F-016, F-006)
- [[files/docker-compose.yml.md|docker-compose.yml]] (F-020, F-006)
- [[files/engineering/architecture.md.md|engineering/architecture.md]] (F-016, F-006)
- [[files/engineering/features/m0-foundations.md.md|engineering/features/m0-foundations.md]] (F-020, F-006)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-020, F-006)
- [[files/engineering/reports/media-cdn-options-2026-10-01.md.md|engineering/reports/media-cdn-options-2026-10-01.md]] (F-020, F-006)
- [[files/engineering/reports/verification-2026-09-26.md.md|engineering/reports/verification-2026-09-26.md]] (F-020, F-016)
- [[files/engineering/reports/verification-2026-10-01.md.md|engineering/reports/verification-2026-10-01.md]] (F-020, F-006)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-020, F-016)
- [[files/src/modules/cms/blocks.ts.md|src/modules/cms/blocks.ts]] (F-020, F-016)
- [[files/.gitignore.md|.gitignore]] (F-020)
- [[files/engineering/dependencies.md.md|engineering/dependencies.md]] (F-006)
- [[files/engineering/environments.md.md|engineering/environments.md]] (F-006)
- [[files/engineering/infrastructure.md.md|engineering/infrastructure.md]] (F-006)
- [[files/engineering/open-questions/m0-m1.md.md|engineering/open-questions/m0-m1.md]] (F-020)
- [[files/engineering/open-questions/m3.md.md|engineering/open-questions/m3.md]] (F-016)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (F-020)
- [[files/engineering/reports/m1-exit-check-2026-10-20.md.md|engineering/reports/m1-exit-check-2026-10-20.md]] (F-006)
- [[files/engineering/reports/review-2026-09-23-2.md.md|engineering/reports/review-2026-09-23-2.md]] (F-016)
- [[files/engineering/reports/verification-2026-09-28.md.md|engineering/reports/verification-2026-09-28.md]] (F-020)
- [[files/engineering/requirements/m3-acceptance.md.md|engineering/requirements/m3-acceptance.md]] (F-016)
- [[files/engineering/requirements/m3-requirements.md.md|engineering/requirements/m3-requirements.md]] (F-016)
- [[files/src/collections/Stories.ts.md|src/collections/Stories.ts]] (F-020)
- [[files/src/components/site/media.test.tsx.md|src/components/site/media.test.tsx]] (F-020)
- [[files/src/components/site/media.tsx.md|src/components/site/media.tsx]] (F-020)
- [[files/src/components/site/site.test.tsx.md|src/components/site/site.test.tsx]] (F-020)
- [[files/src/components/site/stories.tsx.md|src/components/site/stories.tsx]] (F-020)
- [[files/src/migrations/20261001_052734_media_library.ts.md|src/migrations/20261001_052734_media_library.ts]] (F-020)
- [[files/src/migrations/20261001_061312_media_sizes.ts.md|src/migrations/20261001_061312_media_sizes.ts]] (F-020)
- [[files/src/modules/cms/admin/MediaWorklist.tsx.md|src/modules/cms/admin/MediaWorklist.tsx]] (F-020)
- [[files/src/modules/cms/admin/MediaWorklistLink.tsx.md|src/modules/cms/admin/MediaWorklistLink.tsx]] (F-020)
- [[files/src/modules/cms/admin/MediaWorklistView.tsx.md|src/modules/cms/admin/MediaWorklistView.tsx]] (F-020)
- [[files/src/modules/cms/image-sizes.ts.md|src/modules/cms/image-sizes.ts]] (F-020)
- [[files/src/modules/cms/media-worklist-load.ts.md|src/modules/cms/media-worklist-load.ts]] (F-020)
- [[files/src/modules/cms/media-worklist-staff.ts.md|src/modules/cms/media-worklist-staff.ts]] (F-020)
- [[files/src/modules/cms/media-worklist.test.ts.md|src/modules/cms/media-worklist.test.ts]] (F-020)
- [[files/src/modules/cms/media-worklist.ts.md|src/modules/cms/media-worklist.ts]] (F-020)
- [[files/src/modules/cms/media.ts.md|src/modules/cms/media.ts]] (F-020)
- [[files/src/modules/cms/stories.ts.md|src/modules/cms/stories.ts]] (F-020)
- [[files/src/modules/migration/wordpress/load.ts.md|src/modules/migration/wordpress/load.ts]] (F-020)
- [[files/src/modules/migration/wordpress/to-payload.test.ts.md|src/modules/migration/wordpress/to-payload.test.ts]] (F-020)
- [[files/src/modules/migration/wordpress/to-payload.ts.md|src/modules/migration/wordpress/to-payload.ts]] (F-020)
- [[files/src/modules/system/env.ts.md|src/modules/system/env.ts]] (F-006)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (F-020)
- [[files/src/scripts/wp-import.ts.md|src/scripts/wp-import.ts]] (F-020)
- [[files/tests/int/media-worklist.int.test.ts.md|tests/int/media-worklist.int.test.ts]] (F-020)
- [[files/tests/int/media.int.test.ts.md|tests/int/media.int.test.ts]] (F-020)
- [[files/tests/int/test-env.ts.md|tests/int/test-env.ts]] (F-020)
- [[files/tests/int/wp-import.int.test.ts.md|tests/int/wp-import.int.test.ts]] (F-020)
