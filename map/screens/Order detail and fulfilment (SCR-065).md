---
screen: "SCR-065"
surface: "Staff CMS"
route: "/admin/collections/orders/[id]"
milestone: "M2"
status: "proposed"
tags: [screen, surface/staff-cms, milestone/m2]
---
# Order detail and fulfilment

A screen of the [[surfaces/Staff CMS|Staff CMS]], route `/admin/collections/orders/[id]`, M2, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: Shop manager.

## Workflows through this screen

- [[workflows/Buyer orders from the shop (J-SHOP)|J-SHOP Buyer orders from the shop]], step J-SHOP.5: Receives the order, or the download for a digital publication
- [[workflows/Shop manager fulfils an order (J-FULFIL)|J-FULFIL Shop manager fulfils an order]], step J-FULFIL.2: The order is prepared and marked processing, then ready
- [[workflows/Shop manager fulfils an order (J-FULFIL)|J-FULFIL Shop manager fulfils an order]], step J-FULFIL.4: Handed over at pickup or dispatched, then marked fulfilled
- [[workflows/Shop manager fulfils an order (J-FULFIL)|J-FULFIL Shop manager fulfils an order]], step J-FULFIL.5: A cancellation or a refund made in the gateway is recorded

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-048, F-049, F-055.

- [[files/engineering/features.md.md|engineering/features.md]] (F-048, F-049, F-055)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-048, F-049, F-055)
- [[files/engineering/open-questions/m2.md.md|engineering/open-questions/m2.md]] (F-048, F-049, F-055)
- [[files/engineering/requirements/m2-acceptance.md.md|engineering/requirements/m2-acceptance.md]] (F-048, F-049, F-055)
- [[files/engineering/requirements/m2-requirements.md.md|engineering/requirements/m2-requirements.md]] (F-048, F-049, F-055)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-048, F-049)
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]] (F-049, F-055)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-049, F-055)
- [[files/src/modules/commerce/orders.ts.md|src/modules/commerce/orders.ts]] (F-049, F-055)
- [[files/engineering/architecture.md.md|engineering/architecture.md]] (F-055)
- [[files/engineering/reports/drafting-findings-2026-09-23.md.md|engineering/reports/drafting-findings-2026-09-23.md]] (F-055)
- [[files/src/collections/Orders.ts.md|src/collections/Orders.ts]] (F-049)
- [[files/src/modules/access/permissions.ts.md|src/modules/access/permissions.ts]] (F-049)
- [[files/src/modules/commerce/admin/ShopActions.tsx.md|src/modules/commerce/admin/ShopActions.tsx]] (F-049)
- [[files/src/modules/commerce/admin/ShopOrdersLink.tsx.md|src/modules/commerce/admin/ShopOrdersLink.tsx]] (F-048)
- [[files/src/modules/commerce/admin/ShopOrdersView.tsx.md|src/modules/commerce/admin/ShopOrdersView.tsx]] (F-049)
- [[files/src/modules/commerce/endpoints.ts.md|src/modules/commerce/endpoints.ts]] (F-049)
- [[files/src/modules/notify/templates.ts.md|src/modules/notify/templates.ts]] (F-055)
- [[files/src/modules/payments/service.ts.md|src/modules/payments/service.ts]] (F-049)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (F-049)
- [[files/tests/int/shop.int.test.ts.md|tests/int/shop.int.test.ts]] (F-049)
