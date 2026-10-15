---
path: "src/modules/identity/auth.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 11830
lines: 284
commits: 4
first_commit: 2026-09-24
last_commit: "2026-09-27 a406b70"
---
# auth.ts

`src/modules/identity/auth.ts` in **Application**. [Open the file](../../../../../src/modules/identity/auth.ts).

## Screens and workflows

Screens: [[screens/Staff sign-in (SCR-045)|Staff sign-in]], [[screens/Account recovery (SCR-046)|Account recovery]], [[screens/Version compare and review (SCR-050)|Version compare and review]], [[screens/Staff accounts (SCR-093)|Staff accounts]], [[screens/MFA reset approvals (SCR-095)|MFA reset approvals]], [[screens/Pending configuration approvals (SCR-097)|Pending configuration approvals]], [[screens/Audit log (SCR-099)|Audit log]]

## Links to

- [[files/src/collections/Users.ts.md|src/collections/Users.ts]] (mention, line 169)
- [[files/src/modules/identity/payload-strategy.ts.md|src/modules/identity/payload-strategy.ts]] (mention, line 8)
- [[files/src/modules/identity/policy.ts.md|src/modules/identity/policy.ts]] (import, line 23)
- [[files/src/modules/identity/sign-in-audit.ts.md|src/modules/identity/sign-in-audit.ts]] (import, line 24)
- [[files/src/modules/notify/mailer.ts.md|src/modules/notify/mailer.ts]] (import, line 21)
- [[files/src/modules/notify/templates.ts.md|src/modules/notify/templates.ts]] (import, line 22)
- [[files/src/modules/system/env.ts.md|src/modules/system/env.ts]] (import, line 20)

## Linked from

- [[files/engineering/content/policies/README.md.md|engineering/content/policies/README.md]] (mention, line 44)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (mention, line 33)
- [[files/README.md.md|README.md]] (link, line 33)
- [[files/src/app/(frontend)/api/auth/[...all]/route.ts.md|src/app/(frontend)/api/auth/[...all]/route.ts]] (import, line 6)
- [[files/src/app/(frontend)/staff/security/page.tsx.md|src/app/(frontend)/staff/security/page.tsx]] (import, line 13)
- [[files/src/modules/identity/accounts.ts.md|src/modules/identity/accounts.ts]] (import, line 5)
- [[files/src/modules/identity/client.ts.md|src/modules/identity/client.ts]] (mention, line 2)
- [[files/src/modules/identity/migrate.ts.md|src/modules/identity/migrate.ts]] (import, line 9)
- [[files/src/modules/identity/payload-strategy.ts.md|src/modules/identity/payload-strategy.ts]] (import, line 9)
- [[files/tests/int/identity.int.test.ts.md|tests/int/identity.int.test.ts]] (import, line 10)

## Packages imported

- [[packages/better-auth|better-auth]]
- [[packages/pg|pg]]

## Changes

- 2026-09-27 [[changes/2026-09|a406b70]] feat(m1): sign-in and failed sign-in in the audit log (F-027, R-087) (+4 -1)
- 2026-09-26 [[changes/2026-09|84e5afe]] feat(m1): workflow notifications and work queue, F-026 part b; review fixes for part a (+4 -7)
- 2026-09-26 [[changes/2026-09|b296b38]] feat(m1): email channel and outbox, F-026 part a (D-025, D-063, D-077) (+10 -6)
- 2026-09-24 [[changes/2026-09|dcf55a7]] feat(m1): staff sign-in with a required second factor (F-021, slice S1 part 1) (+279 -0)
