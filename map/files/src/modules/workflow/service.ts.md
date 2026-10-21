---
path: "src/modules/workflow/service.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 13055
lines: 389
commits: 12
first_commit: 2026-09-24
last_commit: "2026-10-21 3a56260"
---
# service.ts

`src/modules/workflow/service.ts` in **Application**. [Open the file](../../../../../src/modules/workflow/service.ts).

## Screens and workflows

Screens: [[screens/Testimonials (SCR-014)|Testimonials]], [[screens/Contact and enquiry (SCR-022)|Contact and enquiry]], [[screens/Staff dashboard and work queue (SCR-047)|Staff dashboard and work queue]], [[screens/Content list (SCR-048)|Content list]], [[screens/Content editor (SCR-049)|Content editor]], [[screens/Version compare and review (SCR-050)|Version compare and review]], [[screens/Publishing schedule (SCR-051)|Publishing schedule]], [[screens/Enquiry inbox (SCR-054)|Enquiry inbox]], [[screens/Fund and campaign editor (SCR-057)|Fund and campaign editor]], [[screens/Workflow definitions (SCR-098)|Workflow definitions]], [[screens/Notification templates and outbox (SCR-101)|Notification templates and outbox]]

## Links to

- [[files/src/modules/access/policy.ts.md|src/modules/access/policy.ts]] (import, line 17)
- [[files/src/modules/audit/audit.ts.md|src/modules/audit/audit.ts]] (import, line 18)
- [[files/src/modules/workflow/notifications.ts.md|src/modules/workflow/notifications.ts]] (import, line 19)

## Linked from

- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (mention, line 259)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (mention, line 98)
- [[files/src/collections/Funds.ts.md|src/collections/Funds.ts]] (import, line 24)
- [[files/src/collections/Products.ts.md|src/collections/Products.ts]] (import, line 34)
- [[files/src/collections/Redirects.ts.md|src/collections/Redirects.ts]] (import, line 33)
- [[files/src/collections/WorkflowEvents.ts.md|src/collections/WorkflowEvents.ts]] (mention, line 4)
- [[files/src/modules/cms/form-submit.ts.md|src/modules/cms/form-submit.ts]] (import, line 21)
- [[files/src/modules/commerce/checkout.ts.md|src/modules/commerce/checkout.ts]] (import, line 29)
- [[files/src/modules/commerce/orders.ts.md|src/modules/commerce/orders.ts]] (import, line 25)
- [[files/src/modules/commerce/stock.ts.md|src/modules/commerce/stock.ts]] (import, line 11)
- [[files/src/modules/fundraising/receipts.ts.md|src/modules/fundraising/receipts.ts]] (import, line 17)
- [[files/src/modules/payments/service.ts.md|src/modules/payments/service.ts]] (import, line 38)
- [[files/src/modules/workflow/collection.ts.md|src/modules/workflow/collection.ts]] (import, line 20)
- [[files/src/modules/workflow/notifications.ts.md|src/modules/workflow/notifications.ts]] (import, line 15)
- [[files/src/modules/workflow/schedule.test.ts.md|src/modules/workflow/schedule.test.ts]] (import, line 9)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (import, line 59)
- [[files/src/scripts/demo-home.ts.md|src/scripts/demo-home.ts]] (import, line 9)
- [[files/tests/int/documents.int.test.ts.md|tests/int/documents.int.test.ts]] (import, line 14)
- [[files/tests/int/events.int.test.ts.md|tests/int/events.int.test.ts]] (import, line 13)
- [[files/tests/int/fundraising.int.test.ts.md|tests/int/fundraising.int.test.ts]] (import, line 13)
- [[files/tests/int/media.int.test.ts.md|tests/int/media.int.test.ts]] (import, line 14)
- [[files/tests/int/notifications.int.test.ts.md|tests/int/notifications.int.test.ts]] (import, line 11)
- [[files/tests/int/people.int.test.ts.md|tests/int/people.int.test.ts]] (import, line 13)
- [[files/tests/int/preview.int.test.ts.md|tests/int/preview.int.test.ts]] (import, line 12)
- [[files/tests/int/programmes.int.test.ts.md|tests/int/programmes.int.test.ts]] (import, line 20)
- [[files/tests/int/publications.int.test.ts.md|tests/int/publications.int.test.ts]] (import, line 13)
- [[files/tests/int/schedule.int.test.ts.md|tests/int/schedule.int.test.ts]] (import, line 12)
- [[files/tests/int/search.int.test.ts.md|tests/int/search.int.test.ts]] (import, line 12)
- [[files/tests/int/shop.int.test.ts.md|tests/int/shop.int.test.ts]] (import, line 29)
- [[files/tests/int/sitemap.int.test.ts.md|tests/int/sitemap.int.test.ts]] (import, line 12)
- [[files/tests/int/stories.int.test.ts.md|tests/int/stories.int.test.ts]] (import, line 13)
- [[files/tests/int/testimonials.int.test.ts.md|tests/int/testimonials.int.test.ts]] (import, line 14)
- [[files/tests/int/trust-site.int.test.ts.md|tests/int/trust-site.int.test.ts]] (import, line 12)
- [[files/tests/int/workflow.int.test.ts.md|tests/int/workflow.int.test.ts]] (import, line 10)
- [[files/tests/int/wp-import.int.test.ts.md|tests/int/wp-import.int.test.ts]] (import, line 22)

## Packages imported

- [[packages/@payloadcms__db-postgres|@payloadcms/db-postgres]]

## Changes

- 2026-10-21 [[changes/2026-10|3a56260]] feat(m2): the shop with catalogue, checkout, stock, orders and refunds (F-045 to F-049, A-070, A-071) (+1 -0)
- 2026-10-20 [[changes/2026-10|3834d82]] feat(m2): the payment service with a development gateway, and one-time donations with receipts (F-038 to F-041, D-098, A-067 to A-069) (+1 -0)
- 2026-10-15 [[changes/2026-10|5653ccc]] feat(m1): F-015 testimonials with consent state: published only with consent recorded (D-094, A-059; AC-019) (+2 -1)
- 2026-10-06 [[changes/2026-10|978435d]] feat(m1): F-017 publications catalogue: title, authors, edition and ISBN, no sale in Milestone 1 (A-056; AC-021) (+2 -1)
- 2026-10-06 [[changes/2026-10|0c56ca3]] feat(m1): F-013 events: upcoming until they end, then kept at their address (A-055; AC-017) (+2 -1)
- 2026-10-06 [[changes/2026-10|39b8141]] feat(m1): F-018 documents and downloads: a stable address that serves the current version (A-054; AC-022) (+2 -1)
- 2026-10-06 [[changes/2026-10|4aea09e]] feat(m1): F-011 programmes and F-014 people profiles (A-052, A-053; AC-015, AC-018) (+2 -1)
- 2026-09-28 [[changes/2026-09|a23f1ee]] feat(m1): news and stories (F-012; R-072, SCR-009, SCR-010, SCR-011; D-082) (+5 -2)
- 2026-09-27 [[changes/2026-09|ee79540]] fix(m1): F-025 review findings: site-scoped status and schedules, a failing row never stops a round (+21 -1)
- 2026-09-27 [[changes/2026-09|68eb888]] feat(m1): scheduled publishing and unpublishing, F-025 (AC-035; D-038, D-078) (+73 -10)
- and 2 earlier changes
