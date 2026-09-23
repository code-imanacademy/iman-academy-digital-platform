---
path: "engineering/decisions-architecture.md"
group: "Engineering records"
tags: [area/engineering, ext/md]
bytes: 30613
lines: 251
commits: 4
first_commit: 2026-09-23
last_commit: "2026-09-23 9e2fcc2"
---
# decisions-architecture.md

`engineering/decisions-architecture.md` in **Engineering records**. [Open the file](../../../engineering/decisions-architecture.md).

## Links to

- [[files/engineering/architecture.md.md|engineering/architecture.md]] (mention, line 10)
- [[files/engineering/environments.md.md|engineering/environments.md]] (mention, line 222)
- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (mention, line 247)
- [[files/engineering/scope.md.md|engineering/scope.md]] (mention, line 10)
- [[files/Iman_Academy_Digital_Platform_PRD_v0.3.docx.md|Iman_Academy_Digital_Platform_PRD_v0.3.docx]] (cites, line 28)

## Linked from

- [[files/engineering/analytics.md.md|engineering/analytics.md]] (mention, line 8)
- [[files/engineering/architecture.md.md|engineering/architecture.md]] (mention, line 13)
- [[files/engineering/dependencies.md.md|engineering/dependencies.md]] (mention, line 8)
- [[files/engineering/environments.md.md|engineering/environments.md]] (mention, line 8)
- [[files/engineering/flags.md.md|engineering/flags.md]] (mention, line 8)
- [[files/engineering/infrastructure.md.md|engineering/infrastructure.md]] (mention, line 8)
- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (mention, line 8)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (mention, line 8)
- [[files/engineering/reports/review-2026-09-23.md.md|engineering/reports/review-2026-09-23.md]] (mention, line 25)
- [[files/engineering/telemetry.md.md|engineering/telemetry.md]] (mention, line 8)
- [[files/engineering/test-strategy.md.md|engineering/test-strategy.md]] (mention, line 8)

## Spec ids

Defines: [[ids/D-014|D-014]], [[ids/D-015|D-015]], [[ids/D-016|D-016]], [[ids/D-017|D-017]], [[ids/D-018|D-018]], [[ids/D-019|D-019]], [[ids/D-020|D-020]], [[ids/D-021|D-021]], [[ids/D-022|D-022]], [[ids/D-023|D-023]], [[ids/D-024|D-024]], [[ids/D-025|D-025]], [[ids/D-026|D-026]], [[ids/D-027|D-027]], [[ids/D-028|D-028]], [[ids/D-029|D-029]], [[ids/D-030|D-030]], [[ids/D-031|D-031]], [[ids/D-032|D-032]], [[ids/D-034|D-034]], [[ids/D-035|D-035]], [[ids/D-036|D-036]], [[ids/D-037|D-037]], [[ids/D-038|D-038]], [[ids/D-039|D-039]], [[ids/D-040|D-040]], [[ids/D-041|D-041]], [[ids/D-045|D-045]], [[ids/D-046|D-046]], [[ids/D-047|D-047]], [[ids/D-048|D-048]], [[ids/D-049|D-049]], [[ids/D-050|D-050]], [[ids/D-052|D-052]]

Mentions: [[ids/A-040|A-040]], [[ids/A-041|A-041]], [[ids/A-042|A-042]], [[ids/A-043|A-043]], [[ids/A-044|A-044]], [[ids/AC-005|AC-005]], [[ids/AC-026|AC-026]], [[ids/AC-027|AC-027]], [[ids/AC-028|AC-028]], [[ids/AC-029|AC-029]], [[ids/AC-030|AC-030]], [[ids/AC-037|AC-037]], [[ids/AC-186|AC-186]], [[ids/AC-187|AC-187]], [[ids/AC-188|AC-188]], [[ids/D-002|D-002]], [[ids/D-003|D-003]], [[ids/D-008|D-008]], [[ids/D-011|D-011]], [[ids/F-003|F-003]], [[ids/F-005|F-005]], [[ids/F-006|F-006]], [[ids/F-010|F-010]], [[ids/F-018|F-018]], [[ids/F-019|F-019]], [[ids/F-020|F-020]], [[ids/F-021|F-021]], [[ids/F-022|F-022]], [[ids/F-023|F-023]], [[ids/F-024|F-024]], [[ids/F-025|F-025]], [[ids/F-026|F-026]], [[ids/F-027|F-027]], [[ids/F-028|F-028]], [[ids/F-032|F-032]], [[ids/F-034|F-034]], [[ids/F-037|F-037]], [[ids/F-038|F-038]], [[ids/F-039|F-039]], [[ids/F-040|F-040]], [[ids/F-041|F-041]], [[ids/F-042|F-042]], [[ids/F-044|F-044]], [[ids/F-046|F-046]], [[ids/F-051|F-051]], [[ids/F-056|F-056]], [[ids/F-057|F-057]], [[ids/F-060|F-060]], [[ids/F-061|F-061]], [[ids/F-064|F-064]], [[ids/F-067|F-067]], [[ids/F-068|F-068]], [[ids/F-073|F-073]], [[ids/F-078|F-078]], [[ids/F-079|F-079]], [[ids/F-082|F-082]], [[ids/F-084|F-084]], [[ids/F-087|F-087]], [[ids/FUN1|FUN1]], [[ids/GOV4|GOV4]], [[ids/MG-008|MG-008]], [[ids/R-001|R-001]], [[ids/R-002|R-002]], [[ids/R-003|R-003]], [[ids/R-004|R-004]], [[ids/R-005|R-005]], [[ids/R-006|R-006]], [[ids/R-007|R-007]], [[ids/R-020|R-020]], [[ids/R-022|R-022]], [[ids/R-023|R-023]], [[ids/R-026|R-026]], [[ids/R-027|R-027]], [[ids/R-028|R-028]], [[ids/R-029|R-029]], [[ids/R-030|R-030]], [[ids/R-042|R-042]], [[ids/R-043|R-043]], [[ids/R-044|R-044]], [[ids/R-045|R-045]], [[ids/R-046|R-046]], [[ids/R-047|R-047]], [[ids/R-048|R-048]], [[ids/R-050|R-050]], [[ids/R-052|R-052]], [[ids/R-053|R-053]], [[ids/R-054|R-054]], [[ids/R-061|R-061]], [[ids/R-062|R-062]], [[ids/R-063|R-063]], [[ids/R-064|R-064]], [[ids/R-078|R-078]], [[ids/R-079|R-079]], [[ids/R-080|R-080]], [[ids/R-081|R-081]], [[ids/R-082|R-082]], [[ids/R-083|R-083]], [[ids/R-084|R-084]], [[ids/R-085|R-085]], [[ids/R-086|R-086]], [[ids/R-087|R-087]], [[ids/R-088|R-088]], [[ids/R-094|R-094]], [[ids/R-097|R-097]], [[ids/R-298|R-298]], [[ids/R-299|R-299]], [[ids/R-306|R-306]], [[ids/TS-015|TS-015]], [[ids/U-009|U-009]], [[ids/U-013|U-013]], [[ids/U-022|U-022]], [[ids/U-024|U-024]], [[ids/U-032|U-032]], [[ids/U-051|U-051]], [[ids/U-052|U-052]], [[ids/U-073|U-073]], [[ids/U-075|U-075]], [[ids/U-094|U-094]], [[ids/W6|W6]]

## Changes

- 2026-09-23 [[changes/2026-09|9e2fcc2]] docs: revise the delivery specs after review, add the local CI and hook tests (+52 -0)
- 2026-09-23 [[changes/2026-09|faf9643]] docs: add the delivery specs and correct hand-typed created times (+1 -1)
- 2026-09-23 [[changes/2026-09|7fbd018]] docs: add PRD v1.0 and apply the independent review to scope and architecture (+62 -1)
- 2026-09-23 [[changes/2026-09|9e5d77f]] feat: rescope the platform, audit the live site and add the project map (+137 -0)
