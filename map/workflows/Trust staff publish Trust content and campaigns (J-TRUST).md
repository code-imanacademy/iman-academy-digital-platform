---
workflow: "J-TRUST"
milestone: "M2"
actor: "Trust content editor, Trust supporter"
critical: "yes"
status: "proposed"
source: "PRD v1.0 sections 7, 14 and 16; features/m2.md F-044; features/m1-platform-and-cutover.md F-037"
tags: [workflow, milestone/m2]
---
# J-TRUST Trust staff publish Trust content and campaigns

Milestone: M2. Actor: Trust content editor, Trust supporter. Critical: yes. Status: proposed. Source: PRD v1.0 sections 7, 14 and 16; features/m2.md F-044; features/m1-platform-and-cutover.md F-037.

## Steps

1. **J-TRUST.1** Trust editor signs in and works only in the Trust site. Screens: [[screens/Staff sign-in (SCR-045)|Staff sign-in]], [[screens/Staff dashboard and work queue (SCR-047)|Staff dashboard and work queue]].
2. **J-TRUST.2** Drafts a Trust page or a Trust fund or campaign. Screens: [[screens/Content list (SCR-048)|Content list]], [[screens/Content editor (SCR-049)|Content editor]], [[screens/Fund and campaign editor (SCR-057)|Fund and campaign editor]].
3. **J-TRUST.3** Review and approval under the Trust site's workflow. Screens: [[screens/Content editor (SCR-049)|Content editor]], [[screens/Version compare and review (SCR-050)|Version compare and review]].
4. **J-TRUST.4** Publishes to trust.iman.academy. Screens: [[screens/Trust home (SCR-040)|Trust home]], [[screens/Trust content page (SCR-041)|Trust content page]], [[screens/Trust fund or campaign page (SCR-042)|Trust fund or campaign page]].
5. **J-TRUST.5** A supporter gives to a Trust fund. Screens: [[screens/Trust fund or campaign page (SCR-042)|Trust fund or campaign page]], [[screens/Trust donation form (SCR-043)|Trust donation form]], [[screens/Trust donation outcome (SCR-044)|Trust donation outcome]].
6. **J-TRUST.6** The receipt is issued from the Trust's legal entity and template. Screens: [[screens/Trust donation outcome (SCR-044)|Trust donation outcome]], [[screens/Donation detail (SCR-059)|Donation detail]].

```mermaid
graph LR
  J_TRUST_1["J-TRUST.1"]
  J_TRUST_2["J-TRUST.2"]
  J_TRUST_3["J-TRUST.3"]
  J_TRUST_4["J-TRUST.4"]
  J_TRUST_5["J-TRUST.5"]
  J_TRUST_6["J-TRUST.6"]
  J_TRUST_1 --> J_TRUST_2
  J_TRUST_2 --> J_TRUST_3
  J_TRUST_3 --> J_TRUST_4
  J_TRUST_4 --> J_TRUST_5
  J_TRUST_5 --> J_TRUST_6
  SCR_045(["Staff sign-in"])
  SCR_047(["Staff dashboard and work queue"])
  SCR_048(["Content list"])
  SCR_049(["Content editor"])
  SCR_057(["Fund and campaign editor"])
  SCR_050(["Version compare and review"])
  SCR_040(["Trust home"])
  SCR_041(["Trust content page"])
  SCR_042(["Trust fund or campaign page"])
  SCR_043(["Trust donation form"])
  SCR_044(["Trust donation outcome"])
  SCR_059(["Donation detail"])
  J_TRUST_1 -.-> SCR_045
  J_TRUST_1 -.-> SCR_047
  J_TRUST_2 -.-> SCR_048
  J_TRUST_2 -.-> SCR_049
  J_TRUST_2 -.-> SCR_057
  J_TRUST_3 -.-> SCR_049
  J_TRUST_3 -.-> SCR_050
  J_TRUST_4 -.-> SCR_040
  J_TRUST_4 -.-> SCR_041
  J_TRUST_4 -.-> SCR_042
  J_TRUST_5 -.-> SCR_042
  J_TRUST_5 -.-> SCR_043
  J_TRUST_5 -.-> SCR_044
  J_TRUST_6 -.-> SCR_044
  J_TRUST_6 -.-> SCR_059
```

## Specified in

- only the screen inventory
