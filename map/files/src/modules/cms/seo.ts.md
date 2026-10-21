---
path: "src/modules/cms/seo.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 9022
lines: 240
commits: 3
first_commit: 2026-10-03
last_commit: "2026-10-20 3834d82"
---
# seo.ts

`src/modules/cms/seo.ts` in **Application**. [Open the file](../../../../../src/modules/cms/seo.ts).

## Screens and workflows

Screens: [[screens/Standard content page (SCR-002)|Standard content page]], [[screens/Story article (SCR-011)|Story article]], [[screens/Event detail (SCR-013)|Event detail]], [[screens/Page not found or gone (SCR-025)|Page not found or gone]], [[screens/Trust home (SCR-040)|Trust home]], [[screens/Content list (SCR-048)|Content list]], [[screens/Content editor (SCR-049)|Content editor]], [[screens/Navigation and site settings (SCR-053)|Navigation and site settings]], [[screens/Fund and campaign editor (SCR-057)|Fund and campaign editor]], [[screens/Sites (SCR-100)|Sites]]

## Links to

- [[files/src/modules/system/env.ts.md|src/modules/system/env.ts]] (import, line 7)

## Linked from

- [[files/src/app/(frontend)/en/news-and-stories/events/[slug]/page.tsx.md|src/app/(frontend)/en/news-and-stories/events/[slug]/page.tsx]] (import, line 21)
- [[files/src/app/(frontend)/en/news-and-stories/publications/[slug]/page.tsx.md|src/app/(frontend)/en/news-and-stories/publications/[slug]/page.tsx]] (import, line 20)
- [[files/src/app/(frontend)/en/shop/[slug]/page.tsx.md|src/app/(frontend)/en/shop/[slug]/page.tsx]] (import, line 13)
- [[files/src/app/(frontend)/en/support-us/give/[slug]/page.tsx.md|src/app/(frontend)/en/support-us/give/[slug]/page.tsx]] (import, line 14)
- [[files/src/app/robots.ts.md|src/app/robots.ts]] (import, line 9)
- [[files/src/app/sitemap.ts.md|src/app/sitemap.ts]] (import, line 8)
- [[files/src/components/site/JsonLd.tsx.md|src/components/site/JsonLd.tsx]] (import, line 4)
- [[files/src/components/site/StoryListing.tsx.md|src/components/site/StoryListing.tsx]] (import, line 8)
- [[files/src/modules/cms/events.ts.md|src/modules/cms/events.ts]] (import, line 11)
- [[files/src/modules/cms/publications.ts.md|src/modules/cms/publications.ts]] (import, line 10)
- [[files/src/modules/cms/search.ts.md|src/modules/cms/search.ts]] (import, line 15)
- [[files/src/modules/cms/sitemap.ts.md|src/modules/cms/sitemap.ts]] (import, line 7)
- [[files/src/modules/migration/wordpress/yoast.ts.md|src/modules/migration/wordpress/yoast.ts]] (import, line 9)
- [[files/src/modules/payments/service.ts.md|src/modules/payments/service.ts]] (import, line 36)
- [[files/src/scripts/seo-check.ts.md|src/scripts/seo-check.ts]] (import, line 14)

## Packages imported

- [[packages/next|next]]

## Changes

- 2026-10-20 [[changes/2026-10|3834d82]] feat(m2): the payment service with a development gateway, and one-time donations with receipts (F-038 to F-041, D-098, A-067 to A-069) (+5 -3)
- 2026-10-03 [[changes/2026-10|8652c60]] fix(m1): F-030 review findings: a 404 carries no canonical; site-scoped check (+2 -1)
- 2026-10-03 [[changes/2026-10|b6bf72d]] feat(m1): F-030 slice 1, search engines: canonical, previews, structured data, sitemap (A-049) (+236 -0)
