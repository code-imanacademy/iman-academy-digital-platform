---
workflow: "J2"
milestone: "M1"
actor: "Content contributor, Content reviewer, Content publisher"
critical: "yes"
status: "DECIDED"
source: "scope.md section 13; PRD v1.0 sections 6.3 and 11.1"
tags: [workflow, milestone/m1]
---
# J2 Staff publish through the workflow

Milestone: M1. Actor: Content contributor, Content reviewer, Content publisher. Critical: yes. Status: DECIDED. Source: scope.md section 13; PRD v1.0 sections 6.3 and 11.1.

## Steps

1. **J2.1** Signs in. Screens: [[screens/Staff sign-in (SCR-045)|Staff sign-in]], [[screens/Account recovery (SCR-046)|Account recovery]].
2. **J2.2** Drafts content from blocks and media, then submits it for review. Screens: [[screens/Staff dashboard and work queue (SCR-047)|Staff dashboard and work queue]], [[screens/Content list (SCR-048)|Content list]], [[screens/Content editor (SCR-049)|Content editor]], [[screens/Media library (SCR-052)|Media library]], [[screens/Navigation and site settings (SCR-053)|Navigation and site settings]].
3. **J2.3** Reviewer compares versions, then returns with comments or approves. Screens: [[screens/Staff dashboard and work queue (SCR-047)|Staff dashboard and work queue]], [[screens/Content editor (SCR-049)|Content editor]], [[screens/Version compare and review (SCR-050)|Version compare and review]].
4. **J2.4** Publisher publishes now or on a schedule, and the page appears on the site. Screens: [[screens/Content editor (SCR-049)|Content editor]], [[screens/Publishing schedule (SCR-051)|Publishing schedule]], [[screens/Home (SCR-001)|Home]].

```mermaid
graph LR
  J2_1["J2.1"]
  J2_2["J2.2"]
  J2_3["J2.3"]
  J2_4["J2.4"]
  J2_1 --> J2_2
  J2_2 --> J2_3
  J2_3 --> J2_4
  SCR_045(["Staff sign-in"])
  SCR_046(["Account recovery"])
  SCR_047(["Staff dashboard and work queue"])
  SCR_048(["Content list"])
  SCR_049(["Content editor"])
  SCR_052(["Media library"])
  SCR_053(["Navigation and site settings"])
  SCR_050(["Version compare and review"])
  SCR_051(["Publishing schedule"])
  SCR_001(["Home"])
  J2_1 -.-> SCR_045
  J2_1 -.-> SCR_046
  J2_2 -.-> SCR_047
  J2_2 -.-> SCR_048
  J2_2 -.-> SCR_049
  J2_2 -.-> SCR_052
  J2_2 -.-> SCR_053
  J2_3 -.-> SCR_047
  J2_3 -.-> SCR_049
  J2_3 -.-> SCR_050
  J2_4 -.-> SCR_049
  J2_4 -.-> SCR_051
  J2_4 -.-> SCR_001
```

## Specified in

- [[files/engineering/features/m0-foundations.md.md|engineering/features/m0-foundations.md]]
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]]
- [[files/engineering/features/m1-site-and-content.md.md|engineering/features/m1-site-and-content.md]]
- [[files/engineering/scope.md.md|engineering/scope.md]]
- [[files/engineering/telemetry.md.md|engineering/telemetry.md]]
- [[files/engineering/test-strategy.md.md|engineering/test-strategy.md]]
