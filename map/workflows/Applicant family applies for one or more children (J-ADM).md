---
workflow: "J-ADM"
milestone: "M3"
actor: "Applicant parent or guardian"
critical: "yes"
status: "DECIDED"
source: "features/m3.md 'Journeys used in the records'; PRD v1.0 section 13"
tags: [workflow, milestone/m3]
---
# J-ADM Applicant family applies for one or more children

Milestone: M3. Actor: Applicant parent or guardian. Critical: yes. Status: DECIDED. Source: features/m3.md "Journeys used in the records"; PRD v1.0 section 13.

## Steps

1. **J-ADM.1** Parent or guardian creates or signs into an account. Screens: [[screens/Family sign-in and registration (SCR-077)|Family sign-in and registration]].
2. **J-ADM.2** Parent creates a household profile and adds one or more children. Screens: [[screens/Family home (SCR-078)|Family home]], [[screens/Household profile and guardians (SCR-079)|Household profile and guardians]], [[screens/Child details (SCR-081)|Child details]].
3. **J-ADM.3** Shared parent details and eligible shared documents are reused. Screens: [[screens/Household profile and guardians (SCR-079)|Household profile and guardians]], [[screens/Document checklist and upload (SCR-084)|Document checklist and upload]].
4. **J-ADM.4** Parent starts an application per child and selects academic year and grade or year group. Screens: [[screens/Start application (SCR-082)|Start application]].
5. **J-ADM.5** Optional enquiry or orientation registration. Screens: [[screens/Enquiry and orientation registration (SCR-039)|Enquiry and orientation registration]].
6. **J-ADM.6** Configured step-by-step form and dynamic document checklist. Screens: [[screens/Application form step (SCR-083)|Application form step]], [[screens/Document checklist and upload (SCR-084)|Document checklist and upload]].
7. **J-ADM.7** Save and return later. Screens: [[screens/Application form step (SCR-083)|Application form step]], [[screens/Family home (SCR-078)|Family home]].
8. **J-ADM.8** Sign electronically and submit. Screens: [[screens/Declaration and signature (SCR-085)|Declaration and signature]].
9. **J-ADM.9** Application fee handling. Screens: [[screens/Application fee payment (SCR-086)|Application fee payment]].
10. **J-ADM.10** Staff completeness and document review. Screens: [[screens/Admissions queue (SCR-068)|Admissions queue]], [[screens/Application review (SCR-069)|Application review]].
11. **J-ADM.11** Remediation: flag and request information or a new upload. Screens: [[screens/Application review (SCR-069)|Application review]], [[screens/Application status and requests (SCR-087)|Application status and requests]], [[screens/Document checklist and upload (SCR-084)|Document checklist and upload]].
12. **J-ADM.12** Configured review, assessment and decision stages. Screens: [[screens/Application review (SCR-069)|Application review]], [[screens/Assessment scheduling (SCR-070)|Assessment scheduling]], [[screens/Assessment scorecard (SCR-071)|Assessment scorecard]], [[screens/Decision and offer (SCR-072)|Decision and offer]], [[screens/Assessment booking (SCR-088)|Assessment booking]].
13. **J-ADM.13** Parent sees simplified statuses. Screens: [[screens/Application status and requests (SCR-087)|Application status and requests]], [[screens/Family home (SCR-078)|Family home]].
14. **J-ADM.14** Offer or other decision issued. Screens: [[screens/Decision and offer (SCR-072)|Decision and offer]], [[screens/Offer and response (SCR-089)|Offer and response]].
15. **J-ADM.15** Final application PDF generated when complete and accepted. Screens: [[screens/Application review (SCR-069)|Application review]].
16. **J-ADM.16** Successful applicant converted to an enrolled student record. Screens: [[screens/Enrolment transition (SCR-074)|Enrolment transition]], [[screens/Consent forms (SCR-090)|Consent forms]].

```mermaid
graph LR
  J_ADM_1["J-ADM.1"]
  J_ADM_2["J-ADM.2"]
  J_ADM_3["J-ADM.3"]
  J_ADM_4["J-ADM.4"]
  J_ADM_5["J-ADM.5"]
  J_ADM_6["J-ADM.6"]
  J_ADM_7["J-ADM.7"]
  J_ADM_8["J-ADM.8"]
  J_ADM_9["J-ADM.9"]
  J_ADM_10["J-ADM.10"]
  J_ADM_11["J-ADM.11"]
  J_ADM_12["J-ADM.12"]
  J_ADM_13["J-ADM.13"]
  J_ADM_14["J-ADM.14"]
  J_ADM_15["J-ADM.15"]
  J_ADM_16["J-ADM.16"]
  J_ADM_1 --> J_ADM_2
  J_ADM_2 --> J_ADM_3
  J_ADM_3 --> J_ADM_4
  J_ADM_4 --> J_ADM_5
  J_ADM_5 --> J_ADM_6
  J_ADM_6 --> J_ADM_7
  J_ADM_7 --> J_ADM_8
  J_ADM_8 --> J_ADM_9
  J_ADM_9 --> J_ADM_10
  J_ADM_10 --> J_ADM_11
  J_ADM_11 --> J_ADM_12
  J_ADM_12 --> J_ADM_13
  J_ADM_13 --> J_ADM_14
  J_ADM_14 --> J_ADM_15
  J_ADM_15 --> J_ADM_16
  SCR_077(["Family sign-in and registration"])
  SCR_078(["Family home"])
  SCR_079(["Household profile and guardians"])
  SCR_081(["Child details"])
  SCR_084(["Document checklist and upload"])
  SCR_082(["Start application"])
  SCR_039(["Enquiry and orientation registration"])
  SCR_083(["Application form step"])
  SCR_085(["Declaration and signature"])
  SCR_086(["Application fee payment"])
  SCR_068(["Admissions queue"])
  SCR_069(["Application review"])
  SCR_087(["Application status and requests"])
  SCR_070(["Assessment scheduling"])
  SCR_071(["Assessment scorecard"])
  SCR_072(["Decision and offer"])
  SCR_088(["Assessment booking"])
  SCR_089(["Offer and response"])
  SCR_074(["Enrolment transition"])
  SCR_090(["Consent forms"])
  J_ADM_1 -.-> SCR_077
  J_ADM_2 -.-> SCR_078
  J_ADM_2 -.-> SCR_079
  J_ADM_2 -.-> SCR_081
  J_ADM_3 -.-> SCR_079
  J_ADM_3 -.-> SCR_084
  J_ADM_4 -.-> SCR_082
  J_ADM_5 -.-> SCR_039
  J_ADM_6 -.-> SCR_083
  J_ADM_6 -.-> SCR_084
  J_ADM_7 -.-> SCR_083
  J_ADM_7 -.-> SCR_078
  J_ADM_8 -.-> SCR_085
  J_ADM_9 -.-> SCR_086
  J_ADM_10 -.-> SCR_068
  J_ADM_10 -.-> SCR_069
  J_ADM_11 -.-> SCR_069
  J_ADM_11 -.-> SCR_087
  J_ADM_11 -.-> SCR_084
  J_ADM_12 -.-> SCR_069
  J_ADM_12 -.-> SCR_070
  J_ADM_12 -.-> SCR_071
  J_ADM_12 -.-> SCR_072
  J_ADM_12 -.-> SCR_088
  J_ADM_13 -.-> SCR_087
  J_ADM_13 -.-> SCR_078
  J_ADM_14 -.-> SCR_072
  J_ADM_14 -.-> SCR_089
  J_ADM_15 -.-> SCR_069
  J_ADM_16 -.-> SCR_074
  J_ADM_16 -.-> SCR_090
```

## Specified in

- [[files/engineering/features/m3.md.md|engineering/features/m3.md]]
- [[files/engineering/scope.md.md|engineering/scope.md]]
- [[files/tools/project-map/README.md.md|tools/project-map/README.md]]
