---
screen: "SCR-096"
surface: "Administration"
route: "/admin/configuration"
milestone: "M1"
status: "DECIDED"
tags: [screen, surface/administration, milestone/m1]
---
# Configuration

A screen of the [[surfaces/Administration|Administration]], route `/admin/configuration`, M1, DECIDED. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: System administrator.

## Workflows through this screen

- [[workflows/Admissions staff review, assess and decide (J-ADMSTAFF)|J-ADMSTAFF Admissions staff review, assess and decide]], step J-ADMSTAFF.7: Authorised administrators change form, checklist, workflow and policy configuration
- [[workflows/Administrator changes a configuration value (J-CONFIG)|J-CONFIG Administrator changes a configuration value]], step J-CONFIG.2: Opens the value and reads its effect and current effective value
- [[workflows/Administrator changes a configuration value (J-CONFIG)|J-CONFIG Administrator changes a configuration value]], step J-CONFIG.3: Edits the value, a workflow definition, a site setting or a template, with an effective date and scope
- [[workflows/Records reach the end of their retention period (J-RETAIN)|J-RETAIN Records reach the end of their retention period]], step J-RETAIN.1: Retention periods are set per category after legal review

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-023, F-033.

- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-023, F-033)
- [[files/engineering/features.md.md|engineering/features.md]] (F-023, F-033)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (F-023, F-033)
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]] (F-023, F-033)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (F-023, F-033)
- [[files/engineering/reports/verification-2026-10-06.md.md|engineering/reports/verification-2026-10-06.md]] (F-023, F-033)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-023, F-033)
- [[files/engineering/requirements/m0-m1.md.md|engineering/requirements/m0-m1.md]] (F-023, F-033)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-023, F-033)
- [[files/tests/int/config.int.test.ts.md|tests/int/config.int.test.ts]] (F-023, F-033)
- [[files/engineering/analytics.md.md|engineering/analytics.md]] (F-033)
- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (F-023)
- [[files/engineering/features/m1-site-and-content.md.md|engineering/features/m1-site-and-content.md]] (F-033)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-023)
- [[files/engineering/features/m4-later.md.md|engineering/features/m4-later.md]] (F-033)
- [[files/engineering/open-questions/m0-m1.md.md|engineering/open-questions/m0-m1.md]] (F-033)
- [[files/engineering/reports/verification-2026-09-26.md.md|engineering/reports/verification-2026-09-26.md]] (F-023)
- [[files/engineering/reports/verification-2026-09-27.md.md|engineering/reports/verification-2026-09-27.md]] (F-023)
- [[files/engineering/requirements/m2-acceptance.md.md|engineering/requirements/m2-acceptance.md]] (F-023)
- [[files/engineering/requirements/m2-requirements.md.md|engineering/requirements/m2-requirements.md]] (F-023)
- [[files/engineering/requirements/m3-requirements.md.md|engineering/requirements/m3-requirements.md]] (F-023)
- [[files/src/app/(frontend)/[[...slug]]/page.tsx.md|src/app/(frontend)/[[...slug]]/page.tsx]] (F-033)
- [[files/src/collections/ConfigChanges.ts.md|src/collections/ConfigChanges.ts]] (F-023)
- [[files/src/collections/ConfigValues.ts.md|src/collections/ConfigValues.ts]] (F-023)
- [[files/src/components/site/SiteChrome.tsx.md|src/components/site/SiteChrome.tsx]] (F-033)
- [[files/src/migrations/20260926_171434_config_service.ts.md|src/migrations/20260926_171434_config_service.ts]] (F-023)
- [[files/src/modules/cms/operations-link.test.tsx.md|src/modules/cms/operations-link.test.tsx]] (F-033)
- [[files/src/modules/cms/operations-link.ts.md|src/modules/cms/operations-link.ts]] (F-033)
- [[files/src/modules/cms/public-context.ts.md|src/modules/cms/public-context.ts]] (F-033)
- [[files/src/modules/config/access.ts.md|src/modules/config/access.ts]] (F-023)
- [[files/src/modules/config/config.test.ts.md|src/modules/config/config.test.ts]] (F-023)
- [[files/src/modules/config/keys.ts.md|src/modules/config/keys.ts]] (F-023)
- [[files/src/modules/config/resolve.ts.md|src/modules/config/resolve.ts]] (F-023)
- [[files/src/modules/config/service.ts.md|src/modules/config/service.ts]] (F-023)
- [[files/src/modules/identity/policy.ts.md|src/modules/identity/policy.ts]] (F-023)
- [[files/src/modules/workflow/notifications.ts.md|src/modules/workflow/notifications.ts]] (F-023)
- [[files/tests/int/notifications.int.test.ts.md|tests/int/notifications.int.test.ts]] (F-023)
