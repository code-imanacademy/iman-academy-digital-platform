---
workflow: "J-FULFIL"
milestone: "M2"
actor: "Shop manager"
critical: "yes"
status: "proposed"
source: "PRD v1.0 section 15; features/m2.md F-048, F-049"
tags: [workflow, milestone/m2]
---
# J-FULFIL Shop manager fulfils an order

Milestone: M2. Actor: Shop manager. Critical: yes. Status: proposed. Source: PRD v1.0 section 15; features/m2.md F-048, F-049.

## Steps

1. **J-FULFIL.1** A paid order appears in the orders list and the work queue. Screens: [[screens/Orders list (SCR-064)|Orders list]], [[screens/Staff dashboard and work queue (SCR-047)|Staff dashboard and work queue]].
2. **J-FULFIL.2** The order is prepared and marked processing, then ready. Screens: [[screens/Order detail and fulfilment (SCR-065)|Order detail and fulfilment]].
3. **J-FULFIL.3** The buyer is notified and sees the new status. Screens: [[screens/Order outcome and status (SCR-037)|Order outcome and status]].
4. **J-FULFIL.4** Handed over at pickup or dispatched, then marked fulfilled. Screens: [[screens/Order detail and fulfilment (SCR-065)|Order detail and fulfilment]].
5. **J-FULFIL.5** A cancellation or a refund made in the gateway is recorded. Screens: [[screens/Order detail and fulfilment (SCR-065)|Order detail and fulfilment]].
6. **J-FULFIL.6** Stock and sales are reviewed. Screens: [[screens/Stock adjustments (SCR-066)|Stock adjustments]], [[screens/Fundraising and shop reports (SCR-062)|Fundraising and shop reports]].

```mermaid
graph LR
  J_FULFIL_1["J-FULFIL.1"]
  J_FULFIL_2["J-FULFIL.2"]
  J_FULFIL_3["J-FULFIL.3"]
  J_FULFIL_4["J-FULFIL.4"]
  J_FULFIL_5["J-FULFIL.5"]
  J_FULFIL_6["J-FULFIL.6"]
  J_FULFIL_1 --> J_FULFIL_2
  J_FULFIL_2 --> J_FULFIL_3
  J_FULFIL_3 --> J_FULFIL_4
  J_FULFIL_4 --> J_FULFIL_5
  J_FULFIL_5 --> J_FULFIL_6
  SCR_064(["Orders list"])
  SCR_047(["Staff dashboard and work queue"])
  SCR_065(["Order detail and fulfilment"])
  SCR_037(["Order outcome and status"])
  SCR_066(["Stock adjustments"])
  SCR_062(["Fundraising and shop reports"])
  J_FULFIL_1 -.-> SCR_064
  J_FULFIL_1 -.-> SCR_047
  J_FULFIL_2 -.-> SCR_065
  J_FULFIL_3 -.-> SCR_037
  J_FULFIL_4 -.-> SCR_065
  J_FULFIL_5 -.-> SCR_065
  J_FULFIL_6 -.-> SCR_066
  J_FULFIL_6 -.-> SCR_062
```

## Specified in

- only the screen inventory
