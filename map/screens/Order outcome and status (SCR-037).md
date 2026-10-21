---
screen: "SCR-037"
surface: "Public site"
route: "/en/shop/orders/[reference]"
milestone: "M2"
status: "proposed"
tags: [screen, surface/public-site, milestone/m2]
---
# Order outcome and status

A screen of the [[surfaces/Public site|Public site]], route `/en/shop/orders/[reference]`, M2, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: Buyer.

## Workflows through this screen

- [[workflows/Buyer orders from the shop (J-SHOP)|J-SHOP Buyer orders from the shop]], step J-SHOP.4: Sees the outcome
- [[workflows/Buyer orders from the shop (J-SHOP)|J-SHOP Buyer orders from the shop]], step J-SHOP.5: Receives the order, or the download for a digital publication
- [[workflows/Shop manager fulfils an order (J-FULFIL)|J-FULFIL Shop manager fulfils an order]], step J-FULFIL.3: The buyer is notified and sees the new status

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-046, F-048, F-055.

- [[files/engineering/features.md.md|engineering/features.md]] (F-046, F-048, F-055)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-046, F-048, F-055)
- [[files/engineering/open-questions/m2.md.md|engineering/open-questions/m2.md]] (F-046, F-048, F-055)
- [[files/engineering/requirements/m2-acceptance.md.md|engineering/requirements/m2-acceptance.md]] (F-046, F-048, F-055)
- [[files/engineering/requirements/m2-requirements.md.md|engineering/requirements/m2-requirements.md]] (F-046, F-048, F-055)
- [[files/engineering/architecture.md.md|engineering/architecture.md]] (F-046, F-055)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-046, F-048)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-046, F-055)
- [[files/src/modules/notify/templates.ts.md|src/modules/notify/templates.ts]] (F-046, F-055)
- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (F-046)
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]] (F-055)
- [[files/engineering/reports/drafting-findings-2026-09-23.md.md|engineering/reports/drafting-findings-2026-09-23.md]] (F-055)
- [[files/engineering/reports/review-2026-09-23-2.md.md|engineering/reports/review-2026-09-23-2.md]] (F-046)
- [[files/src/app/(frontend)/api/checkout/route.ts.md|src/app/(frontend)/api/checkout/route.ts]] (F-046)
- [[files/src/app/(frontend)/api/shop-pay-again/route.ts.md|src/app/(frontend)/api/shop-pay-again/route.ts]] (F-046)
- [[files/src/app/(frontend)/en/shop/cart/page.tsx.md|src/app/(frontend)/en/shop/cart/page.tsx]] (F-046)
- [[files/src/app/(frontend)/en/shop/order/page.tsx.md|src/app/(frontend)/en/shop/order/page.tsx]] (F-046)
- [[files/src/collections/Orders.ts.md|src/collections/Orders.ts]] (F-046)
- [[files/src/collections/Pages.ts.md|src/collections/Pages.ts]] (F-046)
- [[files/src/components/site/Cart.tsx.md|src/components/site/Cart.tsx]] (F-046)
- [[files/src/modules/commerce/admin/ShopOrdersLink.tsx.md|src/modules/commerce/admin/ShopOrdersLink.tsx]] (F-048)
- [[files/src/modules/commerce/checkout.ts.md|src/modules/commerce/checkout.ts]] (F-046)
- [[files/src/modules/commerce/orders.ts.md|src/modules/commerce/orders.ts]] (F-055)
- [[files/src/modules/payments/purposes.ts.md|src/modules/payments/purposes.ts]] (F-046)
