---
screen: "SCR-101"
surface: "Administration"
route: "/admin/notifications"
milestone: "M1"
status: "proposed"
tags: [screen, surface/administration, milestone/m1]
---
# Notification templates and outbox

A screen of the [[surfaces/Administration|Administration]], route `/admin/notifications`, M1, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: System administrator.

## Workflows through this screen

- [[workflows/Administrator changes a configuration value (J-CONFIG)|J-CONFIG Administrator changes a configuration value]], step J-CONFIG.3: Edits the value, a workflow definition, a site setting or a template, with an effective date and scope
- [[workflows/Person asks to see, correct, export or delete their data (J-DATAREQ)|J-DATAREQ Person asks to see, correct, export or delete their data]], step J-DATAREQ.5: The person receives the response

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-026, F-055.

- [[files/engineering/architecture.md.md|engineering/architecture.md]] (F-026, F-055)
- [[files/engineering/features.md.md|engineering/features.md]] (F-026, F-055)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-026, F-055)
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]] (F-026, F-055)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-026, F-055)
- [[files/src/modules/notify/templates.ts.md|src/modules/notify/templates.ts]] (F-026, F-055)
- [[files/docker-compose.yml.md|docker-compose.yml]] (F-026)
- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (F-026)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-026)
- [[files/engineering/dependencies.md.md|engineering/dependencies.md]] (F-026)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (F-026)
- [[files/engineering/features/m4-later.md.md|engineering/features/m4-later.md]] (F-026)
- [[files/engineering/open-questions/m0-m1.md.md|engineering/open-questions/m0-m1.md]] (F-026)
- [[files/engineering/open-questions/m2.md.md|engineering/open-questions/m2.md]] (F-055)
- [[files/engineering/open-questions/m3.md.md|engineering/open-questions/m3.md]] (F-026)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (F-026)
- [[files/engineering/reports/drafting-findings-2026-09-23.md.md|engineering/reports/drafting-findings-2026-09-23.md]] (F-055)
- [[files/engineering/reports/verification-2026-09-26.md.md|engineering/reports/verification-2026-09-26.md]] (F-026)
- [[files/engineering/reports/verification-2026-09-27.md.md|engineering/reports/verification-2026-09-27.md]] (F-026)
- [[files/engineering/reports/verification-2026-09-28.md.md|engineering/reports/verification-2026-09-28.md]] (F-026)
- [[files/engineering/reports/verification-2026-10-05.md.md|engineering/reports/verification-2026-10-05.md]] (F-026)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-026)
- [[files/engineering/requirements/m0-m1.md.md|engineering/requirements/m0-m1.md]] (F-026)
- [[files/engineering/requirements/m2-acceptance.md.md|engineering/requirements/m2-acceptance.md]] (F-055)
- [[files/engineering/requirements/m2-requirements.md.md|engineering/requirements/m2-requirements.md]] (F-055)
- [[files/engineering/requirements/m3-requirements.md.md|engineering/requirements/m3-requirements.md]] (F-026)
- [[files/src/collections/OutboxAttempts.ts.md|src/collections/OutboxAttempts.ts]] (F-026)
- [[files/src/collections/OutboxMessages.ts.md|src/collections/OutboxMessages.ts]] (F-026)
- [[files/src/migrations/20260926_174752_outbox.ts.md|src/migrations/20260926_174752_outbox.ts]] (F-026)
- [[files/src/modules/commerce/orders.ts.md|src/modules/commerce/orders.ts]] (F-055)
- [[files/src/modules/config/keys.ts.md|src/modules/config/keys.ts]] (F-026)
- [[files/src/modules/identity/accounts.ts.md|src/modules/identity/accounts.ts]] (F-026)
- [[files/src/modules/identity/local-mailbox.ts.md|src/modules/identity/local-mailbox.ts]] (F-026)
- [[files/src/modules/notify/mailer.ts.md|src/modules/notify/mailer.ts]] (F-026)
- [[files/src/modules/notify/notify.test.ts.md|src/modules/notify/notify.test.ts]] (F-026)
- [[files/src/modules/notify/outbox.ts.md|src/modules/notify/outbox.ts]] (F-026)
- [[files/src/modules/system/env.ts.md|src/modules/system/env.ts]] (F-026)
- [[files/src/modules/workflow/admin/WorkQueue.tsx.md|src/modules/workflow/admin/WorkQueue.tsx]] (F-026)
- [[files/src/modules/workflow/notifications.ts.md|src/modules/workflow/notifications.ts]] (F-026)
- [[files/src/modules/workflow/service.ts.md|src/modules/workflow/service.ts]] (F-026)
- [[files/src/payload-types.ts.md|src/payload-types.ts]] (F-026)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (F-026)
- [[files/src/scripts/worker.ts.md|src/scripts/worker.ts]] (F-026)
- [[files/tests/int/notifications.int.test.ts.md|tests/int/notifications.int.test.ts]] (F-026)
- [[files/tests/int/outbox.int.test.ts.md|tests/int/outbox.int.test.ts]] (F-026)
