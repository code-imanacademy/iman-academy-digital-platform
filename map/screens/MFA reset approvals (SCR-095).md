---
screen: "SCR-095"
surface: "Administration"
route: "/admin/access/mfa-resets"
milestone: "M1"
status: "proposed"
tags: [screen, surface/administration, milestone/m1]
---
# MFA reset approvals

A screen of the [[surfaces/Administration|Administration]], route `/admin/access/mfa-resets`, M1, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: System administrator.

## Workflows through this screen

- [[workflows/Staff member recovers access (J-RECOVER)|J-RECOVER Staff member recovers access]], step J-RECOVER.3: An administrator starts the MFA reset
- [[workflows/Staff member recovers access (J-RECOVER)|J-RECOVER Staff member recovers access]], step J-RECOVER.4: A second administrator approves when the role is privileged

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-021, F-027.

- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (F-021, F-027)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-021, F-027)
- [[files/engineering/features.md.md|engineering/features.md]] (F-021, F-027)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (F-021, F-027)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-021, F-027)
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]] (F-021, F-027)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (F-021, F-027)
- [[files/engineering/reports/verification-2026-09-26.md.md|engineering/reports/verification-2026-09-26.md]] (F-021, F-027)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-021, F-027)
- [[files/engineering/requirements/m0-m1.md.md|engineering/requirements/m0-m1.md]] (F-021, F-027)
- [[files/engineering/requirements/m3-requirements.md.md|engineering/requirements/m3-requirements.md]] (F-021, F-027)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-021, F-027)
- [[files/engineering/telemetry.md.md|engineering/telemetry.md]] (F-021, F-027)
- [[files/src/modules/identity/accounts.ts.md|src/modules/identity/accounts.ts]] (F-021, F-027)
- [[files/src/modules/identity/auth.ts.md|src/modules/identity/auth.ts]] (F-021, F-027)
- [[files/tests/int/access.int.test.ts.md|tests/int/access.int.test.ts]] (F-021, F-027)
- [[files/tests/int/identity.int.test.ts.md|tests/int/identity.int.test.ts]] (F-021, F-027)
- [[files/engineering/architecture.md.md|engineering/architecture.md]] (F-021)
- [[files/engineering/dependencies.md.md|engineering/dependencies.md]] (F-021)
- [[files/engineering/environments.md.md|engineering/environments.md]] (F-021)
- [[files/engineering/features/cross-cutting.md.md|engineering/features/cross-cutting.md]] (F-027)
- [[files/engineering/features/m4-later.md.md|engineering/features/m4-later.md]] (F-021)
- [[files/engineering/flags.md.md|engineering/flags.md]] (F-021)
- [[files/engineering/open-questions/m2.md.md|engineering/open-questions/m2.md]] (F-021)
- [[files/engineering/open-questions/m3.md.md|engineering/open-questions/m3.md]] (F-021)
- [[files/engineering/reports/verification-2026-09-28.md.md|engineering/reports/verification-2026-09-28.md]] (F-027)
- [[files/engineering/requirements/m2-requirements.md.md|engineering/requirements/m2-requirements.md]] (F-027)
- [[files/README.md.md|README.md]] (F-021)
- [[files/src/app/(frontend)/staff/security/page.tsx.md|src/app/(frontend)/staff/security/page.tsx]] (F-021)
- [[files/src/app/(frontend)/staff/sign-in/page.tsx.md|src/app/(frontend)/staff/sign-in/page.tsx]] (F-021)
- [[files/src/collections/AuditEvents.ts.md|src/collections/AuditEvents.ts]] (F-027)
- [[files/src/collections/Users.ts.md|src/collections/Users.ts]] (F-021)
- [[files/src/modules/audit/audit.ts.md|src/modules/audit/audit.ts]] (F-027)
- [[files/src/modules/identity/policy.test.ts.md|src/modules/identity/policy.test.ts]] (F-021)
- [[files/src/modules/identity/policy.ts.md|src/modules/identity/policy.ts]] (F-021)
- [[files/src/modules/identity/sign-in-audit.test.ts.md|src/modules/identity/sign-in-audit.test.ts]] (F-027)
- [[files/src/modules/identity/sign-in-audit.ts.md|src/modules/identity/sign-in-audit.ts]] (F-027)
- [[files/src/proxy.ts.md|src/proxy.ts]] (F-021)
