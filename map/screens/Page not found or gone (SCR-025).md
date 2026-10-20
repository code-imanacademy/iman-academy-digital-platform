---
screen: "SCR-025"
surface: "Public site"
route: "not-found (404 and 410)"
milestone: "M1"
status: "proposed"
tags: [screen, surface/public-site, milestone/m1]
---
# Page not found or gone

A screen of the [[surfaces/Public site|Public site]], route `not-found (404 and 410)`, M1, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: Public visitor.

## Workflows through this screen

- [[workflows/Prospective parent discovers and enquires (J1)|J1 Prospective parent discovers and enquires]], step J1.1: Arrives from search or a link, including an old WordPress address that redirects
- [[workflows/Cutover with no lost address (J3)|J3 Cutover with no lost address]], step J3.5: Post-cutover checks: old addresses redirect, nothing indexed returns 404

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-031, F-030.

- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (names this screen) (F-031, F-030)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (names this screen) (F-031, F-030)
- [[files/engineering/features/m1-site-and-content.md.md|engineering/features/m1-site-and-content.md]] (names this screen) (F-031, F-030)
- [[files/engineering/reports/verification-2026-09-28.md.md|engineering/reports/verification-2026-09-28.md]] (names this screen) (F-031, F-030)
- [[files/engineering/reports/verification-2026-09-30.md.md|engineering/reports/verification-2026-09-30.md]] (names this screen) (F-031)
- [[files/src/app/(frontend)/not-found.tsx.md|src/app/(frontend)/not-found.tsx]] (names this screen) (F-031)
- [[files/src/proxy.ts.md|src/proxy.ts]] (names this screen) (F-031)
- [[files/src/modules/cms/public-context.ts.md|src/modules/cms/public-context.ts]] (names this screen)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-031, F-030)
- [[files/engineering/features.md.md|engineering/features.md]] (F-031, F-030)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (F-031, F-030)
- [[files/engineering/requirements/m0-m1.md.md|engineering/requirements/m0-m1.md]] (F-031, F-030)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-031, F-030)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-031)
- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (F-031)
- [[files/engineering/open-questions/m0-m1.md.md|engineering/open-questions/m0-m1.md]] (F-030)
- [[files/engineering/reports/verification-2026-10-01.md.md|engineering/reports/verification-2026-10-01.md]] (F-031)
- [[files/engineering/reports/verification-2026-10-03.md.md|engineering/reports/verification-2026-10-03.md]] (F-030)
- [[files/engineering/reports/verification-2026-10-04.md.md|engineering/reports/verification-2026-10-04.md]] (F-030)
- [[files/engineering/reports/verification-2026-10-14.md.md|engineering/reports/verification-2026-10-14.md]] (F-031)
- [[files/engineering/reports/verification-2026-10-20-m2-recheck.md.md|engineering/reports/verification-2026-10-20-m2-recheck.md]] (F-030)
- [[files/engineering/reports/verification-2026-10-20.md.md|engineering/reports/verification-2026-10-20.md]] (F-030)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-031)
- [[files/next.config.ts.md|next.config.ts]] (F-030)
- [[files/src/app/(frontend)/en/news-and-stories/category/[slug]/page.tsx.md|src/app/(frontend)/en/news-and-stories/category/[slug]/page.tsx]] (F-030)
- [[files/src/app/(frontend)/en/news-and-stories/stories/[slug]/page.tsx.md|src/app/(frontend)/en/news-and-stories/stories/[slug]/page.tsx]] (F-030)
- [[files/src/app/(frontend)/en/news-and-stories/tag/[slug]/page.tsx.md|src/app/(frontend)/en/news-and-stories/tag/[slug]/page.tsx]] (F-030)
- [[files/src/app/robots.ts.md|src/app/robots.ts]] (F-030)
- [[files/src/app/sitemap.ts.md|src/app/sitemap.ts]] (F-030)
- [[files/src/collections/Redirects.ts.md|src/collections/Redirects.ts]] (F-031)
- [[files/src/components/site/JsonLd.tsx.md|src/components/site/JsonLd.tsx]] (F-030)
- [[files/src/components/site/StoryListing.tsx.md|src/components/site/StoryListing.tsx]] (F-030)
- [[files/src/migrations/20260930_065303_redirects.ts.md|src/migrations/20260930_065303_redirects.ts]] (F-031)
- [[files/src/modules/cms/events.ts.md|src/modules/cms/events.ts]] (F-030)
- [[files/src/modules/cms/publications.ts.md|src/modules/cms/publications.ts]] (F-030)
- [[files/src/modules/cms/redirect-check.test.ts.md|src/modules/cms/redirect-check.test.ts]] (F-031)
- [[files/src/modules/cms/redirect-check.ts.md|src/modules/cms/redirect-check.ts]] (F-031)
- [[files/src/modules/cms/redirect-lookup.ts.md|src/modules/cms/redirect-lookup.ts]] (F-031)
- [[files/src/modules/cms/redirect-rules.test.ts.md|src/modules/cms/redirect-rules.test.ts]] (F-031)
- [[files/src/modules/cms/redirect-rules.ts.md|src/modules/cms/redirect-rules.ts]] (F-031)
- [[files/src/modules/cms/seo-check.test.ts.md|src/modules/cms/seo-check.test.ts]] (F-030)
- [[files/src/modules/cms/seo-check.ts.md|src/modules/cms/seo-check.ts]] (F-030)
- [[files/src/modules/cms/seo.test.ts.md|src/modules/cms/seo.test.ts]] (F-030)
- [[files/src/modules/cms/seo.ts.md|src/modules/cms/seo.ts]] (F-030)
- [[files/src/modules/cms/site-settings.ts.md|src/modules/cms/site-settings.ts]] (F-031)
- [[files/src/modules/cms/sitemap.ts.md|src/modules/cms/sitemap.ts]] (F-030)
- [[files/src/modules/config/keys.ts.md|src/modules/config/keys.ts]] (F-031)
- [[files/src/modules/migration/wordpress/yoast.test.ts.md|src/modules/migration/wordpress/yoast.test.ts]] (F-030)
- [[files/src/modules/migration/wordpress/yoast.ts.md|src/modules/migration/wordpress/yoast.ts]] (F-030)
- [[files/src/payload-types.ts.md|src/payload-types.ts]] (F-031)
- [[files/src/scripts/redirect-check.ts.md|src/scripts/redirect-check.ts]] (F-031)
- [[files/src/scripts/redirects-load.ts.md|src/scripts/redirects-load.ts]] (F-031)
- [[files/src/scripts/seo-check.ts.md|src/scripts/seo-check.ts]] (F-030)
- [[files/tests/int/redirects.int.test.ts.md|tests/int/redirects.int.test.ts]] (F-031)
- [[files/tests/int/sitemap.int.test.ts.md|tests/int/sitemap.int.test.ts]] (F-030)
- [[files/tests/int/wp-import.int.test.ts.md|tests/int/wp-import.int.test.ts]] (F-030)
