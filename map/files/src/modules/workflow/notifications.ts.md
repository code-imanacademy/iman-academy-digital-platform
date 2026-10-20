---
path: "src/modules/workflow/notifications.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 10090
lines: 271
commits: 2
first_commit: 2026-09-26
last_commit: "2026-09-26 d8a2fa4"
---
# notifications.ts

`src/modules/workflow/notifications.ts` in **Application**. [Open the file](../../../../../src/modules/workflow/notifications.ts).

## Screens and workflows

Screens: [[screens/Contact and enquiry (SCR-022)|Contact and enquiry]], [[screens/Staff dashboard and work queue (SCR-047)|Staff dashboard and work queue]], [[screens/Enquiry inbox (SCR-054)|Enquiry inbox]], [[screens/Configuration (SCR-096)|Configuration]], [[screens/Pending configuration approvals (SCR-097)|Pending configuration approvals]], [[screens/Workflow definitions (SCR-098)|Workflow definitions]], [[screens/Notification templates and outbox (SCR-101)|Notification templates and outbox]]

## Links to

- [[files/src/modules/access/policy.ts.md|src/modules/access/policy.ts]] (import, line 10)
- [[files/src/modules/config/service.ts.md|src/modules/config/service.ts]] (import, line 11)
- [[files/src/modules/notify/outbox.ts.md|src/modules/notify/outbox.ts]] (import, line 12)
- [[files/src/modules/system/env.ts.md|src/modules/system/env.ts]] (import, line 13)
- [[files/src/modules/workflow/engine.ts.md|src/modules/workflow/engine.ts]] (import, line 14)
- [[files/src/modules/workflow/service.ts.md|src/modules/workflow/service.ts]] (import, line 15)

## Linked from

- [[files/src/modules/cms/form-submit.ts.md|src/modules/cms/form-submit.ts]] (import, line 20)
- [[files/src/modules/workflow/schedule.ts.md|src/modules/workflow/schedule.ts]] (import, line 32)
- [[files/src/modules/workflow/service.ts.md|src/modules/workflow/service.ts]] (import, line 19)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (import, line 54)
- [[files/src/scripts/worker.ts.md|src/scripts/worker.ts]] (import, line 12)
- [[files/tests/int/notifications.int.test.ts.md|tests/int/notifications.int.test.ts]] (import, line 12)

## Packages imported

- [[packages/payload|payload]]

## Changes

- 2026-09-26 [[changes/2026-09|d8a2fa4]] fix(m1): every return reaches the author, and the work queue queries by state (F-026 part b review) (+43 -26)
- 2026-09-26 [[changes/2026-09|84e5afe]] feat(m1): workflow notifications and work queue, F-026 part b; review fixes for part a (+253 -0)
