---
path: "src/modules/workflow/schedule.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 23100
lines: 645
commits: 2
first_commit: 2026-09-27
last_commit: "2026-09-27 ee79540"
---
# schedule.ts

`src/modules/workflow/schedule.ts` in **Application**. [Open the file](../../../../../src/modules/workflow/schedule.ts).

## Screens and workflows

Screens: [[screens/Content editor (SCR-049)|Content editor]], [[screens/Publishing schedule (SCR-051)|Publishing schedule]]

## Links to

- [[files/src/collections/PublishSchedules.ts.md|src/collections/PublishSchedules.ts]] (import, line 21)
- [[files/src/modules/access/policy.ts.md|src/modules/access/policy.ts]] (import, line 22)
- [[files/src/modules/audit/audit.ts.md|src/modules/audit/audit.ts]] (import, line 23)
- [[files/src/modules/notify/outbox.ts.md|src/modules/notify/outbox.ts]] (import, line 24)
- [[files/src/modules/workflow/notifications.ts.md|src/modules/workflow/notifications.ts]] (import, line 32)

## Linked from

- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (mention, line 257)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (mention, line 120)
- [[files/src/collections/PublishSchedules.ts.md|src/collections/PublishSchedules.ts]] (import, line 11)
- [[files/src/modules/workflow/collection.ts.md|src/modules/workflow/collection.ts]] (import, line 20)
- [[files/src/modules/workflow/schedule.test.ts.md|src/modules/workflow/schedule.test.ts]] (import, line 8)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (import, line 39)
- [[files/src/scripts/worker.ts.md|src/scripts/worker.ts]] (import, line 13)
- [[files/tests/int/schedule.int.test.ts.md|tests/int/schedule.int.test.ts]] (import, line 13)
- [[files/tests/int/stories.int.test.ts.md|tests/int/stories.int.test.ts]] (import, line 14)

## Changes

- 2026-09-27 [[changes/2026-09|ee79540]] fix(m1): F-025 review findings: site-scoped status and schedules, a failing row never stops a round (+27 -4)
- 2026-09-27 [[changes/2026-09|68eb888]] feat(m1): scheduled publishing and unpublishing, F-025 (AC-035; D-038, D-078) (+621 -0)
