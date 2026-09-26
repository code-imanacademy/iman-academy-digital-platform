---
screen: "SCR-094"
surface: "Administration"
route: "/admin/collections/roles"
milestone: "M1"
status: "DECIDED"
tags: [screen, surface/administration, milestone/m1]
---
# Roles and permission bundles

A screen of the [[surfaces/Administration|Administration]], route `/admin/collections/roles`, M1, DECIDED. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: System administrator.

## Workflows through this screen

- [[workflows/Administrator onboards and offboards staff (J-STAFFACCESS)|J-STAFFACCESS Administrator onboards and offboards staff]], step J-STAFFACCESS.2: Assigns one or more roles per site
- [[workflows/Administrator onboards and offboards staff (J-STAFFACCESS)|J-STAFFACCESS Administrator onboards and offboards staff]], step J-STAFFACCESS.4: Changes a role's permission bundle

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-022.

- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (F-022)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-022)
- [[files/engineering/features.md.md|engineering/features.md]] (F-022)
- [[files/engineering/features/cross-cutting.md.md|engineering/features/cross-cutting.md]] (F-022)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (F-022)
- [[files/engineering/features/m1-site-and-content.md.md|engineering/features/m1-site-and-content.md]] (F-022)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-022)
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]] (F-022)
- [[files/engineering/open-questions/m3.md.md|engineering/open-questions/m3.md]] (F-022)
- [[files/engineering/reports/verification-2026-09-26.md.md|engineering/reports/verification-2026-09-26.md]] (F-022)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-022)
- [[files/engineering/requirements/m0-m1.md.md|engineering/requirements/m0-m1.md]] (F-022)
- [[files/engineering/requirements/m2-requirements.md.md|engineering/requirements/m2-requirements.md]] (F-022)
- [[files/engineering/requirements/m3-requirements.md.md|engineering/requirements/m3-requirements.md]] (F-022)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-022)
- [[files/README.md.md|README.md]] (F-022)
- [[files/src/collections/Roles.ts.md|src/collections/Roles.ts]] (F-022)
- [[files/src/collections/Users.ts.md|src/collections/Users.ts]] (F-022)
- [[files/src/migrations/20260924_082217_roles_sites_audit.ts.md|src/migrations/20260924_082217_roles_sites_audit.ts]] (F-022)
- [[files/src/modules/access/payload-access.ts.md|src/modules/access/payload-access.ts]] (F-022)
- [[files/src/modules/access/permissions.ts.md|src/modules/access/permissions.ts]] (F-022)
- [[files/src/modules/access/policy.test.ts.md|src/modules/access/policy.test.ts]] (F-022)
- [[files/src/modules/access/policy.ts.md|src/modules/access/policy.ts]] (F-022)
- [[files/src/modules/access/protection.ts.md|src/modules/access/protection.ts]] (F-022)
- [[files/src/modules/identity/payload-strategy.ts.md|src/modules/identity/payload-strategy.ts]] (F-022)
- [[files/src/modules/identity/policy.ts.md|src/modules/identity/policy.ts]] (F-022)
- [[files/src/modules/workflow/engine.test.ts.md|src/modules/workflow/engine.test.ts]] (F-022)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (F-022)
- [[files/src/scripts/grant-role.ts.md|src/scripts/grant-role.ts]] (F-022)
- [[files/tests/int/access.int.test.ts.md|tests/int/access.int.test.ts]] (F-022)
- [[files/tests/int/identity.int.test.ts.md|tests/int/identity.int.test.ts]] (F-022)
- [[files/tests/int/workflow.int.test.ts.md|tests/int/workflow.int.test.ts]] (F-022)
