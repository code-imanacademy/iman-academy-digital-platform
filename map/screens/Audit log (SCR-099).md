---
screen: "SCR-099"
surface: "Administration"
route: "/admin/collections/audit-events"
milestone: "M1"
status: "proposed"
tags: [screen, surface/administration, milestone/m1]
---
# Audit log

A screen of the [[surfaces/Administration|Administration]], route `/admin/collections/audit-events`, M1, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: System administrator.

## Workflows through this screen

- [[workflows/Administrator changes a configuration value (J-CONFIG)|J-CONFIG Administrator changes a configuration value]], step J-CONFIG.6: The change is visible in the audit log
- [[workflows/Administrator onboards and offboards staff (J-STAFFACCESS)|J-STAFFACCESS Administrator onboards and offboards staff]], step J-STAFFACCESS.6: Reviews the audit entries
- [[workflows/Person asks to see, correct, export or delete their data (J-DATAREQ)|J-DATAREQ Person asks to see, correct, export or delete their data]], step J-DATAREQ.4: Staff export, correct or delete, and the action is recorded
- [[workflows/Records reach the end of their retention period (J-RETAIN)|J-RETAIN Records reach the end of their retention period]], step J-RETAIN.4: The audit evidence is kept

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-027.

- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (F-027)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-027)
- [[files/engineering/features.md.md|engineering/features.md]] (F-027)
- [[files/engineering/features/cross-cutting.md.md|engineering/features/cross-cutting.md]] (F-027)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (F-027)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-027)
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]] (F-027)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (F-027)
- [[files/engineering/reports/verification-2026-09-26.md.md|engineering/reports/verification-2026-09-26.md]] (F-027)
- [[files/engineering/reports/verification-2026-09-28.md.md|engineering/reports/verification-2026-09-28.md]] (F-027)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-027)
- [[files/engineering/requirements/m0-m1.md.md|engineering/requirements/m0-m1.md]] (F-027)
- [[files/engineering/requirements/m2-requirements.md.md|engineering/requirements/m2-requirements.md]] (F-027)
- [[files/engineering/requirements/m3-requirements.md.md|engineering/requirements/m3-requirements.md]] (F-027)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-027)
- [[files/engineering/telemetry.md.md|engineering/telemetry.md]] (F-027)
- [[files/src/collections/AuditEvents.ts.md|src/collections/AuditEvents.ts]] (F-027)
- [[files/src/modules/audit/audit.ts.md|src/modules/audit/audit.ts]] (F-027)
- [[files/src/modules/identity/accounts.ts.md|src/modules/identity/accounts.ts]] (F-027)
- [[files/src/modules/identity/auth.ts.md|src/modules/identity/auth.ts]] (F-027)
- [[files/src/modules/identity/sign-in-audit.test.ts.md|src/modules/identity/sign-in-audit.test.ts]] (F-027)
- [[files/src/modules/identity/sign-in-audit.ts.md|src/modules/identity/sign-in-audit.ts]] (F-027)
- [[files/tests/int/access.int.test.ts.md|tests/int/access.int.test.ts]] (F-027)
- [[files/tests/int/identity.int.test.ts.md|tests/int/identity.int.test.ts]] (F-027)
