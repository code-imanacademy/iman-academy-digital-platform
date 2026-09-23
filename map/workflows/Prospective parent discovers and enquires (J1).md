---
workflow: "J1"
milestone: "M1"
actor: "Prospective parent"
critical: "yes"
status: "DECIDED"
source: "scope.md section 13; PRD v1.0 section 6.3"
tags: [workflow, milestone/m1]
---
# J1 Prospective parent discovers and enquires

Milestone: M1. Actor: Prospective parent. Critical: yes. Status: DECIDED. Source: scope.md section 13; PRD v1.0 section 6.3.

## Steps

1. **J1.1** Arrives from search or a link, including an old WordPress address that redirects. Screens: [[screens/Home (SCR-001)|Home]], [[screens/Standard content page (SCR-002)|Standard content page]], [[screens/Programme page (SCR-004)|Programme page]], [[screens/Story article (SCR-011)|Story article]], [[screens/Page not found or gone (SCR-025)|Page not found or gone]].
2. **J1.2** Reads programmes and stories. Screens: [[screens/Section landing page (SCR-006)|Section landing page]], [[screens/Programme page (SCR-004)|Programme page]], [[screens/Student Life pathway page (SCR-005)|Student Life pathway page]], [[screens/News and stories index (SCR-009)|News and stories index]], [[screens/Story collection page (SCR-010)|Story collection page]], [[screens/Story article (SCR-011)|Story article]], [[screens/Events listing (SCR-012)|Events listing]], [[screens/Event detail (SCR-013)|Event detail]], [[screens/Testimonials (SCR-014)|Testimonials]], [[screens/Publications catalogue (SCR-015)|Publications catalogue]], [[screens/Publication detail (SCR-016)|Publication detail]], [[screens/Gallery index (SCR-017)|Gallery index]], [[screens/Gallery album (SCR-018)|Gallery album]], [[screens/People listing (SCR-019)|People listing]], [[screens/Person profile (SCR-020)|Person profile]].
3. **J1.3** Reads admissions steps and documents. Screens: [[screens/Admissions information page (SCR-003)|Admissions information page]], [[screens/Documents and downloads (SCR-021)|Documents and downloads]].
4. **J1.4** Submits the enquiry and gets a confirmation, and staff receive it. Screens: [[screens/Contact and enquiry (SCR-022)|Contact and enquiry]], [[screens/Legal and policy page (SCR-023)|Legal and policy page]], [[screens/Enquiry inbox (SCR-054)|Enquiry inbox]], [[screens/Staff dashboard and work queue (SCR-047)|Staff dashboard and work queue]].

```mermaid
graph LR
  J1_1["J1.1"]
  J1_2["J1.2"]
  J1_3["J1.3"]
  J1_4["J1.4"]
  J1_1 --> J1_2
  J1_2 --> J1_3
  J1_3 --> J1_4
  SCR_001(["Home"])
  SCR_002(["Standard content page"])
  SCR_004(["Programme page"])
  SCR_011(["Story article"])
  SCR_025(["Page not found or gone"])
  SCR_006(["Section landing page"])
  SCR_005(["Student Life pathway page"])
  SCR_009(["News and stories index"])
  SCR_010(["Story collection page"])
  SCR_012(["Events listing"])
  SCR_013(["Event detail"])
  SCR_014(["Testimonials"])
  SCR_015(["Publications catalogue"])
  SCR_016(["Publication detail"])
  SCR_017(["Gallery index"])
  SCR_018(["Gallery album"])
  SCR_019(["People listing"])
  SCR_020(["Person profile"])
  SCR_003(["Admissions information page"])
  SCR_021(["Documents and downloads"])
  SCR_022(["Contact and enquiry"])
  SCR_023(["Legal and policy page"])
  SCR_054(["Enquiry inbox"])
  SCR_047(["Staff dashboard and work queue"])
  J1_1 -.-> SCR_001
  J1_1 -.-> SCR_002
  J1_1 -.-> SCR_004
  J1_1 -.-> SCR_011
  J1_1 -.-> SCR_025
  J1_2 -.-> SCR_006
  J1_2 -.-> SCR_004
  J1_2 -.-> SCR_005
  J1_2 -.-> SCR_009
  J1_2 -.-> SCR_010
  J1_2 -.-> SCR_011
  J1_2 -.-> SCR_012
  J1_2 -.-> SCR_013
  J1_2 -.-> SCR_014
  J1_2 -.-> SCR_015
  J1_2 -.-> SCR_016
  J1_2 -.-> SCR_017
  J1_2 -.-> SCR_018
  J1_2 -.-> SCR_019
  J1_2 -.-> SCR_020
  J1_3 -.-> SCR_003
  J1_3 -.-> SCR_021
  J1_4 -.-> SCR_022
  J1_4 -.-> SCR_023
  J1_4 -.-> SCR_054
  J1_4 -.-> SCR_047
```

## Specified in

- [[files/engineering/analytics.md.md|engineering/analytics.md]]
- [[files/engineering/features/m0-foundations.md.md|engineering/features/m0-foundations.md]]
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]]
- [[files/engineering/features/m1-site-and-content.md.md|engineering/features/m1-site-and-content.md]]
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]]
- [[files/engineering/requirements/m0-m1.md.md|engineering/requirements/m0-m1.md]]
- [[files/engineering/scope.md.md|engineering/scope.md]]
- [[files/engineering/telemetry.md.md|engineering/telemetry.md]]
- [[files/engineering/test-strategy.md.md|engineering/test-strategy.md]]
- [[files/tools/project-map/README.md.md|tools/project-map/README.md]]
