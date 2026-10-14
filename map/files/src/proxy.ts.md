---
path: "src/proxy.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 4038
lines: 80
commits: 3
first_commit: 2026-09-24
last_commit: "2026-09-30 4b98d99"
---
# proxy.ts

`src/proxy.ts` in **Application**. [Open the file](../../../src/proxy.ts).

## Screens and workflows

Screens: [[screens/Page not found or gone (SCR-025)|Page not found or gone]], [[screens/Staff sign-in (SCR-045)|Staff sign-in]], [[screens/Account recovery (SCR-046)|Account recovery]], [[screens/Redirect manager (SCR-055)|Redirect manager]], [[screens/Staff accounts (SCR-093)|Staff accounts]], [[screens/MFA reset approvals (SCR-095)|MFA reset approvals]]

## Links to

- [[files/src/modules/cms/redirect-lookup.ts.md|src/modules/cms/redirect-lookup.ts]] (import, line 11)
- [[files/src/modules/cms/redirect-rules.ts.md|src/modules/cms/redirect-rules.ts]] (import, line 12)
- [[files/src/modules/identity/policy.ts.md|src/modules/identity/policy.ts]] (import, line 13)

## Linked from

- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (mention, line 291)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (mention, line 230)
- [[files/src/app/(frontend)/staff/sign-out/page.tsx.md|src/app/(frontend)/staff/sign-out/page.tsx]] (mention, line 3)
- [[files/src/collections/Redirects.ts.md|src/collections/Redirects.ts]] (mention, line 4)
- [[files/tests/int/redirects.int.test.ts.md|tests/int/redirects.int.test.ts]] (import, line 14)

## Packages imported

- [[packages/next|next]]

## Changes

- 2026-09-30 [[changes/2026-09|4b98d99]] fix(m1): F-031 redirects give Next an absolute Location (found on staging) (+6 -5)
- 2026-09-30 [[changes/2026-09|3c55e53]] feat(m1): redirect management, slice 1 (F-031; R-091, R-044, AC-042, SCR-025, SCR-055; D-083) (+62 -13)
- 2026-09-24 [[changes/2026-09|dcf55a7]] feat(m1): staff sign-in with a required second factor (F-021, slice S1 part 1) (+29 -0)
