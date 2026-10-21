---
path: "src/collections/Users.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 9060
lines: 250
commits: 4
first_commit: 2026-09-24
last_commit: "2026-09-27 1f9756d"
---
# Users.ts

`src/collections/Users.ts` in **Application**. [Open the file](../../../../src/collections/Users.ts).

## Screens and workflows

Screens: [[screens/Staff sign-in (SCR-045)|Staff sign-in]], [[screens/Account recovery (SCR-046)|Account recovery]], [[screens/Household record and guardian restrictions (SCR-075)|Household record and guardian restrictions]], [[screens/Staff accounts (SCR-093)|Staff accounts]], [[screens/Roles and permission bundles (SCR-094)|Roles and permission bundles]], [[screens/MFA reset approvals (SCR-095)|MFA reset approvals]]

## Links to

- [[files/src/modules/access/defaults.ts.md|src/modules/access/defaults.ts]] (import, line 15)
- [[files/src/modules/access/payload-access.ts.md|src/modules/access/payload-access.ts]] (import, line 17)
- [[files/src/modules/access/policy.ts.md|src/modules/access/policy.ts]] (import, line 18)
- [[files/src/modules/access/protection.ts.md|src/modules/access/protection.ts]] (import, line 16)
- [[files/src/modules/audit/audit.ts.md|src/modules/audit/audit.ts]] (import, line 19)
- [[files/src/modules/identity/payload-strategy.ts.md|src/modules/identity/payload-strategy.ts]] (import, line 27)

## Linked from

- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (mention, line 33)
- [[files/src/modules/access/protection.ts.md|src/modules/access/protection.ts]] (mention, line 3)
- [[files/src/modules/identity/auth.ts.md|src/modules/identity/auth.ts]] (mention, line 169)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (import, line 43)

## Packages imported

- [[packages/payload|payload]]

## Changes

- 2026-09-27 [[changes/2026-09|1f9756d]] fix(m1): a failed staff creation no longer blocks a retry (F-021) (+12 -1)
- 2026-09-24 [[changes/2026-09|fda6846]] feat(m1): roles, can() and the audit core (F-022, F-027 core, slice S1 part 2) (+124 -59)
- 2026-09-24 [[changes/2026-09|dcf55a7]] feat(m1): staff sign-in with a required second factor (F-021, slice S1 part 1) (+166 -8)
- 2026-09-24 [[changes/2026-09|0204a45]] feat(m0): scaffold the application (F-002) and record D-053 to D-055 (+15 -0)
