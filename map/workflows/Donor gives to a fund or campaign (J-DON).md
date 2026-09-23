---
workflow: "J-DON"
milestone: "M2"
actor: "Donor"
critical: "yes"
status: "proposed"
source: "scope.md section 13; features/m2.md 'J-DON'; PRD v1.0 section 14"
tags: [workflow, milestone/m2]
---
# J-DON Donor gives to a fund or campaign

Milestone: M2. Actor: Donor. Critical: yes. Status: proposed. Source: scope.md section 13; features/m2.md "J-DON"; PRD v1.0 section 14.

## Steps

1. **J-DON.1** Chooses a fund or campaign. Screens: [[screens/Support Us landing (SCR-007)|Support Us landing]], [[screens/Support option page (SCR-008)|Support option page]], [[screens/Fund or campaign page (SCR-027)|Fund or campaign page]].
2. **J-DON.2** Enters the amount, donor details and privacy choice. Screens: [[screens/Donation form (SCR-028)|Donation form]], [[screens/Bank transfer pledge (SCR-030)|Bank transfer pledge]].
3. **J-DON.3** Pays through the gateway's hosted entry. Screens: [[screens/Donation form (SCR-028)|Donation form]].
4. **J-DON.4** Sees the outcome: confirmed, pending, failed or cancelled. Screens: [[screens/Donation outcome (SCR-029)|Donation outcome]].
5. **J-DON.5** Receives the acknowledgement and receipt after confirmed payment. Screens: [[screens/Donation outcome (SCR-029)|Donation outcome]], [[screens/Donation detail (SCR-059)|Donation detail]].

```mermaid
graph LR
  J_DON_1["J-DON.1"]
  J_DON_2["J-DON.2"]
  J_DON_3["J-DON.3"]
  J_DON_4["J-DON.4"]
  J_DON_5["J-DON.5"]
  J_DON_1 --> J_DON_2
  J_DON_2 --> J_DON_3
  J_DON_3 --> J_DON_4
  J_DON_4 --> J_DON_5
  SCR_007(["Support Us landing"])
  SCR_008(["Support option page"])
  SCR_027(["Fund or campaign page"])
  SCR_028(["Donation form"])
  SCR_030(["Bank transfer pledge"])
  SCR_029(["Donation outcome"])
  SCR_059(["Donation detail"])
  J_DON_1 -.-> SCR_007
  J_DON_1 -.-> SCR_008
  J_DON_1 -.-> SCR_027
  J_DON_2 -.-> SCR_028
  J_DON_2 -.-> SCR_030
  J_DON_3 -.-> SCR_028
  J_DON_4 -.-> SCR_029
  J_DON_5 -.-> SCR_029
  J_DON_5 -.-> SCR_059
```

## Specified in

- [[files/engineering/features/m2.md.md|engineering/features/m2.md]]
- [[files/engineering/open-questions/m2.md.md|engineering/open-questions/m2.md]]
- [[files/engineering/scope.md.md|engineering/scope.md]]
