---
screen: "SCR-036"
surface: "Public site"
route: "/en/shop/checkout"
milestone: "M2"
status: "proposed"
tags: [screen, surface/public-site, milestone/m2]
---
# Checkout

A screen of the [[surfaces/Public site|Public site]], route `/en/shop/checkout`, M2, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: Buyer.

## Workflows through this screen

- [[workflows/Buyer orders from the shop (J-SHOP)|J-SHOP Buyer orders from the shop]], step J-SHOP.3: Chooses fulfilment, sees the final total and policy, and pays

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-046, F-038, F-050.

- [[files/engineering/features.md.md|engineering/features.md]] (F-046, F-038, F-050)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-046, F-038, F-050)
- [[files/engineering/open-questions/m2.md.md|engineering/open-questions/m2.md]] (F-046, F-038, F-050)
- [[files/engineering/requirements/m2-acceptance.md.md|engineering/requirements/m2-acceptance.md]] (F-046, F-038, F-050)
- [[files/engineering/requirements/m2-requirements.md.md|engineering/requirements/m2-requirements.md]] (F-046, F-038, F-050)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-046, F-038, F-050)
- [[files/engineering/architecture.md.md|engineering/architecture.md]] (F-046, F-038)
- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (F-046, F-038)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-046, F-038)
- [[files/engineering/features/m0-foundations.md.md|engineering/features/m0-foundations.md]] (F-038)
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]] (F-038)
- [[files/engineering/features/m4-later.md.md|engineering/features/m4-later.md]] (F-038)
- [[files/engineering/reports/review-2026-09-23-2.md.md|engineering/reports/review-2026-09-23-2.md]] (F-046)
- [[files/engineering/reports/verification-2026-09-26.md.md|engineering/reports/verification-2026-09-26.md]] (F-038)
- [[files/engineering/reports/verification-2026-10-20-m2-recheck.md.md|engineering/reports/verification-2026-10-20-m2-recheck.md]] (F-038)
- [[files/engineering/reports/verification-2026-10-20-m2.md.md|engineering/reports/verification-2026-10-20-m2.md]] (F-038)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-038)
- [[files/engineering/requirements/m3-requirements.md.md|engineering/requirements/m3-requirements.md]] (F-038)
- [[files/src/app/(frontend)/api/checkout/route.ts.md|src/app/(frontend)/api/checkout/route.ts]] (F-046)
- [[files/src/app/(frontend)/api/payments/webhook/[provider]/route.ts.md|src/app/(frontend)/api/payments/webhook/[provider]/route.ts]] (F-038)
- [[files/src/app/(frontend)/api/shop-pay-again/route.ts.md|src/app/(frontend)/api/shop-pay-again/route.ts]] (F-046)
- [[files/src/app/(frontend)/en/shop/cart/page.tsx.md|src/app/(frontend)/en/shop/cart/page.tsx]] (F-046)
- [[files/src/app/(frontend)/en/shop/order/page.tsx.md|src/app/(frontend)/en/shop/order/page.tsx]] (F-046)
- [[files/src/app/(frontend)/payments/return/[reference]/route.ts.md|src/app/(frontend)/payments/return/[reference]/route.ts]] (F-038)
- [[files/src/collections/Orders.ts.md|src/collections/Orders.ts]] (F-046)
- [[files/src/collections/Pages.ts.md|src/collections/Pages.ts]] (F-046)
- [[files/src/collections/Payments.ts.md|src/collections/Payments.ts]] (F-038)
- [[files/src/components/site/Cart.tsx.md|src/components/site/Cart.tsx]] (F-046)
- [[files/src/modules/access/permissions.ts.md|src/modules/access/permissions.ts]] (F-038)
- [[files/src/modules/commerce/checkout.ts.md|src/modules/commerce/checkout.ts]] (F-046)
- [[files/src/modules/notify/templates.ts.md|src/modules/notify/templates.ts]] (F-046)
- [[files/src/modules/payments/purposes.ts.md|src/modules/payments/purposes.ts]] (F-046)
- [[files/src/modules/payments/service.ts.md|src/modules/payments/service.ts]] (F-038)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (F-038)
- [[files/tests/int/payments.int.test.ts.md|tests/int/payments.int.test.ts]] (F-038)
