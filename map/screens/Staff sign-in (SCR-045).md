---
screen: "SCR-045"
surface: "Staff CMS"
route: "/staff/sign-in"
milestone: "M1"
status: "DECIDED"
tags: [screen, surface/staff-cms, milestone/m1]
---
# Staff sign-in

A screen of the [[surfaces/Staff CMS|Staff CMS]], route `/staff/sign-in`, M1, DECIDED. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: Content contributor, Content reviewer, Content publisher, System administrator.

## Workflows through this screen

- [[workflows/Staff publish through the workflow (J2)|J2 Staff publish through the workflow]], step J2.1: Signs in
- [[workflows/Trust staff publish Trust content and campaigns (J-TRUST)|J-TRUST Trust staff publish Trust content and campaigns]], step J-TRUST.1: Trust editor signs in and works only in the Trust site
- [[workflows/Administrator changes a configuration value (J-CONFIG)|J-CONFIG Administrator changes a configuration value]], step J-CONFIG.1: Signs in with MFA
- [[workflows/Administrator onboards and offboards staff (J-STAFFACCESS)|J-STAFFACCESS Administrator onboards and offboards staff]], step J-STAFFACCESS.3: Staff member with a privileged role enrols MFA at first sign-in
- [[workflows/Staff member recovers access (J-RECOVER)|J-RECOVER Staff member recovers access]], step J-RECOVER.5: The staff member enrols a new factor and signs in

## Replaces on the current site

- nothing (a new screen)

## Built in

- [[files/src/app/(frontend)/staff/sign-in/page.tsx.md|src/app/(frontend)/staff/sign-in/page.tsx]]

## Specified in

Features: F-021.

- [[files/engineering/architecture.md.md|engineering/architecture.md]] (F-021)
- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (F-021)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-021)
- [[files/engineering/dependencies.md.md|engineering/dependencies.md]] (F-021)
- [[files/engineering/environments.md.md|engineering/environments.md]] (F-021)
- [[files/engineering/features.md.md|engineering/features.md]] (F-021)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (F-021)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-021)
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]] (F-021)
- [[files/engineering/features/m4-later.md.md|engineering/features/m4-later.md]] (F-021)
- [[files/engineering/flags.md.md|engineering/flags.md]] (F-021)
- [[files/engineering/open-questions/m2.md.md|engineering/open-questions/m2.md]] (F-021)
- [[files/engineering/open-questions/m3.md.md|engineering/open-questions/m3.md]] (F-021)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (F-021)
- [[files/engineering/reports/verification-2026-09-26.md.md|engineering/reports/verification-2026-09-26.md]] (F-021)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-021)
- [[files/engineering/requirements/m0-m1.md.md|engineering/requirements/m0-m1.md]] (F-021)
- [[files/engineering/requirements/m3-requirements.md.md|engineering/requirements/m3-requirements.md]] (F-021)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-021)
- [[files/engineering/telemetry.md.md|engineering/telemetry.md]] (F-021)
- [[files/README.md.md|README.md]] (F-021)
- [[files/src/app/(frontend)/staff/security/page.tsx.md|src/app/(frontend)/staff/security/page.tsx]] (F-021)
- [[files/src/app/(frontend)/staff/sign-in/page.tsx.md|src/app/(frontend)/staff/sign-in/page.tsx]] (F-021)
- [[files/src/collections/Users.ts.md|src/collections/Users.ts]] (F-021)
- [[files/src/modules/identity/accounts.ts.md|src/modules/identity/accounts.ts]] (F-021)
- [[files/src/modules/identity/auth.ts.md|src/modules/identity/auth.ts]] (F-021)
- [[files/src/modules/identity/policy.test.ts.md|src/modules/identity/policy.test.ts]] (F-021)
- [[files/src/modules/identity/policy.ts.md|src/modules/identity/policy.ts]] (F-021)
- [[files/src/proxy.ts.md|src/proxy.ts]] (F-021)
- [[files/tests/int/access.int.test.ts.md|tests/int/access.int.test.ts]] (F-021)
- [[files/tests/int/identity.int.test.ts.md|tests/int/identity.int.test.ts]] (F-021)
