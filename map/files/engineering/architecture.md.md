---
path: "engineering/architecture.md"
group: "Engineering records"
tags: [area/engineering, ext/md]
bytes: 31188
lines: 310
commits: 4
first_commit: 2026-09-23
last_commit: "2026-09-23 9e2fcc2"
---
# architecture.md

`engineering/architecture.md` in **Engineering records**. [Open the file](../../../engineering/architecture.md).

## Links to

- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (mention, line 13)
- [[files/engineering/features.md.md|engineering/features.md]] (mention, line 8)
- [[files/engineering/scope.md.md|engineering/scope.md]] (mention, line 8)
- [[files/Iman_Academy_Digital_Platform_PRD_v0.3.docx.md|Iman_Academy_Digital_Platform_PRD_v0.3.docx]] (cites, line 29)

## Linked from

- [[files/engineering/analytics.md.md|engineering/analytics.md]] (mention, line 8)
- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (mention, line 10)
- [[files/engineering/dependencies.md.md|engineering/dependencies.md]] (mention, line 8)
- [[files/engineering/environments.md.md|engineering/environments.md]] (mention, line 8)
- [[files/engineering/flags.md.md|engineering/flags.md]] (mention, line 8)
- [[files/engineering/infrastructure.md.md|engineering/infrastructure.md]] (mention, line 8)
- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (mention, line 8)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (mention, line 8)
- [[files/engineering/reports/review-2026-09-23-2.md.md|engineering/reports/review-2026-09-23-2.md]] (mention, line 13)
- [[files/engineering/reports/review-2026-09-23.md.md|engineering/reports/review-2026-09-23.md]] (mention, line 20)
- [[files/engineering/reports/review-delivery-2026-09-23-2.md.md|engineering/reports/review-delivery-2026-09-23-2.md]] (mention, line 32)
- [[files/engineering/reports/review-delivery-2026-09-23.md.md|engineering/reports/review-delivery-2026-09-23.md]] (mention, line 30)
- [[files/engineering/scope.md.md|engineering/scope.md]] (mention, line 100)
- [[files/engineering/telemetry.md.md|engineering/telemetry.md]] (mention, line 8)
- [[files/engineering/test-strategy.md.md|engineering/test-strategy.md]] (mention, line 8)

## Spec ids

Defines: [[ids/F-042|F-042]], [[ids/F-060|F-060]], [[ids/F-061|F-061]], [[ids/F-068|F-068]], [[ids/F-069|F-069]], [[ids/F-072|F-072]], [[ids/F-074|F-074]], [[ids/F-075|F-075]], [[ids/F-080|F-080]], [[ids/F-084|F-084]], [[ids/R-020|R-020]], [[ids/R-021|R-021]], [[ids/R-022|R-022]], [[ids/R-023|R-023]], [[ids/R-025|R-025]], [[ids/R-026|R-026]], [[ids/R-027|R-027]], [[ids/R-028|R-028]], [[ids/R-030|R-030]], [[ids/U-009|U-009]], [[ids/U-011|U-011]], [[ids/U-012|U-012]], [[ids/U-013|U-013]], [[ids/U-014|U-014]], [[ids/U-073|U-073]], [[ids/U-094|U-094]]

Mentions: [[ids/A-004|A-004]], [[ids/A-005|A-005]], [[ids/A-006|A-006]], [[ids/A-040|A-040]], [[ids/A-041|A-041]], [[ids/A-042|A-042]], [[ids/A-043|A-043]], [[ids/AC-005|AC-005]], [[ids/AC-014|AC-014]], [[ids/AC-018|AC-018]], [[ids/AC-027|AC-027]], [[ids/AC-028|AC-028]], [[ids/AC-032|AC-032]], [[ids/AC-040|AC-040]], [[ids/AC-044|AC-044]], [[ids/AC-187|AC-187]], [[ids/D-002|D-002]], [[ids/D-003|D-003]], [[ids/D-004|D-004]], [[ids/D-007|D-007]], [[ids/D-011|D-011]], [[ids/D-013|D-013]], [[ids/D-014|D-014]], [[ids/D-015|D-015]], [[ids/D-016|D-016]], [[ids/D-017|D-017]], [[ids/D-018|D-018]], [[ids/D-019|D-019]], [[ids/D-020|D-020]], [[ids/D-021|D-021]], [[ids/D-022|D-022]], [[ids/D-023|D-023]], [[ids/D-024|D-024]], [[ids/D-025|D-025]], [[ids/D-026|D-026]], [[ids/D-027|D-027]], [[ids/D-028|D-028]], [[ids/D-029|D-029]], [[ids/D-030|D-030]], [[ids/D-031|D-031]], [[ids/D-032|D-032]], [[ids/D-034|D-034]], [[ids/D-035|D-035]], [[ids/D-036|D-036]], [[ids/D-037|D-037]], [[ids/D-038|D-038]], [[ids/D-039|D-039]], [[ids/D-040|D-040]], [[ids/D-041|D-041]], [[ids/D-044|D-044]], [[ids/D-045|D-045]], [[ids/D-050|D-050]], [[ids/F-001|F-001]], [[ids/F-003|F-003]], [[ids/F-004|F-004]], [[ids/F-006|F-006]], [[ids/F-016|F-016]], [[ids/F-021|F-021]], [[ids/F-026|F-026]], [[ids/F-029|F-029]], [[ids/F-032|F-032]], [[ids/F-037|F-037]], [[ids/F-038|F-038]], [[ids/F-039|F-039]], [[ids/F-040|F-040]], [[ids/F-041|F-041]], [[ids/F-044|F-044]], [[ids/F-045|F-045]], [[ids/F-046|F-046]], [[ids/F-051|F-051]], [[ids/F-055|F-055]], [[ids/F-056|F-056]], [[ids/F-057|F-057]], [[ids/F-058|F-058]], [[ids/F-059|F-059]], [[ids/F-063|F-063]], [[ids/F-064|F-064]], [[ids/F-067|F-067]], [[ids/F-071|F-071]], [[ids/F-078|F-078]], [[ids/F-079|F-079]], [[ids/F-081|F-081]], [[ids/F-082|F-082]], [[ids/F-087|F-087]], [[ids/R-001|R-001]], [[ids/R-004|R-004]], [[ids/R-011|R-011]], [[ids/R-013|R-013]], [[ids/R-029|R-029]], [[ids/R-040|R-040]], [[ids/R-041|R-041]], [[ids/R-042|R-042]], [[ids/R-044|R-044]], [[ids/R-045|R-045]], [[ids/R-046|R-046]], [[ids/R-052|R-052]], [[ids/R-053|R-053]], [[ids/R-054|R-054]], [[ids/R-060|R-060]], [[ids/R-064|R-064]], [[ids/R-067|R-067]], [[ids/R-069|R-069]], [[ids/R-070|R-070]], [[ids/R-075|R-075]], [[ids/R-076|R-076]], [[ids/R-078|R-078]], [[ids/R-079|R-079]], [[ids/R-080|R-080]], [[ids/R-081|R-081]], [[ids/R-082|R-082]], [[ids/R-083|R-083]], [[ids/R-084|R-084]], [[ids/R-085|R-085]], [[ids/R-086|R-086]], [[ids/R-087|R-087]], [[ids/R-088|R-088]], [[ids/R-090|R-090]], [[ids/R-091|R-091]], [[ids/R-092|R-092]], [[ids/R-093|R-093]], [[ids/R-095|R-095]], [[ids/R-097|R-097]], [[ids/R-306|R-306]], [[ids/U-005|U-005]], [[ids/U-007|U-007]], [[ids/U-008|U-008]], [[ids/U-010|U-010]], [[ids/U-025|U-025]], [[ids/U-053|U-053]], [[ids/U-069|U-069]], [[ids/U-083|U-083]]

## Changes

- 2026-09-23 [[changes/2026-09|9e2fcc2]] docs: revise the delivery specs after review, add the local CI and hook tests (+3 -2)
- 2026-09-23 [[changes/2026-09|faf9643]] docs: add the delivery specs and correct hand-typed created times (+1 -1)
- 2026-09-23 [[changes/2026-09|7fbd018]] docs: add PRD v1.0 and apply the independent review to scope and architecture (+27 -13)
- 2026-09-23 [[changes/2026-09|9e5d77f]] feat: rescope the platform, audit the live site and add the project map (+294 -0)
