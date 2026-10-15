---
screen: "SCR-047"
surface: "Staff CMS"
route: "/admin"
milestone: "M1"
status: "proposed"
tags: [screen, surface/staff-cms, milestone/m1]
---
# Staff dashboard and work queue

A screen of the [[surfaces/Staff CMS|Staff CMS]], route `/admin`, M1, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: Content contributor, Content reviewer, Content publisher, Fundraising staff, Shop manager.

## Workflows through this screen

- [[workflows/Prospective parent discovers and enquires (J1)|J1 Prospective parent discovers and enquires]], step J1.4: Submits the enquiry and gets a confirmation, and staff receive it
- [[workflows/Staff publish through the workflow (J2)|J2 Staff publish through the workflow]], step J2.2: Drafts content from blocks and media, then submits it for review
- [[workflows/Staff publish through the workflow (J2)|J2 Staff publish through the workflow]], step J2.3: Reviewer compares versions, then returns with comments or approves
- [[workflows/Trust staff publish Trust content and campaigns (J-TRUST)|J-TRUST Trust staff publish Trust content and campaigns]], step J-TRUST.1: Trust editor signs in and works only in the Trust site
- [[workflows/Fundraising staff publish a fund or campaign (J-CAMPAIGN)|J-CAMPAIGN Fundraising staff publish a fund or campaign]], step J-CAMPAIGN.3: The money-content approval runs
- [[workflows/Shop manager fulfils an order (J-FULFIL)|J-FULFIL Shop manager fulfils an order]], step J-FULFIL.1: A paid order appears in the orders list and the work queue

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-026, F-024, F-033.

- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (names this screen) (F-026, F-024)
- [[files/src/modules/cms/enquiries.ts.md|src/modules/cms/enquiries.ts]] (names this screen)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-026, F-024, F-033)
- [[files/engineering/features.md.md|engineering/features.md]] (F-026, F-024, F-033)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (F-026, F-024, F-033)
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]] (F-026, F-024, F-033)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-026, F-024, F-033)
- [[files/engineering/requirements/m0-m1.md.md|engineering/requirements/m0-m1.md]] (F-026, F-024, F-033)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-026, F-024, F-033)
- [[files/engineering/features/m1-site-and-content.md.md|engineering/features/m1-site-and-content.md]] (F-024, F-033)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-026, F-024)
- [[files/engineering/features/m4-later.md.md|engineering/features/m4-later.md]] (F-026, F-033)
- [[files/engineering/open-questions/m0-m1.md.md|engineering/open-questions/m0-m1.md]] (F-026, F-033)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (F-026, F-033)
- [[files/engineering/reports/verification-2026-09-26.md.md|engineering/reports/verification-2026-09-26.md]] (F-026, F-024)
- [[files/engineering/requirements/m3-requirements.md.md|engineering/requirements/m3-requirements.md]] (F-026, F-024)
- [[files/src/modules/workflow/service.ts.md|src/modules/workflow/service.ts]] (F-026, F-024)
- [[files/tests/int/notifications.int.test.ts.md|tests/int/notifications.int.test.ts]] (F-026, F-024)
- [[files/docker-compose.yml.md|docker-compose.yml]] (F-026)
- [[files/engineering/analytics.md.md|engineering/analytics.md]] (F-033)
- [[files/engineering/architecture.md.md|engineering/architecture.md]] (F-026)
- [[files/engineering/dependencies.md.md|engineering/dependencies.md]] (F-026)
- [[files/engineering/open-questions/m3.md.md|engineering/open-questions/m3.md]] (F-026)
- [[files/engineering/reports/verification-2026-09-27.md.md|engineering/reports/verification-2026-09-27.md]] (F-026)
- [[files/engineering/reports/verification-2026-09-28.md.md|engineering/reports/verification-2026-09-28.md]] (F-026)
- [[files/engineering/reports/verification-2026-10-05.md.md|engineering/reports/verification-2026-10-05.md]] (F-026)
- [[files/engineering/reports/verification-2026-10-06.md.md|engineering/reports/verification-2026-10-06.md]] (F-033)
- [[files/engineering/requirements/m2-requirements.md.md|engineering/requirements/m2-requirements.md]] (F-024)
- [[files/src/collections/Documents.ts.md|src/collections/Documents.ts]] (F-024)
- [[files/src/collections/Events.ts.md|src/collections/Events.ts]] (F-024)
- [[files/src/collections/OutboxAttempts.ts.md|src/collections/OutboxAttempts.ts]] (F-026)
- [[files/src/collections/OutboxMessages.ts.md|src/collections/OutboxMessages.ts]] (F-026)
- [[files/src/collections/Pages.ts.md|src/collections/Pages.ts]] (F-024)
- [[files/src/collections/People.ts.md|src/collections/People.ts]] (F-024)
- [[files/src/collections/Publications.ts.md|src/collections/Publications.ts]] (F-024)
- [[files/src/collections/Stories.ts.md|src/collections/Stories.ts]] (F-024)
- [[files/src/collections/Testimonials.ts.md|src/collections/Testimonials.ts]] (F-024)
- [[files/src/collections/WorkflowEvents.ts.md|src/collections/WorkflowEvents.ts]] (F-024)
- [[files/src/collections/Workflows.ts.md|src/collections/Workflows.ts]] (F-024)
- [[files/src/components/site/SiteChrome.tsx.md|src/components/site/SiteChrome.tsx]] (F-033)
- [[files/src/migrations/20260926_174752_outbox.ts.md|src/migrations/20260926_174752_outbox.ts]] (F-026)
- [[files/src/modules/cms/operations-link.test.tsx.md|src/modules/cms/operations-link.test.tsx]] (F-033)
- [[files/src/modules/cms/operations-link.ts.md|src/modules/cms/operations-link.ts]] (F-033)
- [[files/src/modules/cms/preview.ts.md|src/modules/cms/preview.ts]] (F-024)
- [[files/src/modules/cms/public-context.ts.md|src/modules/cms/public-context.ts]] (F-033)
- [[files/src/modules/config/keys.ts.md|src/modules/config/keys.ts]] (F-026)
- [[files/src/modules/identity/accounts.ts.md|src/modules/identity/accounts.ts]] (F-026)
- [[files/src/modules/identity/local-mailbox.ts.md|src/modules/identity/local-mailbox.ts]] (F-026)
- [[files/src/modules/notify/mailer.ts.md|src/modules/notify/mailer.ts]] (F-026)
- [[files/src/modules/notify/notify.test.ts.md|src/modules/notify/notify.test.ts]] (F-026)
- [[files/src/modules/notify/outbox.ts.md|src/modules/notify/outbox.ts]] (F-026)
- [[files/src/modules/notify/templates.ts.md|src/modules/notify/templates.ts]] (F-026)
- [[files/src/modules/system/env.ts.md|src/modules/system/env.ts]] (F-026)
- [[files/src/modules/workflow/admin/WorkflowPanel.tsx.md|src/modules/workflow/admin/WorkflowPanel.tsx]] (F-024)
- [[files/src/modules/workflow/admin/WorkQueue.tsx.md|src/modules/workflow/admin/WorkQueue.tsx]] (F-026)
- [[files/src/modules/workflow/collection.ts.md|src/modules/workflow/collection.ts]] (F-024)
- [[files/src/modules/workflow/engine.test.ts.md|src/modules/workflow/engine.test.ts]] (F-024)
- [[files/src/modules/workflow/engine.ts.md|src/modules/workflow/engine.ts]] (F-024)
- [[files/src/modules/workflow/notifications.ts.md|src/modules/workflow/notifications.ts]] (F-026)
- [[files/src/payload-types.ts.md|src/payload-types.ts]] (F-026)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (F-026)
- [[files/src/scripts/worker.ts.md|src/scripts/worker.ts]] (F-026)
- [[files/tests/int/config.int.test.ts.md|tests/int/config.int.test.ts]] (F-033)
- [[files/tests/int/outbox.int.test.ts.md|tests/int/outbox.int.test.ts]] (F-026)
- [[files/tests/int/preview.int.test.ts.md|tests/int/preview.int.test.ts]] (F-024)
- [[files/tests/int/schedule.int.test.ts.md|tests/int/schedule.int.test.ts]] (F-024)
- [[files/tests/int/workflow.int.test.ts.md|tests/int/workflow.int.test.ts]] (F-024)
