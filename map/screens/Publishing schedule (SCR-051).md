---
screen: "SCR-051"
surface: "Staff CMS"
route: "/admin/schedule"
milestone: "M1"
status: "proposed"
tags: [screen, surface/staff-cms, milestone/m1]
---
# Publishing schedule

A screen of the [[surfaces/Staff CMS|Staff CMS]], route `/admin/schedule`, M1, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: Content publisher.

## Workflows through this screen

- [[workflows/Staff publish through the workflow (J2)|J2 Staff publish through the workflow]], step J2.4: Publisher publishes now or on a schedule, and the page appears on the site
- [[workflows/Fundraising staff publish a fund or campaign (J-CAMPAIGN)|J-CAMPAIGN Fundraising staff publish a fund or campaign]], step J-CAMPAIGN.4: Published now or on a schedule, with progress shown or hidden

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-025.

- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (names this screen) (F-025)
- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (F-025)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-025)
- [[files/engineering/features.md.md|engineering/features.md]] (F-025)
- [[files/engineering/features/m1-site-and-content.md.md|engineering/features/m1-site-and-content.md]] (F-025)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-025)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (F-025)
- [[files/engineering/reports/verification-2026-09-27.md.md|engineering/reports/verification-2026-09-27.md]] (F-025)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-025)
- [[files/engineering/requirements/m0-m1.md.md|engineering/requirements/m0-m1.md]] (F-025)
- [[files/engineering/requirements/m2-acceptance.md.md|engineering/requirements/m2-acceptance.md]] (F-025)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-025)
- [[files/src/collections/Events.ts.md|src/collections/Events.ts]] (F-025)
- [[files/src/collections/Pages.ts.md|src/collections/Pages.ts]] (F-025)
- [[files/src/collections/PublishSchedules.ts.md|src/collections/PublishSchedules.ts]] (F-025)
- [[files/src/collections/Stories.ts.md|src/collections/Stories.ts]] (F-025)
- [[files/src/migrations/20260927_033247_publish_schedules.ts.md|src/migrations/20260927_033247_publish_schedules.ts]] (F-025)
- [[files/src/modules/workflow/admin/WorkflowPanel.tsx.md|src/modules/workflow/admin/WorkflowPanel.tsx]] (F-025)
- [[files/src/modules/workflow/admin/WorkQueue.tsx.md|src/modules/workflow/admin/WorkQueue.tsx]] (F-025)
- [[files/src/modules/workflow/collection.ts.md|src/modules/workflow/collection.ts]] (F-025)
- [[files/src/modules/workflow/schedule.test.ts.md|src/modules/workflow/schedule.test.ts]] (F-025)
- [[files/src/modules/workflow/schedule.ts.md|src/modules/workflow/schedule.ts]] (F-025)
- [[files/src/modules/workflow/service.ts.md|src/modules/workflow/service.ts]] (F-025)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (F-025)
- [[files/src/scripts/worker.ts.md|src/scripts/worker.ts]] (F-025)
- [[files/tests/int/schedule.int.test.ts.md|tests/int/schedule.int.test.ts]] (F-025)
- [[files/tests/int/stories.int.test.ts.md|tests/int/stories.int.test.ts]] (F-025)
