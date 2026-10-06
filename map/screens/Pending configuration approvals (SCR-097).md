---
screen: "SCR-097"
surface: "Administration"
route: "/admin/configuration/pending"
milestone: "M1"
status: "proposed"
tags: [screen, surface/administration, milestone/m1]
---
# Pending configuration approvals

A screen of the [[surfaces/Administration|Administration]], route `/admin/configuration/pending`, M1, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: System administrator.

## Workflows through this screen

- [[workflows/Administrator changes a configuration value (J-CONFIG)|J-CONFIG Administrator changes a configuration value]], step J-CONFIG.4: A high-impact change waits as pending
- [[workflows/Administrator changes a configuration value (J-CONFIG)|J-CONFIG Administrator changes a configuration value]], step J-CONFIG.5: A second administrator approves or rejects it

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-023, F-027.

- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (F-023, F-027)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-023, F-027)
- [[files/engineering/features.md.md|engineering/features.md]] (F-023, F-027)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (F-023, F-027)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-023, F-027)
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]] (F-023, F-027)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (F-023, F-027)
- [[files/engineering/reports/verification-2026-09-26.md.md|engineering/reports/verification-2026-09-26.md]] (F-023, F-027)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-023, F-027)
- [[files/engineering/requirements/m0-m1.md.md|engineering/requirements/m0-m1.md]] (F-023, F-027)
- [[files/engineering/requirements/m2-requirements.md.md|engineering/requirements/m2-requirements.md]] (F-023, F-027)
- [[files/engineering/requirements/m3-requirements.md.md|engineering/requirements/m3-requirements.md]] (F-023, F-027)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-023, F-027)
- [[files/engineering/features/cross-cutting.md.md|engineering/features/cross-cutting.md]] (F-027)
- [[files/engineering/reports/verification-2026-09-27.md.md|engineering/reports/verification-2026-09-27.md]] (F-023)
- [[files/engineering/reports/verification-2026-09-28.md.md|engineering/reports/verification-2026-09-28.md]] (F-027)
- [[files/engineering/reports/verification-2026-10-06.md.md|engineering/reports/verification-2026-10-06.md]] (F-023)
- [[files/engineering/requirements/m2-acceptance.md.md|engineering/requirements/m2-acceptance.md]] (F-023)
- [[files/engineering/telemetry.md.md|engineering/telemetry.md]] (F-027)
- [[files/src/collections/AuditEvents.ts.md|src/collections/AuditEvents.ts]] (F-027)
- [[files/src/collections/ConfigChanges.ts.md|src/collections/ConfigChanges.ts]] (F-023)
- [[files/src/collections/ConfigValues.ts.md|src/collections/ConfigValues.ts]] (F-023)
- [[files/src/migrations/20260926_171434_config_service.ts.md|src/migrations/20260926_171434_config_service.ts]] (F-023)
- [[files/src/modules/audit/audit.ts.md|src/modules/audit/audit.ts]] (F-027)
- [[files/src/modules/config/access.ts.md|src/modules/config/access.ts]] (F-023)
- [[files/src/modules/config/config.test.ts.md|src/modules/config/config.test.ts]] (F-023)
- [[files/src/modules/config/keys.ts.md|src/modules/config/keys.ts]] (F-023)
- [[files/src/modules/config/resolve.ts.md|src/modules/config/resolve.ts]] (F-023)
- [[files/src/modules/config/service.ts.md|src/modules/config/service.ts]] (F-023)
- [[files/src/modules/identity/accounts.ts.md|src/modules/identity/accounts.ts]] (F-027)
- [[files/src/modules/identity/auth.ts.md|src/modules/identity/auth.ts]] (F-027)
- [[files/src/modules/identity/policy.ts.md|src/modules/identity/policy.ts]] (F-023)
- [[files/src/modules/identity/sign-in-audit.test.ts.md|src/modules/identity/sign-in-audit.test.ts]] (F-027)
- [[files/src/modules/identity/sign-in-audit.ts.md|src/modules/identity/sign-in-audit.ts]] (F-027)
- [[files/src/modules/workflow/notifications.ts.md|src/modules/workflow/notifications.ts]] (F-023)
- [[files/tests/int/access.int.test.ts.md|tests/int/access.int.test.ts]] (F-027)
- [[files/tests/int/config.int.test.ts.md|tests/int/config.int.test.ts]] (F-023)
- [[files/tests/int/identity.int.test.ts.md|tests/int/identity.int.test.ts]] (F-027)
- [[files/tests/int/notifications.int.test.ts.md|tests/int/notifications.int.test.ts]] (F-023)
