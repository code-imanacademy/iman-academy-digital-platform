---
screen: "SCR-055"
surface: "Staff CMS"
route: "/admin/collections/redirects"
milestone: "M1"
status: "proposed"
tags: [screen, surface/staff-cms, milestone/m1]
---
# Redirect manager

A screen of the [[surfaces/Staff CMS|Staff CMS]], route `/admin/collections/redirects`, M1, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: Content publisher, System administrator.

## Workflows through this screen

- [[workflows/Cutover with no lost address (J3)|J3 Cutover with no lost address]], step J3.3: The redirect map is loaded and tested on staging
- [[workflows/Cutover with no lost address (J3)|J3 Cutover with no lost address]], step J3.5: Post-cutover checks: old addresses redirect, nothing indexed returns 404

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-031.

- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (names this screen) (F-031)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (names this screen) (F-031)
- [[files/engineering/reports/verification-2026-09-30.md.md|engineering/reports/verification-2026-09-30.md]] (names this screen) (F-031)
- [[files/src/collections/Redirects.ts.md|src/collections/Redirects.ts]] (names this screen) (F-031)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-031)
- [[files/engineering/features.md.md|engineering/features.md]] (F-031)
- [[files/engineering/features/m1-site-and-content.md.md|engineering/features/m1-site-and-content.md]] (F-031)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-031)
- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (F-031)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (F-031)
- [[files/engineering/reports/verification-2026-09-28.md.md|engineering/reports/verification-2026-09-28.md]] (F-031)
- [[files/engineering/reports/verification-2026-10-01.md.md|engineering/reports/verification-2026-10-01.md]] (F-031)
- [[files/engineering/reports/verification-2026-10-14.md.md|engineering/reports/verification-2026-10-14.md]] (F-031)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-031)
- [[files/engineering/requirements/m0-m1.md.md|engineering/requirements/m0-m1.md]] (F-031)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-031)
- [[files/src/app/(frontend)/not-found.tsx.md|src/app/(frontend)/not-found.tsx]] (F-031)
- [[files/src/migrations/20260930_065303_redirects.ts.md|src/migrations/20260930_065303_redirects.ts]] (F-031)
- [[files/src/modules/cms/redirect-check.test.ts.md|src/modules/cms/redirect-check.test.ts]] (F-031)
- [[files/src/modules/cms/redirect-check.ts.md|src/modules/cms/redirect-check.ts]] (F-031)
- [[files/src/modules/cms/redirect-lookup.ts.md|src/modules/cms/redirect-lookup.ts]] (F-031)
- [[files/src/modules/cms/redirect-rules.test.ts.md|src/modules/cms/redirect-rules.test.ts]] (F-031)
- [[files/src/modules/cms/redirect-rules.ts.md|src/modules/cms/redirect-rules.ts]] (F-031)
- [[files/src/modules/cms/site-settings.ts.md|src/modules/cms/site-settings.ts]] (F-031)
- [[files/src/modules/config/keys.ts.md|src/modules/config/keys.ts]] (F-031)
- [[files/src/payload-types.ts.md|src/payload-types.ts]] (F-031)
- [[files/src/proxy.ts.md|src/proxy.ts]] (F-031)
- [[files/src/scripts/redirect-check.ts.md|src/scripts/redirect-check.ts]] (F-031)
- [[files/src/scripts/redirects-load.ts.md|src/scripts/redirects-load.ts]] (F-031)
- [[files/tests/int/redirects.int.test.ts.md|tests/int/redirects.int.test.ts]] (F-031)
