---
workflow: "J-STAFFACCESS"
milestone: "M1"
actor: "System administrator"
critical: "yes"
status: "proposed"
source: "PRD v1.0 sections 7 and 12; features/m1-platform-and-cutover.md F-021, F-022"
tags: [workflow, milestone/m1]
---
# J-STAFFACCESS Administrator onboards and offboards staff

Milestone: M1. Actor: System administrator. Critical: yes. Status: proposed. Source: PRD v1.0 sections 7 and 12; features/m1-platform-and-cutover.md F-021, F-022.

## Steps

1. **J-STAFFACCESS.1** Creates or invites a staff account. Screens: [[screens/Staff accounts (SCR-093)|Staff accounts]].
2. **J-STAFFACCESS.2** Assigns one or more roles per site. Screens: [[screens/Staff accounts (SCR-093)|Staff accounts]], [[screens/Roles and permission bundles (SCR-094)|Roles and permission bundles]], [[screens/Sites (SCR-100)|Sites]].
3. **J-STAFFACCESS.3** Staff member with a privileged role enrols MFA at first sign-in. Screens: [[screens/Staff sign-in (SCR-045)|Staff sign-in]].
4. **J-STAFFACCESS.4** Changes a role's permission bundle. Screens: [[screens/Roles and permission bundles (SCR-094)|Roles and permission bundles]].
5. **J-STAFFACCESS.5** Suspends the account on offboarding, effective on the next request. Screens: [[screens/Staff accounts (SCR-093)|Staff accounts]].
6. **J-STAFFACCESS.6** Reviews the audit entries. Screens: [[screens/Audit log (SCR-099)|Audit log]].

```mermaid
graph LR
  J_STAFFACCESS_1["J-STAFFACCESS.1"]
  J_STAFFACCESS_2["J-STAFFACCESS.2"]
  J_STAFFACCESS_3["J-STAFFACCESS.3"]
  J_STAFFACCESS_4["J-STAFFACCESS.4"]
  J_STAFFACCESS_5["J-STAFFACCESS.5"]
  J_STAFFACCESS_6["J-STAFFACCESS.6"]
  J_STAFFACCESS_1 --> J_STAFFACCESS_2
  J_STAFFACCESS_2 --> J_STAFFACCESS_3
  J_STAFFACCESS_3 --> J_STAFFACCESS_4
  J_STAFFACCESS_4 --> J_STAFFACCESS_5
  J_STAFFACCESS_5 --> J_STAFFACCESS_6
  SCR_093(["Staff accounts"])
  SCR_094(["Roles and permission bundles"])
  SCR_100(["Sites"])
  SCR_045(["Staff sign-in"])
  SCR_099(["Audit log"])
  J_STAFFACCESS_1 -.-> SCR_093
  J_STAFFACCESS_2 -.-> SCR_093
  J_STAFFACCESS_2 -.-> SCR_094
  J_STAFFACCESS_2 -.-> SCR_100
  J_STAFFACCESS_3 -.-> SCR_045
  J_STAFFACCESS_4 -.-> SCR_094
  J_STAFFACCESS_5 -.-> SCR_093
  J_STAFFACCESS_6 -.-> SCR_099
```

## Specified in

- only the screen inventory
