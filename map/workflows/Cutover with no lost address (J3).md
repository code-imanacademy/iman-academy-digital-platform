---
workflow: "J3"
milestone: "M1"
actor: "System administrator, Owner"
critical: "yes"
status: "DECIDED"
source: "scope.md section 13; PRD v1.0 sections 6.3 and 25"
tags: [workflow, milestone/m1]
---
# J3 Cutover with no lost address

Milestone: M1. Actor: System administrator, Owner. Critical: yes. Status: DECIDED. Source: scope.md section 13; PRD v1.0 sections 6.3 and 25.

## Steps

1. **J3.1** Inventory and dispositions are loaded and reviewed. Screens: [[screens/Migration import report (SCR-056)|Migration import report]].
2. **J3.2** Content is imported and counts are reconciled. Screens: [[screens/Migration import report (SCR-056)|Migration import report]], [[screens/Content list (SCR-048)|Content list]], [[screens/Media library (SCR-052)|Media library]].
3. **J3.3** The redirect map is loaded and tested on staging. Screens: [[screens/Redirect manager (SCR-055)|Redirect manager]].
4. **J3.4** Content is accepted against the baseline templates, then the owner switches DNS. Screens: [[screens/Migration import report (SCR-056)|Migration import report]], [[screens/Home (SCR-001)|Home]], [[screens/Standard content page (SCR-002)|Standard content page]].
5. **J3.5** Post-cutover checks: old addresses redirect, nothing indexed returns 404. Screens: [[screens/Redirect manager (SCR-055)|Redirect manager]], [[screens/Page not found or gone (SCR-025)|Page not found or gone]], [[screens/Home (SCR-001)|Home]].

```mermaid
graph LR
  J3_1["J3.1"]
  J3_2["J3.2"]
  J3_3["J3.3"]
  J3_4["J3.4"]
  J3_5["J3.5"]
  J3_1 --> J3_2
  J3_2 --> J3_3
  J3_3 --> J3_4
  J3_4 --> J3_5
  SCR_056(["Migration import report"])
  SCR_048(["Content list"])
  SCR_052(["Media library"])
  SCR_055(["Redirect manager"])
  SCR_001(["Home"])
  SCR_002(["Standard content page"])
  SCR_025(["Page not found or gone"])
  J3_1 -.-> SCR_056
  J3_2 -.-> SCR_056
  J3_2 -.-> SCR_048
  J3_2 -.-> SCR_052
  J3_3 -.-> SCR_055
  J3_4 -.-> SCR_056
  J3_4 -.-> SCR_001
  J3_4 -.-> SCR_002
  J3_5 -.-> SCR_055
  J3_5 -.-> SCR_025
  J3_5 -.-> SCR_001
```

## Specified in

- [[files/engineering/features/m0-foundations.md.md|engineering/features/m0-foundations.md]]
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]]
- [[files/engineering/features/m1-site-and-content.md.md|engineering/features/m1-site-and-content.md]]
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]]
- [[files/engineering/scope.md.md|engineering/scope.md]]
- [[files/engineering/telemetry.md.md|engineering/telemetry.md]]
- [[files/engineering/test-strategy.md.md|engineering/test-strategy.md]]
