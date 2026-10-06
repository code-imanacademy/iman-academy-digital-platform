---
path: "tests/int/identity.int.test.ts"
group: "Tests"
tags: [area/tests, ext/ts]
bytes: 23547
lines: 579
commits: 6
first_commit: 2026-09-24
last_commit: "2026-09-27 e0e6405"
---
# identity.int.test.ts

`tests/int/identity.int.test.ts` in **Tests**. [Open the file](../../../../tests/int/identity.int.test.ts).

## Screens and workflows

Screens: [[screens/Staff sign-in (SCR-045)|Staff sign-in]], [[screens/Account recovery (SCR-046)|Account recovery]], [[screens/Version compare and review (SCR-050)|Version compare and review]], [[screens/Staff accounts (SCR-093)|Staff accounts]], [[screens/MFA reset approvals (SCR-095)|MFA reset approvals]], [[screens/Pending configuration approvals (SCR-097)|Pending configuration approvals]], [[screens/Audit log (SCR-099)|Audit log]]

## Links to

- [[files/src/modules/identity/accounts.ts.md|src/modules/identity/accounts.ts]] (import, line 15)
- [[files/src/modules/identity/auth.ts.md|src/modules/identity/auth.ts]] (import, line 10)
- [[files/src/modules/identity/local-mailbox.ts.md|src/modules/identity/local-mailbox.ts]] (import, line 14)
- [[files/src/modules/identity/migrate.ts.md|src/modules/identity/migrate.ts]] (import, line 20)
- [[files/src/modules/identity/policy.ts.md|src/modules/identity/policy.ts]] (import, line 420)

## Linked from

- [[files/engineering/decisions.md.md|engineering/decisions.md]] (mention, line 266)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (mention, line 33)
- [[files/engineering/reports/verification-2026-10-06.md.md|engineering/reports/verification-2026-10-06.md]] (mention, line 38)
- [[files/tools/ci/secret-allowlist.txt.md|tools/ci/secret-allowlist.txt]] (mention, line 8)

## Packages imported

- [[packages/@payload-config|@payload-config]]
- [[packages/payload|payload]]
- [[packages/vitest|vitest]]

## Changes

- 2026-09-27 [[changes/2026-09|e0e6405]] fix(m1): review findings on the retry fix, sign-in audit and site shell (+57 -0)
- 2026-09-27 [[changes/2026-09|a406b70]] feat(m1): sign-in and failed sign-in in the audit log (F-027, R-087) (+98 -0)
- 2026-09-27 [[changes/2026-09|1f9756d]] fix(m1): a failed staff creation no longer blocks a retry (F-021) (+30 -1)
- 2026-09-26 [[changes/2026-09|b296b38]] feat(m1): email channel and outbox, F-026 part a (D-025, D-063, D-077) (+1 -1)
- 2026-09-24 [[changes/2026-09|fda6846]] feat(m1): roles, can() and the audit core (F-022, F-027 core, slice S1 part 2) (+29 -137)
- 2026-09-24 [[changes/2026-09|dcf55a7]] feat(m1): staff sign-in with a required second factor (F-021, slice S1 part 1) (+502 -0)
