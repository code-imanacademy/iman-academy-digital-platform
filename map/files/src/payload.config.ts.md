---
path: "src/payload.config.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 2165
lines: 56
commits: 3
first_commit: 2026-09-24
last_commit: "2026-09-24 fda6846"
---
# payload.config.ts

`src/payload.config.ts` in **Application**. [Open the file](../../../src/payload.config.ts).

## Screens and workflows

Screens: [[screens/Household record and guardian restrictions (SCR-075)|Household record and guardian restrictions]], [[screens/Staff accounts (SCR-093)|Staff accounts]], [[screens/Roles and permission bundles (SCR-094)|Roles and permission bundles]]

## Links to

- [[files/src/collections/AuditEvents.ts.md|src/collections/AuditEvents.ts]] (import, line 10)
- [[files/src/collections/Roles.ts.md|src/collections/Roles.ts]] (import, line 11)
- [[files/src/collections/Sites.ts.md|src/collections/Sites.ts]] (import, line 12)
- [[files/src/collections/Users.ts.md|src/collections/Users.ts]] (import, line 13)
- [[files/src/modules/access/defaults.ts.md|src/modules/access/defaults.ts]] (import, line 14)
- [[files/src/modules/access/protection.ts.md|src/modules/access/protection.ts]] (import, line 15)
- [[files/src/modules/audit/audit.ts.md|src/modules/audit/audit.ts]] (import, line 16)
- [[files/src/modules/system/env.ts.md|src/modules/system/env.ts]] (import, line 17)
- [[files/src/payload-types.ts.md|src/payload-types.ts]] (mention, line 44)

## Linked from

- [[files/engineering/features/m0-foundations.md.md|engineering/features/m0-foundations.md]] (mention, line 53)
- [[files/README.md.md|README.md]] (link, line 12)
- [[files/tsconfig.json.md|tsconfig.json]] (mention, line 22)

## Packages imported

- [[packages/@payloadcms__db-postgres|@payloadcms/db-postgres]]
- [[packages/@payloadcms__richtext-lexical|@payloadcms/richtext-lexical]]
- [[packages/path|path]]
- [[packages/payload|payload]]
- [[packages/url|url]]

## Changes

- 2026-09-24 [[changes/2026-09|fda6846]] feat(m1): roles, can() and the audit core (F-022, F-027 core, slice S1 part 2) (+15 -2)
- 2026-09-24 [[changes/2026-09|dcf55a7]] feat(m1): staff sign-in with a required second factor (F-021, slice S1 part 1) (+4 -4)
- 2026-09-24 [[changes/2026-09|0204a45]] feat(m0): scaffold the application (F-002) and record D-053 to D-055 (+42 -0)
