---
screen: "SCR-001"
surface: "Public site"
route: "/"
milestone: "M1"
status: "DECIDED"
tags: [screen, surface/public-site, milestone/m1]
---
# Home

A screen of the [[surfaces/Public site|Public site]], route `/`, M1, DECIDED. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: Public visitor, Prospective parent.

## Workflows through this screen

- [[workflows/Prospective parent discovers and enquires (J1)|J1 Prospective parent discovers and enquires]], step J1.1: Arrives from search or a link, including an old WordPress address that redirects
- [[workflows/Staff publish through the workflow (J2)|J2 Staff publish through the workflow]], step J2.4: Publisher publishes now or on a schedule, and the page appears on the site
- [[workflows/Cutover with no lost address (J3)|J3 Cutover with no lost address]], step J3.4: Content is accepted against the baseline templates, then the owner switches DNS
- [[workflows/Cutover with no lost address (J3)|J3 Cutover with no lost address]], step J3.5: Post-cutover checks: old addresses redirect, nothing indexed returns 404

## Replaces on the current site

- `/`

## Built in

- no route file yet

## Specified in

Features: F-008, F-009, F-010, F-011, F-012.

- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-008, F-009, F-010, F-011, F-012)
- [[files/engineering/features.md.md|engineering/features.md]] (F-008, F-009, F-010, F-011, F-012)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (F-008, F-009, F-010, F-011, F-012)
- [[files/engineering/features/m1-site-and-content.md.md|engineering/features/m1-site-and-content.md]] (F-008, F-009, F-010, F-011, F-012)
- [[files/engineering/requirements/m0-m1.md.md|engineering/requirements/m0-m1.md]] (F-008, F-009, F-010, F-011, F-012)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-008, F-009, F-010, F-011, F-012)
- [[files/src/components/site/site.test.tsx.md|src/components/site/site.test.tsx]] (F-008, F-010, F-011, F-012)
- [[files/src/modules/cms/blocks.ts.md|src/modules/cms/blocks.ts]] (F-008, F-010, F-011, F-012)
- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (F-009, F-010, F-012)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-008, F-009, F-010)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (F-009, F-011, F-012)
- [[files/engineering/reports/verification-2026-09-28.md.md|engineering/reports/verification-2026-09-28.md]] (F-009, F-010, F-012)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-008, F-009, F-010)
- [[files/src/components/site/blocks.tsx.md|src/components/site/blocks.tsx]] (F-008, F-010, F-011)
- [[files/src/modules/cms/public-context.ts.md|src/modules/cms/public-context.ts]] (F-009, F-010, F-012)
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]] (F-008, F-009)
- [[files/engineering/open-questions/m0-m1.md.md|engineering/open-questions/m0-m1.md]] (F-008, F-009)
- [[files/engineering/reports/verification-2026-09-26.md.md|engineering/reports/verification-2026-09-26.md]] (F-008, F-010)
- [[files/src/app/(frontend)/[[...slug]]/page.tsx.md|src/app/(frontend)/[[...slug]]/page.tsx]] (F-010, F-011)
- [[files/src/collections/Pages.ts.md|src/collections/Pages.ts]] (F-010, F-011)
- [[files/src/components/site/site-shell.test.tsx.md|src/components/site/site-shell.test.tsx]] (F-009, F-012)
- [[files/src/components/site/SiteChrome.tsx.md|src/components/site/SiteChrome.tsx]] (F-008, F-009)
- [[files/src/modules/cms/href.ts.md|src/modules/cms/href.ts]] (F-009, F-010)
- [[files/src/modules/cms/site-settings.ts.md|src/modules/cms/site-settings.ts]] (F-009, F-012)
- [[files/engineering/dependencies.md.md|engineering/dependencies.md]] (F-008)
- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (F-010)
- [[files/engineering/reports/verification-2026-10-03.md.md|engineering/reports/verification-2026-10-03.md]] (F-012)
- [[files/engineering/reports/verification-2026-10-06.md.md|engineering/reports/verification-2026-10-06.md]] (F-011)
- [[files/engineering/reports/verification-2026-10-14.md.md|engineering/reports/verification-2026-10-14.md]] (F-008)
- [[files/src/app/(frontend)/en/news-and-stories/category/[slug]/page.tsx.md|src/app/(frontend)/en/news-and-stories/category/[slug]/page.tsx]] (F-012)
- [[files/src/app/(frontend)/en/news-and-stories/stories/[slug]/page.tsx.md|src/app/(frontend)/en/news-and-stories/stories/[slug]/page.tsx]] (F-012)
- [[files/src/app/(frontend)/en/news-and-stories/tag/[slug]/page.tsx.md|src/app/(frontend)/en/news-and-stories/tag/[slug]/page.tsx]] (F-012)
- [[files/src/app/(frontend)/layout.tsx.md|src/app/(frontend)/layout.tsx]] (F-008)
- [[files/src/app/(frontend)/staff/ui.tsx.md|src/app/(frontend)/staff/ui.tsx]] (F-008)
- [[files/src/collections/SiteSettings.ts.md|src/collections/SiteSettings.ts]] (F-009)
- [[files/src/collections/Stories.ts.md|src/collections/Stories.ts]] (F-012)
- [[files/src/collections/StoryTaxonomies.ts.md|src/collections/StoryTaxonomies.ts]] (F-012)
- [[files/src/components/site/programmes.tsx.md|src/components/site/programmes.tsx]] (F-011)
- [[files/src/components/site/SiteNavigation.tsx.md|src/components/site/SiteNavigation.tsx]] (F-009)
- [[files/src/components/site/stories.test.tsx.md|src/components/site/stories.test.tsx]] (F-012)
- [[files/src/components/site/stories.tsx.md|src/components/site/stories.tsx]] (F-012)
- [[files/src/components/site/StoryListing.tsx.md|src/components/site/StoryListing.tsx]] (F-012)
- [[files/src/migrations/20260927_073722_site_settings.ts.md|src/migrations/20260927_073722_site_settings.ts]] (F-009)
- [[files/src/migrations/20260928_071551_stories.ts.md|src/migrations/20260928_071551_stories.ts]] (F-012)
- [[files/src/modules/cms/media.ts.md|src/modules/cms/media.ts]] (F-011)
- [[files/src/modules/cms/programmes.test.tsx.md|src/modules/cms/programmes.test.tsx]] (F-011)
- [[files/src/modules/cms/programmes.ts.md|src/modules/cms/programmes.ts]] (F-011)
- [[files/src/modules/cms/stories.ts.md|src/modules/cms/stories.ts]] (F-012)
- [[files/src/modules/migration/wordpress/load-plan.ts.md|src/modules/migration/wordpress/load-plan.ts]] (F-011)
- [[files/src/modules/migration/wordpress/load.ts.md|src/modules/migration/wordpress/load.ts]] (F-011)
- [[files/src/modules/workflow/collection.ts.md|src/modules/workflow/collection.ts]] (F-012)
- [[files/tests/browser/accessibility.spec.ts.md|tests/browser/accessibility.spec.ts]] (F-008)
- [[files/tests/int/programmes.int.test.ts.md|tests/int/programmes.int.test.ts]] (F-011)
- [[files/tests/int/site-settings.int.test.ts.md|tests/int/site-settings.int.test.ts]] (F-009)
- [[files/tests/int/stories.int.test.ts.md|tests/int/stories.int.test.ts]] (F-012)
- [[files/tests/int/workflow.int.test.ts.md|tests/int/workflow.int.test.ts]] (F-010)
