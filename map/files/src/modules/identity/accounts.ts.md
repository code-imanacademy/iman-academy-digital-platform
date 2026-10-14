---
path: "src/modules/identity/accounts.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 5552
lines: 121
commits: 5
first_commit: 2026-09-24
last_commit: "2026-09-27 e0e6405"
---
# accounts.ts

`src/modules/identity/accounts.ts` in **Application**. [Open the file](../../../../../src/modules/identity/accounts.ts).

## Screens and workflows

Screens: [[screens/Contact and enquiry (SCR-022)|Contact and enquiry]], [[screens/Staff sign-in (SCR-045)|Staff sign-in]], [[screens/Account recovery (SCR-046)|Account recovery]], [[screens/Staff dashboard and work queue (SCR-047)|Staff dashboard and work queue]], [[screens/Version compare and review (SCR-050)|Version compare and review]], [[screens/Enquiry inbox (SCR-054)|Enquiry inbox]], [[screens/Staff accounts (SCR-093)|Staff accounts]], [[screens/MFA reset approvals (SCR-095)|MFA reset approvals]], [[screens/Pending configuration approvals (SCR-097)|Pending configuration approvals]], [[screens/Audit log (SCR-099)|Audit log]], [[screens/Notification templates and outbox (SCR-101)|Notification templates and outbox]]

## Links to

- [[files/src/modules/identity/auth.ts.md|src/modules/identity/auth.ts]] (import, line 5)
- [[files/src/modules/identity/policy.ts.md|src/modules/identity/policy.ts]] (import, line 6)
- [[files/src/modules/notify/mailer.ts.md|src/modules/notify/mailer.ts]] (import, line 4)

## Linked from

- [[files/engineering/decisions.md.md|engineering/decisions.md]] (mention, line 272)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (mention, line 33)
- [[files/tests/int/identity.int.test.ts.md|tests/int/identity.int.test.ts]] (import, line 15)

## Changes

- 2026-09-27 [[changes/2026-09|e0e6405]] fix(m1): review findings on the retry fix, sign-in audit and site shell (+13 -6)
- 2026-09-27 [[changes/2026-09|1f9756d]] fix(m1): a failed staff creation no longer blocks a retry (F-021) (+24 -4)
- 2026-09-26 [[changes/2026-09|84e5afe]] feat(m1): workflow notifications and work queue, F-026 part b; review fixes for part a (+9 -6)
- 2026-09-26 [[changes/2026-09|b296b38]] feat(m1): email channel and outbox, F-026 part a (D-025, D-063, D-077) (+12 -0)
- 2026-09-24 [[changes/2026-09|dcf55a7]] feat(m1): staff sign-in with a required second factor (F-021, slice S1 part 1) (+78 -0)
