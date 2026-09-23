---
workflow: "J-CAMPAIGN"
milestone: "M2"
actor: "Fundraising staff, System administrator"
critical: "yes"
status: "proposed"
source: "PRD v1.0 section 14; features/m2.md F-039"
tags: [workflow, milestone/m2]
---
# J-CAMPAIGN Fundraising staff publish a fund or campaign

Milestone: M2. Actor: Fundraising staff, System administrator. Critical: yes. Status: proposed. Source: PRD v1.0 section 14; features/m2.md F-039.

## Steps

1. **J-CAMPAIGN.1** Administrator sets up the legal entity and its receipt template. Screens: [[screens/Legal entities and receipt templates (SCR-103)|Legal entities and receipt templates]].
2. **J-CAMPAIGN.2** Staff draft the fund or campaign with story, target, dates and classification. Screens: [[screens/Fund and campaign editor (SCR-057)|Fund and campaign editor]].
3. **J-CAMPAIGN.3** The money-content approval runs. Screens: [[screens/Fund and campaign editor (SCR-057)|Fund and campaign editor]], [[screens/Version compare and review (SCR-050)|Version compare and review]], [[screens/Staff dashboard and work queue (SCR-047)|Staff dashboard and work queue]].
4. **J-CAMPAIGN.4** Published now or on a schedule, with progress shown or hidden. Screens: [[screens/Publishing schedule (SCR-051)|Publishing schedule]], [[screens/Fund or campaign page (SCR-027)|Fund or campaign page]].
5. **J-CAMPAIGN.5** Staff follow donations and progress. Screens: [[screens/Donations and donors (SCR-058)|Donations and donors]], [[screens/Fundraising and shop reports (SCR-062)|Fundraising and shop reports]].
6. **J-CAMPAIGN.6** The campaign closes or is archived. Screens: [[screens/Fund and campaign editor (SCR-057)|Fund and campaign editor]].

```mermaid
graph LR
  J_CAMPAIGN_1["J-CAMPAIGN.1"]
  J_CAMPAIGN_2["J-CAMPAIGN.2"]
  J_CAMPAIGN_3["J-CAMPAIGN.3"]
  J_CAMPAIGN_4["J-CAMPAIGN.4"]
  J_CAMPAIGN_5["J-CAMPAIGN.5"]
  J_CAMPAIGN_6["J-CAMPAIGN.6"]
  J_CAMPAIGN_1 --> J_CAMPAIGN_2
  J_CAMPAIGN_2 --> J_CAMPAIGN_3
  J_CAMPAIGN_3 --> J_CAMPAIGN_4
  J_CAMPAIGN_4 --> J_CAMPAIGN_5
  J_CAMPAIGN_5 --> J_CAMPAIGN_6
  SCR_103(["Legal entities and receipt templates"])
  SCR_057(["Fund and campaign editor"])
  SCR_050(["Version compare and review"])
  SCR_047(["Staff dashboard and work queue"])
  SCR_051(["Publishing schedule"])
  SCR_027(["Fund or campaign page"])
  SCR_058(["Donations and donors"])
  SCR_062(["Fundraising and shop reports"])
  J_CAMPAIGN_1 -.-> SCR_103
  J_CAMPAIGN_2 -.-> SCR_057
  J_CAMPAIGN_3 -.-> SCR_057
  J_CAMPAIGN_3 -.-> SCR_050
  J_CAMPAIGN_3 -.-> SCR_047
  J_CAMPAIGN_4 -.-> SCR_051
  J_CAMPAIGN_4 -.-> SCR_027
  J_CAMPAIGN_5 -.-> SCR_058
  J_CAMPAIGN_5 -.-> SCR_062
  J_CAMPAIGN_6 -.-> SCR_057
```

## Specified in

- only the screen inventory
