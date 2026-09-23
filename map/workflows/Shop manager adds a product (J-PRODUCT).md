---
workflow: "J-PRODUCT"
milestone: "M2"
actor: "Shop manager"
critical: "no"
status: "proposed"
source: "PRD v1.0 section 15; features/m2.md F-045, F-047"
tags: [workflow, milestone/m2]
---
# J-PRODUCT Shop manager adds a product

Milestone: M2. Actor: Shop manager. Critical: no. Status: proposed. Source: PRD v1.0 section 15; features/m2.md F-045, F-047.

## Steps

1. **J-PRODUCT.1** Drafts the product with variants, price and images. Screens: [[screens/Product editor (SCR-063)|Product editor]].
2. **J-PRODUCT.2** The product passes approval. Screens: [[screens/Product editor (SCR-063)|Product editor]], [[screens/Version compare and review (SCR-050)|Version compare and review]].
3. **J-PRODUCT.3** The product is published to the shop. Screens: [[screens/Shop catalogue (SCR-033)|Shop catalogue]], [[screens/Product page (SCR-034)|Product page]].
4. **J-PRODUCT.4** Stock is set and adjusted with a reason. Screens: [[screens/Stock adjustments (SCR-066)|Stock adjustments]], [[screens/Product editor (SCR-063)|Product editor]].

```mermaid
graph LR
  J_PRODUCT_1["J-PRODUCT.1"]
  J_PRODUCT_2["J-PRODUCT.2"]
  J_PRODUCT_3["J-PRODUCT.3"]
  J_PRODUCT_4["J-PRODUCT.4"]
  J_PRODUCT_1 --> J_PRODUCT_2
  J_PRODUCT_2 --> J_PRODUCT_3
  J_PRODUCT_3 --> J_PRODUCT_4
  SCR_063(["Product editor"])
  SCR_050(["Version compare and review"])
  SCR_033(["Shop catalogue"])
  SCR_034(["Product page"])
  SCR_066(["Stock adjustments"])
  J_PRODUCT_1 -.-> SCR_063
  J_PRODUCT_2 -.-> SCR_063
  J_PRODUCT_2 -.-> SCR_050
  J_PRODUCT_3 -.-> SCR_033
  J_PRODUCT_3 -.-> SCR_034
  J_PRODUCT_4 -.-> SCR_066
  J_PRODUCT_4 -.-> SCR_063
```

## Specified in

- only the screen inventory
