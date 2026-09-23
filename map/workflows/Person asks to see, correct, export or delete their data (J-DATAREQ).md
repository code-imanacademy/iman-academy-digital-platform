---
workflow: "J-DATAREQ"
milestone: "M1"
actor: "Public visitor, Privacy request handler"
critical: "yes"
status: "proposed"
source: "PRD v1.0 section 23; features/cross-cutting.md F-084"
tags: [workflow, milestone/m1]
---
# J-DATAREQ Person asks to see, correct, export or delete their data

Milestone: M1. Actor: Public visitor, Privacy request handler. Critical: yes. Status: proposed. Source: PRD v1.0 section 23; features/cross-cutting.md F-084.

## Steps

1. **J-DATAREQ.1** The person submits a request. Screens: [[screens/Personal data request form (SCR-026)|Personal data request form]].
2. **J-DATAREQ.2** Staff verify the person and log the request. Screens: [[screens/Personal data requests (SCR-102)|Personal data requests]].
3. **J-DATAREQ.3** Staff find the person's records across modules. Screens: [[screens/Personal data requests (SCR-102)|Personal data requests]].
4. **J-DATAREQ.4** Staff export, correct or delete, and the action is recorded. Screens: [[screens/Personal data requests (SCR-102)|Personal data requests]], [[screens/Audit log (SCR-099)|Audit log]].
5. **J-DATAREQ.5** The person receives the response. Screens: [[screens/Personal data requests (SCR-102)|Personal data requests]], [[screens/Notification templates and outbox (SCR-101)|Notification templates and outbox]].

```mermaid
graph LR
  J_DATAREQ_1["J-DATAREQ.1"]
  J_DATAREQ_2["J-DATAREQ.2"]
  J_DATAREQ_3["J-DATAREQ.3"]
  J_DATAREQ_4["J-DATAREQ.4"]
  J_DATAREQ_5["J-DATAREQ.5"]
  J_DATAREQ_1 --> J_DATAREQ_2
  J_DATAREQ_2 --> J_DATAREQ_3
  J_DATAREQ_3 --> J_DATAREQ_4
  J_DATAREQ_4 --> J_DATAREQ_5
  SCR_026(["Personal data request form"])
  SCR_102(["Personal data requests"])
  SCR_099(["Audit log"])
  SCR_101(["Notification templates and outbox"])
  J_DATAREQ_1 -.-> SCR_026
  J_DATAREQ_2 -.-> SCR_102
  J_DATAREQ_3 -.-> SCR_102
  J_DATAREQ_4 -.-> SCR_102
  J_DATAREQ_4 -.-> SCR_099
  J_DATAREQ_5 -.-> SCR_102
  J_DATAREQ_5 -.-> SCR_101
```

## Specified in

- only the screen inventory
