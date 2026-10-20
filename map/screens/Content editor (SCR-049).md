---
screen: "SCR-049"
surface: "Staff CMS"
route: "/admin/collections/[collection]/[id]"
milestone: "M1"
status: "DECIDED"
tags: [screen, surface/staff-cms, milestone/m1]
---
# Content editor

A screen of the [[surfaces/Staff CMS|Staff CMS]], route `/admin/collections/[collection]/[id]`, M1, DECIDED. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: Content contributor, Content reviewer, Content publisher, Trust content editor.

## Workflows through this screen

- [[workflows/Staff publish through the workflow (J2)|J2 Staff publish through the workflow]], step J2.2: Drafts content from blocks and media, then submits it for review
- [[workflows/Staff publish through the workflow (J2)|J2 Staff publish through the workflow]], step J2.3: Reviewer compares versions, then returns with comments or approves
- [[workflows/Staff publish through the workflow (J2)|J2 Staff publish through the workflow]], step J2.4: Publisher publishes now or on a schedule, and the page appears on the site
- [[workflows/Trust staff publish Trust content and campaigns (J-TRUST)|J-TRUST Trust staff publish Trust content and campaigns]], step J-TRUST.2: Drafts a Trust page or a Trust fund or campaign
- [[workflows/Trust staff publish Trust content and campaigns (J-TRUST)|J-TRUST Trust staff publish Trust content and campaigns]], step J-TRUST.3: Review and approval under the Trust site's workflow
- [[workflows/Student image consent is recorded and honoured (J-CONSENT)|J-CONSENT Student image consent is recorded and honoured]], step J-CONSENT.2: Galleries and testimonials publish only cleared items

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-010, F-019, F-024, F-025, F-030, F-015, F-016.

- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-010, F-019, F-024, F-025, F-030, F-015, F-016)
- [[files/engineering/features.md.md|engineering/features.md]] (F-010, F-019, F-024, F-025, F-030, F-015, F-016)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (F-010, F-019, F-024, F-025, F-030, F-015, F-016)
- [[files/engineering/features/m1-site-and-content.md.md|engineering/features/m1-site-and-content.md]] (F-010, F-019, F-024, F-025, F-030, F-015, F-016)
- [[files/engineering/requirements/m0-m1.md.md|engineering/requirements/m0-m1.md]] (F-010, F-019, F-024, F-025, F-030, F-015, F-016)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-010, F-019, F-024, F-025, F-030, F-015, F-016)
- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (F-010, F-019, F-024, F-025, F-030, F-016)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-010, F-019, F-024, F-025, F-016)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (F-019, F-025, F-030, F-015)
- [[files/src/modules/cms/blocks.ts.md|src/modules/cms/blocks.ts]] (F-010, F-019, F-015, F-016)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-010, F-024, F-025)
- [[files/engineering/open-questions/m0-m1.md.md|engineering/open-questions/m0-m1.md]] (F-019, F-030, F-015)
- [[files/engineering/reports/verification-2026-09-26.md.md|engineering/reports/verification-2026-09-26.md]] (F-010, F-024, F-016)
- [[files/src/collections/Pages.ts.md|src/collections/Pages.ts]] (F-010, F-024, F-025)
- [[files/src/components/site/site.test.tsx.md|src/components/site/site.test.tsx]] (F-010, F-019, F-015)
- [[files/src/modules/workflow/service.ts.md|src/modules/workflow/service.ts]] (F-024, F-025, F-015)
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]] (F-024, F-016)
- [[files/engineering/reports/review-2026-09-23-2.md.md|engineering/reports/review-2026-09-23-2.md]] (F-015, F-016)
- [[files/engineering/reports/verification-2026-09-28.md.md|engineering/reports/verification-2026-09-28.md]] (F-010, F-030)
- [[files/engineering/requirements/m3-requirements.md.md|engineering/requirements/m3-requirements.md]] (F-024, F-016)
- [[files/src/collections/Events.ts.md|src/collections/Events.ts]] (F-024, F-025)
- [[files/src/collections/Stories.ts.md|src/collections/Stories.ts]] (F-024, F-025)
- [[files/src/collections/Testimonials.ts.md|src/collections/Testimonials.ts]] (F-024, F-015)
- [[files/src/components/site/blocks.tsx.md|src/components/site/blocks.tsx]] (F-010, F-015)
- [[files/src/modules/workflow/admin/WorkflowPanel.tsx.md|src/modules/workflow/admin/WorkflowPanel.tsx]] (F-024, F-025)
- [[files/src/modules/workflow/collection.ts.md|src/modules/workflow/collection.ts]] (F-024, F-025)
- [[files/tests/int/schedule.int.test.ts.md|tests/int/schedule.int.test.ts]] (F-024, F-025)
- [[files/tests/int/workflow.int.test.ts.md|tests/int/workflow.int.test.ts]] (F-010, F-024)
- [[files/engineering/architecture.md.md|engineering/architecture.md]] (F-016)
- [[files/engineering/dependencies.md.md|engineering/dependencies.md]] (F-019)
- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (F-010)
- [[files/engineering/open-questions/m3.md.md|engineering/open-questions/m3.md]] (F-016)
- [[files/engineering/reports/verification-2026-09-27.md.md|engineering/reports/verification-2026-09-27.md]] (F-025)
- [[files/engineering/reports/verification-2026-10-03.md.md|engineering/reports/verification-2026-10-03.md]] (F-030)
- [[files/engineering/reports/verification-2026-10-04.md.md|engineering/reports/verification-2026-10-04.md]] (F-030)
- [[files/engineering/reports/verification-2026-10-06.md.md|engineering/reports/verification-2026-10-06.md]] (F-019)
- [[files/engineering/reports/verification-2026-10-14.md.md|engineering/reports/verification-2026-10-14.md]] (F-019)
- [[files/engineering/reports/verification-2026-10-15.md.md|engineering/reports/verification-2026-10-15.md]] (F-015)
- [[files/engineering/reports/verification-2026-10-20-m2-recheck.md.md|engineering/reports/verification-2026-10-20-m2-recheck.md]] (F-030)
- [[files/engineering/reports/verification-2026-10-20.md.md|engineering/reports/verification-2026-10-20.md]] (F-030)
- [[files/engineering/requirements/m2-acceptance.md.md|engineering/requirements/m2-acceptance.md]] (F-025)
- [[files/engineering/requirements/m2-requirements.md.md|engineering/requirements/m2-requirements.md]] (F-024)
- [[files/engineering/requirements/m3-acceptance.md.md|engineering/requirements/m3-acceptance.md]] (F-016)
- [[files/next.config.ts.md|next.config.ts]] (F-030)
- [[files/src/app/(frontend)/[[...slug]]/page.tsx.md|src/app/(frontend)/[[...slug]]/page.tsx]] (F-010)
- [[files/src/app/(frontend)/en/news-and-stories/category/[slug]/page.tsx.md|src/app/(frontend)/en/news-and-stories/category/[slug]/page.tsx]] (F-030)
- [[files/src/app/(frontend)/en/news-and-stories/stories/[slug]/page.tsx.md|src/app/(frontend)/en/news-and-stories/stories/[slug]/page.tsx]] (F-030)
- [[files/src/app/(frontend)/en/news-and-stories/tag/[slug]/page.tsx.md|src/app/(frontend)/en/news-and-stories/tag/[slug]/page.tsx]] (F-030)
- [[files/src/app/(frontend)/globals.css.md|src/app/(frontend)/globals.css]] (F-019)
- [[files/src/app/robots.ts.md|src/app/robots.ts]] (F-030)
- [[files/src/app/sitemap.ts.md|src/app/sitemap.ts]] (F-030)
- [[files/src/collections/Documents.ts.md|src/collections/Documents.ts]] (F-024)
- [[files/src/collections/People.ts.md|src/collections/People.ts]] (F-024)
- [[files/src/collections/Publications.ts.md|src/collections/Publications.ts]] (F-024)
- [[files/src/collections/PublishSchedules.ts.md|src/collections/PublishSchedules.ts]] (F-025)
- [[files/src/collections/WorkflowEvents.ts.md|src/collections/WorkflowEvents.ts]] (F-024)
- [[files/src/collections/Workflows.ts.md|src/collections/Workflows.ts]] (F-024)
- [[files/src/components/site/arabic.test.tsx.md|src/components/site/arabic.test.tsx]] (F-019)
- [[files/src/components/site/JsonLd.tsx.md|src/components/site/JsonLd.tsx]] (F-030)
- [[files/src/components/site/StoryListing.tsx.md|src/components/site/StoryListing.tsx]] (F-030)
- [[files/src/components/site/testimonials.tsx.md|src/components/site/testimonials.tsx]] (F-015)
- [[files/src/migrations/20260927_033247_publish_schedules.ts.md|src/migrations/20260927_033247_publish_schedules.ts]] (F-025)
- [[files/src/modules/cms/events.ts.md|src/modules/cms/events.ts]] (F-030)
- [[files/src/modules/cms/href.ts.md|src/modules/cms/href.ts]] (F-010)
- [[files/src/modules/cms/preview.ts.md|src/modules/cms/preview.ts]] (F-024)
- [[files/src/modules/cms/public-context.ts.md|src/modules/cms/public-context.ts]] (F-010)
- [[files/src/modules/cms/publications.ts.md|src/modules/cms/publications.ts]] (F-030)
- [[files/src/modules/cms/seo-check.test.ts.md|src/modules/cms/seo-check.test.ts]] (F-030)
- [[files/src/modules/cms/seo-check.ts.md|src/modules/cms/seo-check.ts]] (F-030)
- [[files/src/modules/cms/seo.test.ts.md|src/modules/cms/seo.test.ts]] (F-030)
- [[files/src/modules/cms/seo.ts.md|src/modules/cms/seo.ts]] (F-030)
- [[files/src/modules/cms/sitemap.ts.md|src/modules/cms/sitemap.ts]] (F-030)
- [[files/src/modules/cms/testimonials.test.tsx.md|src/modules/cms/testimonials.test.tsx]] (F-015)
- [[files/src/modules/cms/testimonials.ts.md|src/modules/cms/testimonials.ts]] (F-015)
- [[files/src/modules/migration/wordpress/yoast.test.ts.md|src/modules/migration/wordpress/yoast.test.ts]] (F-030)
- [[files/src/modules/migration/wordpress/yoast.ts.md|src/modules/migration/wordpress/yoast.ts]] (F-030)
- [[files/src/modules/workflow/admin/WorkQueue.tsx.md|src/modules/workflow/admin/WorkQueue.tsx]] (F-025)
- [[files/src/modules/workflow/engine.test.ts.md|src/modules/workflow/engine.test.ts]] (F-024)
- [[files/src/modules/workflow/engine.ts.md|src/modules/workflow/engine.ts]] (F-024)
- [[files/src/modules/workflow/schedule.test.ts.md|src/modules/workflow/schedule.test.ts]] (F-025)
- [[files/src/modules/workflow/schedule.ts.md|src/modules/workflow/schedule.ts]] (F-025)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (F-025)
- [[files/src/scripts/seo-check.ts.md|src/scripts/seo-check.ts]] (F-030)
- [[files/src/scripts/worker.ts.md|src/scripts/worker.ts]] (F-025)
- [[files/tests/browser/arabic.spec.ts.md|tests/browser/arabic.spec.ts]] (F-019)
- [[files/tests/int/notifications.int.test.ts.md|tests/int/notifications.int.test.ts]] (F-024)
- [[files/tests/int/preview.int.test.ts.md|tests/int/preview.int.test.ts]] (F-024)
- [[files/tests/int/programmes.int.test.ts.md|tests/int/programmes.int.test.ts]] (F-019)
- [[files/tests/int/sitemap.int.test.ts.md|tests/int/sitemap.int.test.ts]] (F-030)
- [[files/tests/int/stories.int.test.ts.md|tests/int/stories.int.test.ts]] (F-025)
- [[files/tests/int/testimonials.int.test.ts.md|tests/int/testimonials.int.test.ts]] (F-015)
- [[files/tests/int/wp-import.int.test.ts.md|tests/int/wp-import.int.test.ts]] (F-030)
