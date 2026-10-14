---
path: "src/modules/identity/sign-in-audit.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 7861
lines: 182
commits: 2
first_commit: 2026-09-27
last_commit: "2026-09-27 e0e6405"
---
# sign-in-audit.ts

`src/modules/identity/sign-in-audit.ts` in **Application**. [Open the file](../../../../../src/modules/identity/sign-in-audit.ts).

## Screens and workflows

Screens: [[screens/Version compare and review (SCR-050)|Version compare and review]], [[screens/MFA reset approvals (SCR-095)|MFA reset approvals]], [[screens/Pending configuration approvals (SCR-097)|Pending configuration approvals]], [[screens/Audit log (SCR-099)|Audit log]]

## Links to

- [[files/src/modules/audit/audit.ts.md|src/modules/audit/audit.ts]] (import, line 15)

## Linked from

- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (mention, line 145)
- [[files/src/modules/identity/auth.ts.md|src/modules/identity/auth.ts]] (import, line 24)
- [[files/src/modules/identity/sign-in-audit.test.ts.md|src/modules/identity/sign-in-audit.test.ts]] (import, line 6)

## Packages imported

- [[packages/better-auth|better-auth]]

## Changes

- 2026-09-27 [[changes/2026-09|e0e6405]] fix(m1): review findings on the retry fix, sign-in audit and site shell (+6 -4)
- 2026-09-27 [[changes/2026-09|a406b70]] feat(m1): sign-in and failed sign-in in the audit log (F-027, R-087) (+179 -0)
