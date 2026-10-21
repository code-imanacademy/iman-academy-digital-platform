---
path: "src/modules/notify/mailer.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 5243
lines: 116
commits: 3
first_commit: 2026-09-26
last_commit: "2026-10-20 6c230fc"
---
# mailer.ts

`src/modules/notify/mailer.ts` in **Application**. [Open the file](../../../../../src/modules/notify/mailer.ts).

## Screens and workflows

Screens: [[screens/Contact and enquiry (SCR-022)|Contact and enquiry]], [[screens/Staff dashboard and work queue (SCR-047)|Staff dashboard and work queue]], [[screens/Enquiry inbox (SCR-054)|Enquiry inbox]], [[screens/Notification templates and outbox (SCR-101)|Notification templates and outbox]]

## Links to

- [[files/engineering/environments.md.md|engineering/environments.md]] (mention, line 7)
- [[files/src/modules/identity/local-mailbox.ts.md|src/modules/identity/local-mailbox.ts]] (import, line 13)
- [[files/src/modules/system/env.ts.md|src/modules/system/env.ts]] (import, line 14)

## Linked from

- [[files/src/modules/identity/accounts.ts.md|src/modules/identity/accounts.ts]] (import, line 4)
- [[files/src/modules/identity/auth.ts.md|src/modules/identity/auth.ts]] (import, line 21)
- [[files/src/modules/identity/local-mailbox.ts.md|src/modules/identity/local-mailbox.ts]] (mention, line 3)
- [[files/src/modules/notify/outbox.ts.md|src/modules/notify/outbox.ts]] (import, line 10)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (import, line 56)
- [[files/tests/int/outbox.int.test.ts.md|tests/int/outbox.int.test.ts]] (import, line 9)

## Packages imported

- [[packages/payload|payload]]

## Changes

- 2026-10-20 [[changes/2026-10|6c230fc]] fix(m2): payment purposes are wired statically, and the mailer and audit writer kept on the process (D-099) (+6 -3)
- 2026-09-26 [[changes/2026-09|84e5afe]] feat(m1): workflow notifications and work queue, F-026 part b; review fixes for part a (+25 -11)
- 2026-09-26 [[changes/2026-09|b296b38]] feat(m1): email channel and outbox, F-026 part a (D-025, D-063, D-077) (+98 -0)
