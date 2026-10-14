---
workflow: "J-RETAIN"
milestone: "M3"
actor: "System administrator"
critical: "yes"
status: "proposed"
source: "PRD v1.0 section 23; features/m3.md F-074"
tags: [workflow, milestone/m3]
---
# J-RETAIN Records reach the end of their retention period

Milestone: M3. Actor: System administrator. Critical: yes. Status: proposed. Source: PRD v1.0 section 23; features/m3.md F-074.

## Steps

1. **J-RETAIN.1** Retention periods are set per category after legal review. Screens: [[screens/Configuration (SCR-096)|Configuration]].
2. **J-RETAIN.2** Items due are listed. Screens: [[screens/Retention and deletion (SCR-107)|Retention and deletion]].
3. **J-RETAIN.3** An authorised person approves archive or deletion. Screens: [[screens/Retention and deletion (SCR-107)|Retention and deletion]].
4. **J-RETAIN.4** The audit evidence is kept. Screens: [[screens/Audit log (SCR-099)|Audit log]].

```mermaid
graph LR
  J_RETAIN_1["J-RETAIN.1"]
  J_RETAIN_2["J-RETAIN.2"]
  J_RETAIN_3["J-RETAIN.3"]
  J_RETAIN_4["J-RETAIN.4"]
  J_RETAIN_1 --> J_RETAIN_2
  J_RETAIN_2 --> J_RETAIN_3
  J_RETAIN_3 --> J_RETAIN_4
  SCR_096(["Configuration"])
  SCR_107(["Retention and deletion"])
  SCR_099(["Audit log"])
  J_RETAIN_1 -.-> SCR_096
  J_RETAIN_2 -.-> SCR_107
  J_RETAIN_3 -.-> SCR_107
  J_RETAIN_4 -.-> SCR_099
```

## Specified in

- only the screen inventory
