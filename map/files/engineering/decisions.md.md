---
path: "engineering/decisions.md"
group: "Engineering records"
tags: [area/engineering, ext/md]
bytes: 26473
lines: 218
commits: 4
first_commit: 2026-09-23
last_commit: "2026-09-23 9e2fcc2"
---
# decisions.md

`engineering/decisions.md` in **Engineering records**. [Open the file](../../../engineering/decisions.md).

## Links to

- [[files/.claude/rules/platform-guardrails.md.md|.claude/rules/platform-guardrails.md]] (mention, line 146)
- [[files/.claude/skills/sync-dev/SKILL.md.md|.claude/skills/sync-dev/SKILL.md]] (mention, line 197)
- [[files/engineering/infrastructure.md.md|engineering/infrastructure.md]] (mention, line 202)
- [[files/engineering/migration/url-inventory.csv.md|engineering/migration/url-inventory.csv]] (mention, line 163)
- [[files/engineering/test-strategy.md.md|engineering/test-strategy.md]] (mention, line 217)
- [[files/engineering/ux/baseline/gallery-1440.png.md|engineering/ux/baseline/gallery-1440.png]] (mention, line 216)
- [[files/engineering/ux/baseline/home-1440.png.md|engineering/ux/baseline/home-1440.png]] (mention, line 216)
- [[files/Iman_Academy_Clarification_Questions_v0.1.docx.md|Iman_Academy_Clarification_Questions_v0.1.docx]] (cites, line 21)
- [[files/Iman_Academy_Digital_Platform_PRD_v0.3.docx.md|Iman_Academy_Digital_Platform_PRD_v0.3.docx]] (cites, line 21)
- [[files/Iman_Academy_Open_Questions_v0.2.docx.md|Iman_Academy_Open_Questions_v0.2.docx]] (cites, line 12)
- [[files/tools/project-map/build.mjs.md|tools/project-map/build.mjs]] (mention, line 99)
- [[files/tools/project-map/README.md.md|tools/project-map/README.md]] (mention, line 68)
- [[files/tools/project-map/setup.mjs.md|tools/project-map/setup.mjs]] (mention, line 196)

## Linked from

- [[files/engineering/analytics.md.md|engineering/analytics.md]] (mention, line 8)
- [[files/engineering/dependencies.md.md|engineering/dependencies.md]] (mention, line 8)
- [[files/engineering/environments.md.md|engineering/environments.md]] (mention, line 8)
- [[files/engineering/flags.md.md|engineering/flags.md]] (mention, line 8)
- [[files/engineering/infrastructure.md.md|engineering/infrastructure.md]] (mention, line 8)
- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (mention, line 8)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (mention, line 8)
- [[files/engineering/reports/review-2026-09-23.md.md|engineering/reports/review-2026-09-23.md]] (mention, line 36)
- [[files/engineering/scope.md.md|engineering/scope.md]] (mention, line 16)
- [[files/engineering/telemetry.md.md|engineering/telemetry.md]] (mention, line 8)
- [[files/engineering/test-strategy.md.md|engineering/test-strategy.md]] (mention, line 8)
- [[files/tools/project-map/hooks.test.mjs.md|tools/project-map/hooks.test.mjs]] (mention, line 41)

## Spec ids

Defines: [[ids/A-001|A-001]], [[ids/A-002|A-002]], [[ids/A-003|A-003]], [[ids/A-004|A-004]], [[ids/A-005|A-005]], [[ids/A-006|A-006]], [[ids/A-007|A-007]], [[ids/A-008|A-008]], [[ids/A-009|A-009]], [[ids/A-040|A-040]], [[ids/A-041|A-041]], [[ids/A-042|A-042]], [[ids/A-043|A-043]], [[ids/A-044|A-044]], [[ids/C-001|C-001]], [[ids/C-002|C-002]], [[ids/C-003|C-003]], [[ids/C-004|C-004]], [[ids/C-005|C-005]], [[ids/D-001|D-001]], [[ids/D-002|D-002]], [[ids/D-003|D-003]], [[ids/D-004|D-004]], [[ids/D-005|D-005]], [[ids/D-006|D-006]], [[ids/D-007|D-007]], [[ids/D-008|D-008]], [[ids/D-009|D-009]], [[ids/D-010|D-010]], [[ids/D-011|D-011]], [[ids/D-012|D-012]], [[ids/D-013|D-013]], [[ids/D-033|D-033]], [[ids/D-042|D-042]], [[ids/D-043|D-043]], [[ids/D-044|D-044]], [[ids/D-051|D-051]]

Mentions: [[ids/AC-005|AC-005]], [[ids/AC-026|AC-026]], [[ids/AC-027|AC-027]], [[ids/AC-042|AC-042]], [[ids/AC-189|AC-189]], [[ids/ADM1|ADM1]], [[ids/ADM12|ADM12]], [[ids/D-017|D-017]], [[ids/D-018|D-018]], [[ids/D-023|D-023]], [[ids/D-030|D-030]], [[ids/D-034|D-034]], [[ids/D-048|D-048]], [[ids/F-001|F-001]], [[ids/F-005|F-005]], [[ids/F-009|F-009]], [[ids/F-016|F-016]], [[ids/F-019|F-019]], [[ids/F-021|F-021]], [[ids/F-022|F-022]], [[ids/F-024|F-024]], [[ids/F-028|F-028]], [[ids/F-031|F-031]], [[ids/F-036|F-036]], [[ids/F-042|F-042]], [[ids/F-057|F-057]], [[ids/FUN1|FUN1]], [[ids/GOV1|GOV1]], [[ids/GP-001|GP-001]], [[ids/PAY1|PAY1]], [[ids/R-022|R-022]], [[ids/R-027|R-027]], [[ids/R-041|R-041]], [[ids/R-081|R-081]], [[ids/R-091|R-091]], [[ids/R-096|R-096]], [[ids/R-298|R-298]], [[ids/SHOP1|SHOP1]], [[ids/U-003|U-003]], [[ids/U-004|U-004]], [[ids/U-005|U-005]], [[ids/U-006|U-006]], [[ids/U-053|U-053]], [[ids/U-079|U-079]], [[ids/U-083|U-083]], [[ids/U-085|U-085]], [[ids/W1|W1]], [[ids/W4|W4]], [[ids/W5|W5]], [[ids/WF-001|WF-001]]

## Changes

- 2026-09-23 [[changes/2026-09|9e2fcc2]] docs: revise the delivery specs after review, add the local CI and hook tests (+20 -0)
- 2026-09-23 [[changes/2026-09|851b917]] feat: commit the project map and keep it live on every branch (+7 -0)
- 2026-09-23 [[changes/2026-09|7fbd018]] docs: add PRD v1.0 and apply the independent review to scope and architecture (+19 -0)
- 2026-09-23 [[changes/2026-09|9e5d77f]] feat: rescope the platform, audit the live site and add the project map (+171 -0)
