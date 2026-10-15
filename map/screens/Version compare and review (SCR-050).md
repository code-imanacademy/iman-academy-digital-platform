---
screen: "SCR-050"
surface: "Staff CMS"
route: "/admin/collections/[collection]/[id]/versions"
milestone: "M1"
status: "proposed"
tags: [screen, surface/staff-cms, milestone/m1]
---
# Version compare and review

A screen of the [[surfaces/Staff CMS|Staff CMS]], route `/admin/collections/[collection]/[id]/versions`, M1, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: Content reviewer, Content publisher.

## Workflows through this screen

- [[workflows/Staff publish through the workflow (J2)|J2 Staff publish through the workflow]], step J2.3: Reviewer compares versions, then returns with comments or approves
- [[workflows/Trust staff publish Trust content and campaigns (J-TRUST)|J-TRUST Trust staff publish Trust content and campaigns]], step J-TRUST.3: Review and approval under the Trust site's workflow
- [[workflows/Fundraising staff publish a fund or campaign (J-CAMPAIGN)|J-CAMPAIGN Fundraising staff publish a fund or campaign]], step J-CAMPAIGN.3: The money-content approval runs
- [[workflows/Shop manager adds a product (J-PRODUCT)|J-PRODUCT Shop manager adds a product]], step J-PRODUCT.2: The product passes approval

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-024, F-027.

- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (F-024, F-027)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-024, F-027)
- [[files/engineering/features.md.md|engineering/features.md]] (F-024, F-027)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (F-024, F-027)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-024, F-027)
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]] (F-024, F-027)
- [[files/engineering/reports/verification-2026-09-26.md.md|engineering/reports/verification-2026-09-26.md]] (F-024, F-027)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-024, F-027)
- [[files/engineering/requirements/m0-m1.md.md|engineering/requirements/m0-m1.md]] (F-024, F-027)
- [[files/engineering/requirements/m2-requirements.md.md|engineering/requirements/m2-requirements.md]] (F-024, F-027)
- [[files/engineering/requirements/m3-requirements.md.md|engineering/requirements/m3-requirements.md]] (F-024, F-027)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-024, F-027)
- [[files/engineering/features/cross-cutting.md.md|engineering/features/cross-cutting.md]] (F-027)
- [[files/engineering/features/m1-site-and-content.md.md|engineering/features/m1-site-and-content.md]] (F-024)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (F-027)
- [[files/engineering/reports/verification-2026-09-28.md.md|engineering/reports/verification-2026-09-28.md]] (F-027)
- [[files/engineering/telemetry.md.md|engineering/telemetry.md]] (F-027)
- [[files/src/collections/AuditEvents.ts.md|src/collections/AuditEvents.ts]] (F-027)
- [[files/src/collections/Documents.ts.md|src/collections/Documents.ts]] (F-024)
- [[files/src/collections/Events.ts.md|src/collections/Events.ts]] (F-024)
- [[files/src/collections/Pages.ts.md|src/collections/Pages.ts]] (F-024)
- [[files/src/collections/People.ts.md|src/collections/People.ts]] (F-024)
- [[files/src/collections/Publications.ts.md|src/collections/Publications.ts]] (F-024)
- [[files/src/collections/Stories.ts.md|src/collections/Stories.ts]] (F-024)
- [[files/src/collections/Testimonials.ts.md|src/collections/Testimonials.ts]] (F-024)
- [[files/src/collections/WorkflowEvents.ts.md|src/collections/WorkflowEvents.ts]] (F-024)
- [[files/src/collections/Workflows.ts.md|src/collections/Workflows.ts]] (F-024)
- [[files/src/modules/audit/audit.ts.md|src/modules/audit/audit.ts]] (F-027)
- [[files/src/modules/cms/preview.ts.md|src/modules/cms/preview.ts]] (F-024)
- [[files/src/modules/identity/accounts.ts.md|src/modules/identity/accounts.ts]] (F-027)
- [[files/src/modules/identity/auth.ts.md|src/modules/identity/auth.ts]] (F-027)
- [[files/src/modules/identity/sign-in-audit.test.ts.md|src/modules/identity/sign-in-audit.test.ts]] (F-027)
- [[files/src/modules/identity/sign-in-audit.ts.md|src/modules/identity/sign-in-audit.ts]] (F-027)
- [[files/src/modules/workflow/admin/WorkflowPanel.tsx.md|src/modules/workflow/admin/WorkflowPanel.tsx]] (F-024)
- [[files/src/modules/workflow/collection.ts.md|src/modules/workflow/collection.ts]] (F-024)
- [[files/src/modules/workflow/engine.test.ts.md|src/modules/workflow/engine.test.ts]] (F-024)
- [[files/src/modules/workflow/engine.ts.md|src/modules/workflow/engine.ts]] (F-024)
- [[files/src/modules/workflow/service.ts.md|src/modules/workflow/service.ts]] (F-024)
- [[files/tests/int/access.int.test.ts.md|tests/int/access.int.test.ts]] (F-027)
- [[files/tests/int/identity.int.test.ts.md|tests/int/identity.int.test.ts]] (F-027)
- [[files/tests/int/notifications.int.test.ts.md|tests/int/notifications.int.test.ts]] (F-024)
- [[files/tests/int/preview.int.test.ts.md|tests/int/preview.int.test.ts]] (F-024)
- [[files/tests/int/schedule.int.test.ts.md|tests/int/schedule.int.test.ts]] (F-024)
- [[files/tests/int/workflow.int.test.ts.md|tests/int/workflow.int.test.ts]] (F-024)
