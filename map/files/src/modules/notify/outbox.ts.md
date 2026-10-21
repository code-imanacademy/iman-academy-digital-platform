---
path: "src/modules/notify/outbox.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 6408
lines: 165
commits: 2
first_commit: 2026-09-26
last_commit: "2026-09-26 84e5afe"
---
# outbox.ts

`src/modules/notify/outbox.ts` in **Application**. [Open the file](../../../../../src/modules/notify/outbox.ts).

## Screens and workflows

Screens: [[screens/Contact and enquiry (SCR-022)|Contact and enquiry]], [[screens/Staff dashboard and work queue (SCR-047)|Staff dashboard and work queue]], [[screens/Enquiry inbox (SCR-054)|Enquiry inbox]], [[screens/Notification templates and outbox (SCR-101)|Notification templates and outbox]]

## Links to

- [[files/src/modules/notify/mailer.ts.md|src/modules/notify/mailer.ts]] (import, line 10)
- [[files/src/modules/notify/templates.ts.md|src/modules/notify/templates.ts]] (import, line 11)
- [[files/src/scripts/worker.ts.md|src/scripts/worker.ts]] (mention, line 4)

## Linked from

- [[files/src/collections/OutboxMessages.ts.md|src/collections/OutboxMessages.ts]] (mention, line 3)
- [[files/src/modules/cms/form-submit.ts.md|src/modules/cms/form-submit.ts]] (import, line 18)
- [[files/src/modules/commerce/orders.ts.md|src/modules/commerce/orders.ts]] (import, line 22)
- [[files/src/modules/fundraising/receipts.ts.md|src/modules/fundraising/receipts.ts]] (import, line 13)
- [[files/src/modules/notify/notify.test.ts.md|src/modules/notify/notify.test.ts]] (import, line 14)
- [[files/src/modules/workflow/notifications.ts.md|src/modules/workflow/notifications.ts]] (import, line 12)
- [[files/src/modules/workflow/schedule.ts.md|src/modules/workflow/schedule.ts]] (import, line 24)
- [[files/src/scripts/worker.ts.md|src/scripts/worker.ts]] (import, line 11)
- [[files/tests/int/outbox.int.test.ts.md|tests/int/outbox.int.test.ts]] (import, line 12)

## Packages imported

- [[packages/payload|payload]]

## Changes

- 2026-09-26 [[changes/2026-09|84e5afe]] feat(m1): workflow notifications and work queue, F-026 part b; review fixes for part a (+75 -69)
- 2026-09-26 [[changes/2026-09|b296b38]] feat(m1): email channel and outbox, F-026 part a (D-025, D-063, D-077) (+158 -0)
