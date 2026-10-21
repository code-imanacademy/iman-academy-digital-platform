---
screen: "SCR-033"
surface: "Public site"
route: "/en/shop"
milestone: "M2"
status: "proposed"
tags: [screen, surface/public-site, milestone/m2]
---
# Shop catalogue

A screen of the [[surfaces/Public site|Public site]], route `/en/shop`, M2, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: Buyer.

## Workflows through this screen

- [[workflows/Buyer orders from the shop (J-SHOP)|J-SHOP Buyer orders from the shop]], step J-SHOP.1: Browses products and publications
- [[workflows/Shop manager adds a product (J-PRODUCT)|J-PRODUCT Shop manager adds a product]], step J-PRODUCT.3: The product is published to the shop

## Replaces on the current site

- nothing (a new screen)

## Built in

- [[files/src/app/(frontend)/en/shop/page.tsx.md|src/app/(frontend)/en/shop/page.tsx]]

## Specified in

Features: F-045.

- [[files/src/app/(frontend)/api/checkout/route.ts.md|src/app/(frontend)/api/checkout/route.ts]] (names this screen)
- [[files/src/app/(frontend)/en/shop/cart/page.tsx.md|src/app/(frontend)/en/shop/cart/page.tsx]] (names this screen)
- [[files/src/components/site/Cart.tsx.md|src/components/site/Cart.tsx]] (names this screen)
- [[files/engineering/architecture.md.md|engineering/architecture.md]] (F-045)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-045)
- [[files/engineering/features.md.md|engineering/features.md]] (F-045)
- [[files/engineering/features/m1-site-and-content.md.md|engineering/features/m1-site-and-content.md]] (F-045)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-045)
- [[files/engineering/open-questions/m2.md.md|engineering/open-questions/m2.md]] (F-045)
- [[files/engineering/reports/verification-2026-09-26.md.md|engineering/reports/verification-2026-09-26.md]] (F-045)
- [[files/engineering/requirements/m0-m1.md.md|engineering/requirements/m0-m1.md]] (F-045)
- [[files/engineering/requirements/m2-acceptance.md.md|engineering/requirements/m2-acceptance.md]] (F-045)
- [[files/engineering/requirements/m2-requirements.md.md|engineering/requirements/m2-requirements.md]] (F-045)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-045)
- [[files/src/app/(frontend)/en/shop/[slug]/page.tsx.md|src/app/(frontend)/en/shop/[slug]/page.tsx]] (F-045)
- [[files/src/app/(frontend)/en/shop/page.tsx.md|src/app/(frontend)/en/shop/page.tsx]] (F-045)
- [[files/src/collections/Pages.ts.md|src/collections/Pages.ts]] (F-045)
- [[files/src/collections/Products.ts.md|src/collections/Products.ts]] (F-045)
- [[files/src/collections/Publications.ts.md|src/collections/Publications.ts]] (F-045)
- [[files/src/modules/access/permissions.ts.md|src/modules/access/permissions.ts]] (F-045)
- [[files/src/modules/cms/media.ts.md|src/modules/cms/media.ts]] (F-045)
- [[files/src/modules/cms/publications.ts.md|src/modules/cms/publications.ts]] (F-045)
- [[files/src/modules/commerce/catalogue.ts.md|src/modules/commerce/catalogue.ts]] (F-045)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (F-045)
- [[files/tests/int/shop.int.test.ts.md|tests/int/shop.int.test.ts]] (F-045)
