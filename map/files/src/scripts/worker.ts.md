---
path: "src/scripts/worker.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 2688
lines: 50
commits: 3
first_commit: 2026-09-26
last_commit: "2026-09-27 68eb888"
---
# worker.ts

`src/scripts/worker.ts` in **Application**. [Open the file](../../../../src/scripts/worker.ts).

## Screens and workflows

Screens: [[screens/Contact and enquiry (SCR-022)|Contact and enquiry]], [[screens/Staff dashboard and work queue (SCR-047)|Staff dashboard and work queue]], [[screens/Content editor (SCR-049)|Content editor]], [[screens/Publishing schedule (SCR-051)|Publishing schedule]], [[screens/Enquiry inbox (SCR-054)|Enquiry inbox]], [[screens/Notification templates and outbox (SCR-101)|Notification templates and outbox]]

## Links to

- [[files/src/modules/notify/outbox.ts.md|src/modules/notify/outbox.ts]] (import, line 11)
- [[files/src/modules/workflow/notifications.ts.md|src/modules/workflow/notifications.ts]] (import, line 12)
- [[files/src/modules/workflow/schedule.ts.md|src/modules/workflow/schedule.ts]] (import, line 13)

## Linked from

- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (mention, line 256)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (mention, line 120)
- [[files/engineering/reports/verification-2026-09-27.md.md|engineering/reports/verification-2026-09-27.md]] (mention, line 44)
- [[files/package.json.md|package.json]] (mention, line 46)
- [[files/src/modules/notify/outbox.ts.md|src/modules/notify/outbox.ts]] (mention, line 4)

## Packages imported

- [[packages/@payload-config|@payload-config]]
- [[packages/payload|payload]]

## Changes

- 2026-09-27 [[changes/2026-09|68eb888]] feat(m1): scheduled publishing and unpublishing, F-025 (AC-035; D-038, D-078) (+16 -6)
- 2026-09-26 [[changes/2026-09|84e5afe]] feat(m1): workflow notifications and work queue, F-026 part b; review fixes for part a (+11 -5)
- 2026-09-26 [[changes/2026-09|b296b38]] feat(m1): email channel and outbox, F-026 part a (D-025, D-063, D-077) (+33 -0)
