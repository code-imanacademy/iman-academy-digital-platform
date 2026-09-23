---
workflow: "J-RECOVER"
milestone: "M1"
actor: "Content contributor, System administrator"
critical: "yes"
status: "proposed"
source: "PRD v1.0 section 12; features/m1-platform-and-cutover.md F-021"
tags: [workflow, milestone/m1]
---
# J-RECOVER Staff member recovers access

Milestone: M1. Actor: Content contributor, System administrator. Critical: yes. Status: proposed. Source: PRD v1.0 section 12; features/m1-platform-and-cutover.md F-021.

## Steps

1. **J-RECOVER.1** Requests an expiring single-use password reset link. Screens: [[screens/Account recovery (SCR-046)|Account recovery]].
2. **J-RECOVER.2** Reports a lost second factor. Screens: [[screens/Account recovery (SCR-046)|Account recovery]].
3. **J-RECOVER.3** An administrator starts the MFA reset. Screens: [[screens/MFA reset approvals (SCR-095)|MFA reset approvals]].
4. **J-RECOVER.4** A second administrator approves when the role is privileged. Screens: [[screens/MFA reset approvals (SCR-095)|MFA reset approvals]].
5. **J-RECOVER.5** The staff member enrols a new factor and signs in. Screens: [[screens/Staff sign-in (SCR-045)|Staff sign-in]].

```mermaid
graph LR
  J_RECOVER_1["J-RECOVER.1"]
  J_RECOVER_2["J-RECOVER.2"]
  J_RECOVER_3["J-RECOVER.3"]
  J_RECOVER_4["J-RECOVER.4"]
  J_RECOVER_5["J-RECOVER.5"]
  J_RECOVER_1 --> J_RECOVER_2
  J_RECOVER_2 --> J_RECOVER_3
  J_RECOVER_3 --> J_RECOVER_4
  J_RECOVER_4 --> J_RECOVER_5
  SCR_046(["Account recovery"])
  SCR_095(["MFA reset approvals"])
  SCR_045(["Staff sign-in"])
  J_RECOVER_1 -.-> SCR_046
  J_RECOVER_2 -.-> SCR_046
  J_RECOVER_3 -.-> SCR_095
  J_RECOVER_4 -.-> SCR_095
  J_RECOVER_5 -.-> SCR_045
```

## Specified in

- only the screen inventory
