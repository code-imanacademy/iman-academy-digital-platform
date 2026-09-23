---
workflow: "J-GUARDIAN"
milestone: "M3"
actor: "Applicant parent or guardian, Additional guardian, Admissions reviewer"
critical: "yes"
status: "proposed"
source: "PRD v1.0 section 12; features/m3.md F-057"
tags: [workflow, milestone/m3]
---
# J-GUARDIAN Parent invites a guardian and sets sharing

Milestone: M3. Actor: Applicant parent or guardian, Additional guardian, Admissions reviewer. Critical: yes. Status: proposed. Source: PRD v1.0 section 12; features/m3.md F-057.

## Steps

1. **J-GUARDIAN.1** The parent invites another guardian. Screens: [[screens/Household profile and guardians (SCR-079)|Household profile and guardians]].
2. **J-GUARDIAN.2** The guardian accepts and creates their own login. Screens: [[screens/Guardian invitation (SCR-080)|Guardian invitation]], [[screens/Family sign-in and registration (SCR-077)|Family sign-in and registration]].
3. **J-GUARDIAN.3** The parent sets sharing by information category. Screens: [[screens/Household profile and guardians (SCR-079)|Household profile and guardians]].
4. **J-GUARDIAN.4** Staff record a documented restriction. Screens: [[screens/Household record and guardian restrictions (SCR-075)|Household record and guardian restrictions]].
5. **J-GUARDIAN.5** The guardian sees the linked child within their rights. Screens: [[screens/Family home (SCR-078)|Family home]], [[screens/Application status and requests (SCR-087)|Application status and requests]].

```mermaid
graph LR
  J_GUARDIAN_1["J-GUARDIAN.1"]
  J_GUARDIAN_2["J-GUARDIAN.2"]
  J_GUARDIAN_3["J-GUARDIAN.3"]
  J_GUARDIAN_4["J-GUARDIAN.4"]
  J_GUARDIAN_5["J-GUARDIAN.5"]
  J_GUARDIAN_1 --> J_GUARDIAN_2
  J_GUARDIAN_2 --> J_GUARDIAN_3
  J_GUARDIAN_3 --> J_GUARDIAN_4
  J_GUARDIAN_4 --> J_GUARDIAN_5
  SCR_079(["Household profile and guardians"])
  SCR_080(["Guardian invitation"])
  SCR_077(["Family sign-in and registration"])
  SCR_075(["Household record and guardian restrictions"])
  SCR_078(["Family home"])
  SCR_087(["Application status and requests"])
  J_GUARDIAN_1 -.-> SCR_079
  J_GUARDIAN_2 -.-> SCR_080
  J_GUARDIAN_2 -.-> SCR_077
  J_GUARDIAN_3 -.-> SCR_079
  J_GUARDIAN_4 -.-> SCR_075
  J_GUARDIAN_5 -.-> SCR_078
  J_GUARDIAN_5 -.-> SCR_087
```

## Specified in

- only the screen inventory
