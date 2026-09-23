---
workflow: "J-ADMSTAFF"
milestone: "M3"
actor: "Admissions reviewer, Admissions assessor, Admissions approver, Admissions administrator"
critical: "yes"
status: "DECIDED"
source: "features/m3.md 'Journeys used in the records'; PRD v1.0 section 13"
tags: [workflow, milestone/m3]
---
# J-ADMSTAFF Admissions staff review, assess and decide

Milestone: M3. Actor: Admissions reviewer, Admissions assessor, Admissions approver, Admissions administrator. Critical: yes. Status: DECIDED. Source: features/m3.md "Journeys used in the records"; PRD v1.0 section 13.

## Steps

1. **J-ADMSTAFF.1** Admissions staff see the queue and next action. Screens: [[screens/Admissions queue (SCR-068)|Admissions queue]], [[screens/Orientation registrations (SCR-076)|Orientation registrations]].
2. **J-ADMSTAFF.2** Reviewer reviews completeness and documents. Screens: [[screens/Application review (SCR-069)|Application review]].
3. **J-ADMSTAFF.3** Assessor schedules and records assessment. Screens: [[screens/Assessment scheduling (SCR-070)|Assessment scheduling]], [[screens/Assessment scorecard (SCR-071)|Assessment scorecard]].
4. **J-ADMSTAFF.4** Approver records decision or offer. Screens: [[screens/Decision and offer (SCR-072)|Decision and offer]].
5. **J-ADMSTAFF.5** Staff manage capacity and wait pool. Screens: [[screens/Capacity and wait pool (SCR-073)|Capacity and wait pool]], [[screens/Admissions calendar (SCR-106)|Admissions calendar]].
6. **J-ADMSTAFF.6** Staff complete the enrolment transition. Screens: [[screens/Enrolment transition (SCR-074)|Enrolment transition]].
7. **J-ADMSTAFF.7** Authorised administrators change form, checklist, workflow and policy configuration. Screens: [[screens/Application form designer (SCR-104)|Application form designer]], [[screens/Document checklist rules (SCR-105)|Document checklist rules]], [[screens/Workflow definitions (SCR-098)|Workflow definitions]], [[screens/Configuration (SCR-096)|Configuration]], [[screens/Admissions calendar (SCR-106)|Admissions calendar]].

```mermaid
graph LR
  J_ADMSTAFF_1["J-ADMSTAFF.1"]
  J_ADMSTAFF_2["J-ADMSTAFF.2"]
  J_ADMSTAFF_3["J-ADMSTAFF.3"]
  J_ADMSTAFF_4["J-ADMSTAFF.4"]
  J_ADMSTAFF_5["J-ADMSTAFF.5"]
  J_ADMSTAFF_6["J-ADMSTAFF.6"]
  J_ADMSTAFF_7["J-ADMSTAFF.7"]
  J_ADMSTAFF_1 --> J_ADMSTAFF_2
  J_ADMSTAFF_2 --> J_ADMSTAFF_3
  J_ADMSTAFF_3 --> J_ADMSTAFF_4
  J_ADMSTAFF_4 --> J_ADMSTAFF_5
  J_ADMSTAFF_5 --> J_ADMSTAFF_6
  J_ADMSTAFF_6 --> J_ADMSTAFF_7
  SCR_068(["Admissions queue"])
  SCR_076(["Orientation registrations"])
  SCR_069(["Application review"])
  SCR_070(["Assessment scheduling"])
  SCR_071(["Assessment scorecard"])
  SCR_072(["Decision and offer"])
  SCR_073(["Capacity and wait pool"])
  SCR_106(["Admissions calendar"])
  SCR_074(["Enrolment transition"])
  SCR_104(["Application form designer"])
  SCR_105(["Document checklist rules"])
  SCR_098(["Workflow definitions"])
  SCR_096(["Configuration"])
  J_ADMSTAFF_1 -.-> SCR_068
  J_ADMSTAFF_1 -.-> SCR_076
  J_ADMSTAFF_2 -.-> SCR_069
  J_ADMSTAFF_3 -.-> SCR_070
  J_ADMSTAFF_3 -.-> SCR_071
  J_ADMSTAFF_4 -.-> SCR_072
  J_ADMSTAFF_5 -.-> SCR_073
  J_ADMSTAFF_5 -.-> SCR_106
  J_ADMSTAFF_6 -.-> SCR_074
  J_ADMSTAFF_7 -.-> SCR_104
  J_ADMSTAFF_7 -.-> SCR_105
  J_ADMSTAFF_7 -.-> SCR_098
  J_ADMSTAFF_7 -.-> SCR_096
  J_ADMSTAFF_7 -.-> SCR_106
```

## Specified in

- [[files/engineering/features/m3.md.md|engineering/features/m3.md]]
- [[files/engineering/scope.md.md|engineering/scope.md]]
