---
screen: "SCR-057"
surface: "Staff CMS"
route: "/admin/collections/campaigns/[id]"
milestone: "M2"
status: "proposed"
tags: [screen, surface/staff-cms, milestone/m2]
---
# Fund and campaign editor

A screen of the [[surfaces/Staff CMS|Staff CMS]], route `/admin/collections/campaigns/[id]`, M2, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: Fundraising staff, Trust content editor.

## Workflows through this screen

- [[workflows/Trust staff publish Trust content and campaigns (J-TRUST)|J-TRUST Trust staff publish Trust content and campaigns]], step J-TRUST.2: Drafts a Trust page or a Trust fund or campaign
- [[workflows/Fundraising staff publish a fund or campaign (J-CAMPAIGN)|J-CAMPAIGN Fundraising staff publish a fund or campaign]], step J-CAMPAIGN.2: Staff draft the fund or campaign with story, target, dates and classification
- [[workflows/Fundraising staff publish a fund or campaign (J-CAMPAIGN)|J-CAMPAIGN Fundraising staff publish a fund or campaign]], step J-CAMPAIGN.3: The money-content approval runs
- [[workflows/Fundraising staff publish a fund or campaign (J-CAMPAIGN)|J-CAMPAIGN Fundraising staff publish a fund or campaign]], step J-CAMPAIGN.6: The campaign closes or is archived

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-039, F-024, F-037.

- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (F-039, F-024, F-037)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-039, F-024, F-037)
- [[files/engineering/features.md.md|engineering/features.md]] (F-039, F-024, F-037)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-039, F-024, F-037)
- [[files/engineering/requirements/m2-requirements.md.md|engineering/requirements/m2-requirements.md]] (F-039, F-024, F-037)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-039, F-024, F-037)
- [[files/engineering/architecture.md.md|engineering/architecture.md]] (F-039, F-037)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (F-024, F-037)
- [[files/engineering/features/m1-site-and-content.md.md|engineering/features/m1-site-and-content.md]] (F-024, F-037)
- [[files/engineering/open-questions/m2.md.md|engineering/open-questions/m2.md]] (F-039, F-037)
- [[files/engineering/requirements/m0-m1.md.md|engineering/requirements/m0-m1.md]] (F-024, F-037)
- [[files/engineering/requirements/m2-acceptance.md.md|engineering/requirements/m2-acceptance.md]] (F-039, F-037)
- [[files/src/collections/Pages.ts.md|src/collections/Pages.ts]] (F-039, F-024)
- [[files/engineering/features/m0-foundations.md.md|engineering/features/m0-foundations.md]] (F-039)
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]] (F-024)
- [[files/engineering/flags.md.md|engineering/flags.md]] (F-037)
- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (F-037)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (F-037)
- [[files/engineering/reports/verification-2026-09-26.md.md|engineering/reports/verification-2026-09-26.md]] (F-024)
- [[files/engineering/reports/verification-2026-10-20.md.md|engineering/reports/verification-2026-10-20.md]] (F-037)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-024)
- [[files/engineering/requirements/m3-requirements.md.md|engineering/requirements/m3-requirements.md]] (F-024)
- [[files/engineering/test-strategy.md.md|engineering/test-strategy.md]] (F-037)
- [[files/src/app/(frontend)/en/support-us/give/[slug]/page.tsx.md|src/app/(frontend)/en/support-us/give/[slug]/page.tsx]] (F-039)
- [[files/src/collections/Documents.ts.md|src/collections/Documents.ts]] (F-024)
- [[files/src/collections/Events.ts.md|src/collections/Events.ts]] (F-024)
- [[files/src/collections/Funds.ts.md|src/collections/Funds.ts]] (F-039)
- [[files/src/collections/People.ts.md|src/collections/People.ts]] (F-024)
- [[files/src/collections/Publications.ts.md|src/collections/Publications.ts]] (F-024)
- [[files/src/collections/SiteSettings.ts.md|src/collections/SiteSettings.ts]] (F-037)
- [[files/src/collections/Stories.ts.md|src/collections/Stories.ts]] (F-024)
- [[files/src/collections/Testimonials.ts.md|src/collections/Testimonials.ts]] (F-024)
- [[files/src/collections/WorkflowEvents.ts.md|src/collections/WorkflowEvents.ts]] (F-024)
- [[files/src/collections/Workflows.ts.md|src/collections/Workflows.ts]] (F-024)
- [[files/src/components/site/donate.tsx.md|src/components/site/donate.tsx]] (F-039)
- [[files/src/modules/access/permissions.ts.md|src/modules/access/permissions.ts]] (F-039)
- [[files/src/modules/cms/preview.ts.md|src/modules/cms/preview.ts]] (F-024)
- [[files/src/modules/cms/seo.test.ts.md|src/modules/cms/seo.test.ts]] (F-037)
- [[files/src/modules/cms/seo.ts.md|src/modules/cms/seo.ts]] (F-037)
- [[files/src/modules/cms/site-settings.ts.md|src/modules/cms/site-settings.ts]] (F-037)
- [[files/src/modules/fundraising/funds.ts.md|src/modules/fundraising/funds.ts]] (F-039)
- [[files/src/modules/workflow/admin/WorkflowPanel.tsx.md|src/modules/workflow/admin/WorkflowPanel.tsx]] (F-024)
- [[files/src/modules/workflow/collection.ts.md|src/modules/workflow/collection.ts]] (F-024)
- [[files/src/modules/workflow/engine.test.ts.md|src/modules/workflow/engine.test.ts]] (F-024)
- [[files/src/modules/workflow/engine.ts.md|src/modules/workflow/engine.ts]] (F-024)
- [[files/src/modules/workflow/service.ts.md|src/modules/workflow/service.ts]] (F-024)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (F-039)
- [[files/src/scripts/site-domain.ts.md|src/scripts/site-domain.ts]] (F-037)
- [[files/tests/int/fundraising.int.test.ts.md|tests/int/fundraising.int.test.ts]] (F-039)
- [[files/tests/int/notifications.int.test.ts.md|tests/int/notifications.int.test.ts]] (F-024)
- [[files/tests/int/preview.int.test.ts.md|tests/int/preview.int.test.ts]] (F-024)
- [[files/tests/int/schedule.int.test.ts.md|tests/int/schedule.int.test.ts]] (F-024)
- [[files/tests/int/trust-site.int.test.ts.md|tests/int/trust-site.int.test.ts]] (F-037)
- [[files/tests/int/workflow.int.test.ts.md|tests/int/workflow.int.test.ts]] (F-024)
