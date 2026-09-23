---
workflow: "J-SHOP"
milestone: "M2"
actor: "Buyer"
critical: "yes"
status: "proposed"
source: "scope.md section 13; features/m2.md 'J-SHOP'; PRD v1.0 section 15"
tags: [workflow, milestone/m2]
---
# J-SHOP Buyer orders from the shop

Milestone: M2. Actor: Buyer. Critical: yes. Status: proposed. Source: scope.md section 13; features/m2.md "J-SHOP"; PRD v1.0 section 15.

## Steps

1. **J-SHOP.1** Browses products and publications. Screens: [[screens/Shop catalogue (SCR-033)|Shop catalogue]], [[screens/Product page (SCR-034)|Product page]], [[screens/Publication detail (SCR-016)|Publication detail]].
2. **J-SHOP.2** Adds items and variants to the cart. Screens: [[screens/Cart (SCR-035)|Cart]].
3. **J-SHOP.3** Chooses fulfilment, sees the final total and policy, and pays. Screens: [[screens/Checkout (SCR-036)|Checkout]].
4. **J-SHOP.4** Sees the outcome. Screens: [[screens/Order outcome and status (SCR-037)|Order outcome and status]].
5. **J-SHOP.5** Receives the order, or the download for a digital publication. Screens: [[screens/Order outcome and status (SCR-037)|Order outcome and status]], [[screens/Digital download (SCR-038)|Digital download]], [[screens/Order detail and fulfilment (SCR-065)|Order detail and fulfilment]].

```mermaid
graph LR
  J_SHOP_1["J-SHOP.1"]
  J_SHOP_2["J-SHOP.2"]
  J_SHOP_3["J-SHOP.3"]
  J_SHOP_4["J-SHOP.4"]
  J_SHOP_5["J-SHOP.5"]
  J_SHOP_1 --> J_SHOP_2
  J_SHOP_2 --> J_SHOP_3
  J_SHOP_3 --> J_SHOP_4
  J_SHOP_4 --> J_SHOP_5
  SCR_033(["Shop catalogue"])
  SCR_034(["Product page"])
  SCR_016(["Publication detail"])
  SCR_035(["Cart"])
  SCR_036(["Checkout"])
  SCR_037(["Order outcome and status"])
  SCR_038(["Digital download"])
  SCR_065(["Order detail and fulfilment"])
  J_SHOP_1 -.-> SCR_033
  J_SHOP_1 -.-> SCR_034
  J_SHOP_1 -.-> SCR_016
  J_SHOP_2 -.-> SCR_035
  J_SHOP_3 -.-> SCR_036
  J_SHOP_4 -.-> SCR_037
  J_SHOP_5 -.-> SCR_037
  J_SHOP_5 -.-> SCR_038
  J_SHOP_5 -.-> SCR_065
```

## Specified in

- [[files/engineering/features/m2.md.md|engineering/features/m2.md]]
- [[files/engineering/open-questions/m2.md.md|engineering/open-questions/m2.md]]
- [[files/engineering/scope.md.md|engineering/scope.md]]
