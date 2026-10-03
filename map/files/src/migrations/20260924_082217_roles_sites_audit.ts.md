---
path: "src/migrations/20260924_082217_roles_sites_audit.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 8810
lines: 143
commits: 2
first_commit: 2026-09-24
last_commit: "2026-10-03 2844758"
---
# 20260924_082217_roles_sites_audit.ts

`src/migrations/20260924_082217_roles_sites_audit.ts` in **Application**. [Open the file](../../../../src/migrations/20260924_082217_roles_sites_audit.ts).

## Screens and workflows

Screens: [[screens/Household record and guardian restrictions (SCR-075)|Household record and guardian restrictions]], [[screens/Staff accounts (SCR-093)|Staff accounts]], [[screens/Roles and permission bundles (SCR-094)|Roles and permission bundles]]

## Links to

- [[files/src/modules/access/defaults.ts.md|src/modules/access/defaults.ts]] (import, line 3)
- [[files/src/modules/audit/audit.ts.md|src/modules/audit/audit.ts]] (import, line 4)

## Linked from

- [[files/src/migrations/index.ts.md|src/migrations/index.ts]] (import, line 4)

## Packages imported

- [[packages/@payloadcms__db-postgres|@payloadcms/db-postgres]]

## Changes

- 2026-10-03 [[changes/2026-10|2844758]] fix(m0): every migration rolls back; F-001 verified with an AC-001 record gap (+15 -14)
- 2026-09-24 [[changes/2026-09|fda6846]] feat(m1): roles, can() and the audit core (F-022, F-027 core, slice S1 part 2) (+141 -0)
