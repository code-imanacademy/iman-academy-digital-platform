---
screen: "SCR-066"
surface: "Staff CMS"
route: "/admin/inventory"
milestone: "M2"
status: "proposed"
tags: [screen, surface/staff-cms, milestone/m2]
---
# Stock adjustments

A screen of the [[surfaces/Staff CMS|Staff CMS]], route `/admin/inventory`, M2, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: Shop manager.

## Workflows through this screen

- [[workflows/Shop manager adds a product (J-PRODUCT)|J-PRODUCT Shop manager adds a product]], step J-PRODUCT.4: Stock is set and adjusted with a reason
- [[workflows/Shop manager fulfils an order (J-FULFIL)|J-FULFIL Shop manager fulfils an order]], step J-FULFIL.6: Stock and sales are reviewed

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-047.

- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-047)
- [[files/engineering/features.md.md|engineering/features.md]] (F-047)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-047)
- [[files/engineering/open-questions/m2.md.md|engineering/open-questions/m2.md]] (F-047)
- [[files/engineering/requirements/m2-acceptance.md.md|engineering/requirements/m2-acceptance.md]] (F-047)
- [[files/engineering/requirements/m2-requirements.md.md|engineering/requirements/m2-requirements.md]] (F-047)
- [[files/src/modules/commerce/admin/ShopActions.tsx.md|src/modules/commerce/admin/ShopActions.tsx]] (F-047)
- [[files/src/modules/commerce/admin/ShopOrdersView.tsx.md|src/modules/commerce/admin/ShopOrdersView.tsx]] (F-047)
- [[files/src/modules/commerce/endpoints.ts.md|src/modules/commerce/endpoints.ts]] (F-047)
- [[files/src/modules/commerce/orders.ts.md|src/modules/commerce/orders.ts]] (F-047)
- [[files/src/modules/commerce/stock.ts.md|src/modules/commerce/stock.ts]] (F-047)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (F-047)
