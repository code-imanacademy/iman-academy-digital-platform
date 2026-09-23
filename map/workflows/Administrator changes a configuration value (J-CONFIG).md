---
workflow: "J-CONFIG"
milestone: "M1"
actor: "System administrator"
critical: "yes"
status: "proposed"
source: "PRD v1.0 sections 5.3 and 22; features/m1-platform-and-cutover.md F-023"
tags: [workflow, milestone/m1]
---
# J-CONFIG Administrator changes a configuration value

Milestone: M1. Actor: System administrator. Critical: yes. Status: proposed. Source: PRD v1.0 sections 5.3 and 22; features/m1-platform-and-cutover.md F-023.

## Steps

1. **J-CONFIG.1** Signs in with MFA. Screens: [[screens/Staff sign-in (SCR-045)|Staff sign-in]].
2. **J-CONFIG.2** Opens the value and reads its effect and current effective value. Screens: [[screens/Configuration (SCR-096)|Configuration]].
3. **J-CONFIG.3** Edits the value, a workflow definition, a site setting or a template, with an effective date and scope. Screens: [[screens/Configuration (SCR-096)|Configuration]], [[screens/Workflow definitions (SCR-098)|Workflow definitions]], [[screens/Sites (SCR-100)|Sites]], [[screens/Notification templates and outbox (SCR-101)|Notification templates and outbox]].
4. **J-CONFIG.4** A high-impact change waits as pending. Screens: [[screens/Pending configuration approvals (SCR-097)|Pending configuration approvals]].
5. **J-CONFIG.5** A second administrator approves or rejects it. Screens: [[screens/Pending configuration approvals (SCR-097)|Pending configuration approvals]].
6. **J-CONFIG.6** The change is visible in the audit log. Screens: [[screens/Audit log (SCR-099)|Audit log]].

```mermaid
graph LR
  J_CONFIG_1["J-CONFIG.1"]
  J_CONFIG_2["J-CONFIG.2"]
  J_CONFIG_3["J-CONFIG.3"]
  J_CONFIG_4["J-CONFIG.4"]
  J_CONFIG_5["J-CONFIG.5"]
  J_CONFIG_6["J-CONFIG.6"]
  J_CONFIG_1 --> J_CONFIG_2
  J_CONFIG_2 --> J_CONFIG_3
  J_CONFIG_3 --> J_CONFIG_4
  J_CONFIG_4 --> J_CONFIG_5
  J_CONFIG_5 --> J_CONFIG_6
  SCR_045(["Staff sign-in"])
  SCR_096(["Configuration"])
  SCR_098(["Workflow definitions"])
  SCR_100(["Sites"])
  SCR_101(["Notification templates and outbox"])
  SCR_097(["Pending configuration approvals"])
  SCR_099(["Audit log"])
  J_CONFIG_1 -.-> SCR_045
  J_CONFIG_2 -.-> SCR_096
  J_CONFIG_3 -.-> SCR_096
  J_CONFIG_3 -.-> SCR_098
  J_CONFIG_3 -.-> SCR_100
  J_CONFIG_3 -.-> SCR_101
  J_CONFIG_4 -.-> SCR_097
  J_CONFIG_5 -.-> SCR_097
  J_CONFIG_6 -.-> SCR_099
```

## Specified in

- only the screen inventory
