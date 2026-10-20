---
screen: "SCR-060"
surface: "Staff CMS"
route: "/admin/payments/exceptions"
milestone: "M2"
status: "proposed"
tags: [screen, surface/staff-cms, milestone/m2]
---
# Payment exceptions

A screen of the [[surfaces/Staff CMS|Staff CMS]], route `/admin/payments/exceptions`, M2, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: Finance staff, Fundraising staff.

## Workflows through this screen

- [[workflows/Finance staff reconcile donations and payments (J-RECON)|J-RECON Finance staff reconcile donations and payments]], step J-RECON.1: Opens the payment exceptions view
- [[workflows/Finance staff reconcile donations and payments (J-RECON)|J-RECON Finance staff reconcile donations and payments]], step J-RECON.2: Investigates a pending, failed, mismatched or rejected-webhook item, which is resolved only by gateway verification

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-086, F-038.

- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (F-086, F-038)
- [[files/engineering/features.md.md|engineering/features.md]] (F-086, F-038)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-086, F-038)
- [[files/engineering/open-questions/m2.md.md|engineering/open-questions/m2.md]] (F-086, F-038)
- [[files/engineering/reports/verification-2026-10-20-m2-recheck.md.md|engineering/reports/verification-2026-10-20-m2-recheck.md]] (F-086, F-038)
- [[files/engineering/requirements/m2-acceptance.md.md|engineering/requirements/m2-acceptance.md]] (F-086, F-038)
- [[files/engineering/requirements/m2-requirements.md.md|engineering/requirements/m2-requirements.md]] (F-086, F-038)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-086, F-038)
- [[files/src/modules/payments/service.ts.md|src/modules/payments/service.ts]] (F-086, F-038)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (F-086, F-038)
- [[files/tests/int/payments.int.test.ts.md|tests/int/payments.int.test.ts]] (F-086, F-038)
- [[files/engineering/architecture.md.md|engineering/architecture.md]] (F-038)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-038)
- [[files/engineering/features/m0-foundations.md.md|engineering/features/m0-foundations.md]] (F-038)
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]] (F-038)
- [[files/engineering/features/m4-later.md.md|engineering/features/m4-later.md]] (F-038)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (F-086)
- [[files/engineering/reports/drafting-findings-2026-09-23.md.md|engineering/reports/drafting-findings-2026-09-23.md]] (F-086)
- [[files/engineering/reports/verification-2026-09-26.md.md|engineering/reports/verification-2026-09-26.md]] (F-038)
- [[files/engineering/reports/verification-2026-10-20-m2.md.md|engineering/reports/verification-2026-10-20-m2.md]] (F-038)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-038)
- [[files/engineering/requirements/m3-requirements.md.md|engineering/requirements/m3-requirements.md]] (F-038)
- [[files/src/app/(frontend)/api/payments/webhook/[provider]/route.ts.md|src/app/(frontend)/api/payments/webhook/[provider]/route.ts]] (F-038)
- [[files/src/app/(frontend)/payments/return/[reference]/route.ts.md|src/app/(frontend)/payments/return/[reference]/route.ts]] (F-038)
- [[files/src/collections/Payments.ts.md|src/collections/Payments.ts]] (F-038)
- [[files/src/modules/access/permissions.ts.md|src/modules/access/permissions.ts]] (F-038)
- [[files/src/modules/config/keys.ts.md|src/modules/config/keys.ts]] (F-086)
- [[files/src/modules/payments/admin/PaymentExceptionsLink.tsx.md|src/modules/payments/admin/PaymentExceptionsLink.tsx]] (F-086)
- [[files/src/modules/payments/admin/PaymentExceptionsView.tsx.md|src/modules/payments/admin/PaymentExceptionsView.tsx]] (F-086)
- [[files/src/modules/payments/admin/ResolveException.tsx.md|src/modules/payments/admin/ResolveException.tsx]] (F-086)
- [[files/src/modules/payments/exceptions.ts.md|src/modules/payments/exceptions.ts]] (F-086)
- [[files/src/payload-types.ts.md|src/payload-types.ts]] (F-086)
