---
workflow: "J-RECON"
milestone: "M2"
actor: "Finance staff, Fundraising staff"
critical: "yes"
status: "proposed"
source: "PRD v1.0 sections 14, 17 and 19; features/m2.md F-086, F-053, F-042"
tags: [workflow, milestone/m2]
---
# J-RECON Finance staff reconcile donations and payments

Milestone: M2. Actor: Finance staff, Fundraising staff. Critical: yes. Status: proposed. Source: PRD v1.0 sections 14, 17 and 19; features/m2.md F-086, F-053, F-042.

## Steps

1. **J-RECON.1** Opens the payment exceptions view. Screens: [[screens/Payment exceptions (SCR-060)|Payment exceptions]].
2. **J-RECON.2** Investigates a pending, failed, mismatched or rejected-webhook item, which is resolved only by gateway verification. Screens: [[screens/Payment exceptions (SCR-060)|Payment exceptions]], [[screens/Donation detail (SCR-059)|Donation detail]].
3. **J-RECON.3** Verifies bank-transfer evidence, if the owner keeps bank transfers. Screens: [[screens/Donation detail (SCR-059)|Donation detail]].
4. **J-RECON.4** Reissues a receipt where needed, with history kept. Screens: [[screens/Donation detail (SCR-059)|Donation detail]].
5. **J-RECON.5** Exports the settlement file for one legal entity and period. Screens: [[screens/Settlement export (SCR-061)|Settlement export]].
6. **J-RECON.6** Compares totals by period, entity and fund. Screens: [[screens/Fundraising and shop reports (SCR-062)|Fundraising and shop reports]].

```mermaid
graph LR
  J_RECON_1["J-RECON.1"]
  J_RECON_2["J-RECON.2"]
  J_RECON_3["J-RECON.3"]
  J_RECON_4["J-RECON.4"]
  J_RECON_5["J-RECON.5"]
  J_RECON_6["J-RECON.6"]
  J_RECON_1 --> J_RECON_2
  J_RECON_2 --> J_RECON_3
  J_RECON_3 --> J_RECON_4
  J_RECON_4 --> J_RECON_5
  J_RECON_5 --> J_RECON_6
  SCR_060(["Payment exceptions"])
  SCR_059(["Donation detail"])
  SCR_061(["Settlement export"])
  SCR_062(["Fundraising and shop reports"])
  J_RECON_1 -.-> SCR_060
  J_RECON_2 -.-> SCR_060
  J_RECON_2 -.-> SCR_059
  J_RECON_3 -.-> SCR_059
  J_RECON_4 -.-> SCR_059
  J_RECON_5 -.-> SCR_061
  J_RECON_6 -.-> SCR_062
```

## Specified in

- only the screen inventory
