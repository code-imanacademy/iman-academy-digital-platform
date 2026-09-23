---
path: "engineering/migration-plan.md"
group: "Engineering records"
tags: [area/engineering, ext/md]
bytes: 71855
lines: 576
commits: 2
first_commit: 2026-09-23
last_commit: "2026-09-23 9e2fcc2"
---
# migration-plan.md

`engineering/migration-plan.md` in **Engineering records**. [Open the file](../../../engineering/migration-plan.md).

## Links to

- [[files/engineering/architecture.md.md|engineering/architecture.md]] (mention, line 8)
- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (mention, line 8)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (mention, line 8)
- [[files/engineering/dependencies.md.md|engineering/dependencies.md]] (mention, line 8)
- [[files/engineering/features.md.md|engineering/features.md]] (mention, line 8)
- [[files/engineering/flags.md.md|engineering/flags.md]] (mention, line 38)
- [[files/engineering/infrastructure.md.md|engineering/infrastructure.md]] (mention, line 75)
- [[files/engineering/migration/downloads-and-forms.csv.md|engineering/migration/downloads-and-forms.csv]] (mention, line 425)
- [[files/engineering/migration/media-inventory.csv.md|engineering/migration/media-inventory.csv]] (mention, line 327)
- [[files/engineering/migration/redirects-observed.csv.md|engineering/migration/redirects-observed.csv]] (mention, line 385)
- [[files/engineering/migration/url-inventory.csv.md|engineering/migration/url-inventory.csv]] (mention, line 327)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (mention, line 88)
- [[files/engineering/scope.md.md|engineering/scope.md]] (mention, line 8)
- [[files/engineering/telemetry.md.md|engineering/telemetry.md]] (mention, line 299)
- [[files/engineering/test-strategy.md.md|engineering/test-strategy.md]] (mention, line 397)

## Linked from

- [[files/engineering/analytics.md.md|engineering/analytics.md]] (mention, line 157)
- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (mention, line 247)
- [[files/engineering/flags.md.md|engineering/flags.md]] (mention, line 8)
- [[files/engineering/infrastructure.md.md|engineering/infrastructure.md]] (mention, line 8)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (mention, line 8)
- [[files/engineering/reports/review-delivery-2026-09-23-2.md.md|engineering/reports/review-delivery-2026-09-23-2.md]] (mention, line 14)
- [[files/engineering/reports/review-delivery-2026-09-23.md.md|engineering/reports/review-delivery-2026-09-23.md]] (mention, line 14)
- [[files/engineering/telemetry.md.md|engineering/telemetry.md]] (mention, line 8)
- [[files/engineering/test-strategy.md.md|engineering/test-strategy.md]] (mention, line 8)

## Spec ids

Defines: [[ids/D-043|D-043]], [[ids/MG-001|MG-001]], [[ids/MG-002|MG-002]], [[ids/MG-003|MG-003]], [[ids/MG-004|MG-004]], [[ids/MG-005|MG-005]], [[ids/MG-006|MG-006]], [[ids/MG-007|MG-007]], [[ids/MG-008|MG-008]], [[ids/MG-009|MG-009]], [[ids/MG-010|MG-010]], [[ids/MG-011|MG-011]], [[ids/MG-012|MG-012]], [[ids/MG-013|MG-013]], [[ids/MG-014|MG-014]], [[ids/MG-015|MG-015]], [[ids/MG-016|MG-016]], [[ids/MG-017|MG-017]], [[ids/MG-018|MG-018]], [[ids/MG-019|MG-019]]

Mentions: [[ids/A-004|A-004]], [[ids/A-005|A-005]], [[ids/A-006|A-006]], [[ids/A-007|A-007]], [[ids/A-009|A-009]], [[ids/A-040|A-040]], [[ids/A-041|A-041]], [[ids/A-043|A-043]], [[ids/A-044|A-044]], [[ids/AC-005|AC-005]], [[ids/AC-006|AC-006]], [[ids/AC-010|AC-010]], [[ids/AC-012|AC-012]], [[ids/AC-013|AC-013]], [[ids/AC-014|AC-014]], [[ids/AC-015|AC-015]], [[ids/AC-016|AC-016]], [[ids/AC-017|AC-017]], [[ids/AC-018|AC-018]], [[ids/AC-020|AC-020]], [[ids/AC-021|AC-021]], [[ids/AC-022|AC-022]], [[ids/AC-023|AC-023]], [[ids/AC-024|AC-024]], [[ids/AC-025|AC-025]], [[ids/AC-027|AC-027]], [[ids/AC-028|AC-028]], [[ids/AC-029|AC-029]], [[ids/AC-030|AC-030]], [[ids/AC-031|AC-031]], [[ids/AC-032|AC-032]], [[ids/AC-034|AC-034]], [[ids/AC-035|AC-035]], [[ids/AC-036|AC-036]], [[ids/AC-037|AC-037]], [[ids/AC-038|AC-038]], [[ids/AC-039|AC-039]], [[ids/AC-041|AC-041]], [[ids/AC-042|AC-042]], [[ids/AC-043|AC-043]], [[ids/AC-044|AC-044]], [[ids/AC-045|AC-045]], [[ids/AC-047|AC-047]], [[ids/AC-049|AC-049]], [[ids/AC-050|AC-050]], [[ids/AC-051|AC-051]], [[ids/AC-183|AC-183]], [[ids/AC-186|AC-186]], [[ids/AC-187|AC-187]], [[ids/AC-189|AC-189]], [[ids/D-002|D-002]], [[ids/D-003|D-003]], [[ids/D-014|D-014]], [[ids/D-015|D-015]], [[ids/D-016|D-016]], [[ids/D-017|D-017]], [[ids/D-018|D-018]], [[ids/D-019|D-019]], [[ids/D-020|D-020]], [[ids/D-021|D-021]], [[ids/D-022|D-022]], [[ids/D-023|D-023]], [[ids/D-024|D-024]], [[ids/D-025|D-025]], [[ids/D-026|D-026]], [[ids/D-027|D-027]], [[ids/D-030|D-030]], [[ids/D-034|D-034]], [[ids/D-035|D-035]], [[ids/D-036|D-036]], [[ids/D-038|D-038]], [[ids/D-040|D-040]], [[ids/D-041|D-041]], [[ids/D-042|D-042]], [[ids/D-044|D-044]], [[ids/D-045|D-045]], [[ids/D-046|D-046]], [[ids/D-047|D-047]], [[ids/D-049|D-049]], [[ids/D-050|D-050]], [[ids/D-052|D-052]], [[ids/DP-053|DP-053]], [[ids/F-002|F-002]], [[ids/F-003|F-003]], [[ids/F-004|F-004]], [[ids/F-005|F-005]], [[ids/F-010|F-010]], [[ids/F-031|F-031]], [[ids/F-032|F-032]], [[ids/F-036|F-036]], [[ids/F-037|F-037]], [[ids/F-084|F-084]], [[ids/FL-001|FL-001]], [[ids/R-004|R-004]], [[ids/R-012|R-012]], [[ids/R-013|R-013]], [[ids/R-030|R-030]], [[ids/R-041|R-041]], [[ids/R-044|R-044]], [[ids/R-045|R-045]], [[ids/R-046|R-046]], [[ids/R-047|R-047]], [[ids/R-048|R-048]], [[ids/R-052|R-052]], [[ids/R-053|R-053]], [[ids/R-054|R-054]], [[ids/R-063|R-063]], [[ids/R-064|R-064]], [[ids/R-069|R-069]], [[ids/R-070|R-070]], [[ids/R-071|R-071]], [[ids/R-072|R-072]], [[ids/R-073|R-073]], [[ids/R-074|R-074]], [[ids/R-075|R-075]], [[ids/R-076|R-076]], [[ids/R-077|R-077]], [[ids/R-078|R-078]], [[ids/R-080|R-080]], [[ids/R-081|R-081]], [[ids/R-082|R-082]], [[ids/R-083|R-083]], [[ids/R-084|R-084]], [[ids/R-085|R-085]], [[ids/R-086|R-086]], [[ids/R-087|R-087]], [[ids/R-088|R-088]], [[ids/R-090|R-090]], [[ids/R-091|R-091]], [[ids/R-092|R-092]], [[ids/R-095|R-095]], [[ids/R-096|R-096]], [[ids/R-097|R-097]], [[ids/R-298|R-298]], [[ids/R-302|R-302]], [[ids/R-306|R-306]], [[ids/TS-007|TS-007]], [[ids/TS-008|TS-008]], [[ids/TS-014|TS-014]], [[ids/TS-015|TS-015]], [[ids/TS-021|TS-021]], [[ids/U-001|U-001]], [[ids/U-004|U-004]], [[ids/U-005|U-005]], [[ids/U-006|U-006]], [[ids/U-011|U-011]], [[ids/U-013|U-013]], [[ids/U-014|U-014]], [[ids/U-018|U-018]], [[ids/U-019|U-019]], [[ids/U-020|U-020]], [[ids/U-052|U-052]], [[ids/U-083|U-083]], [[ids/U-095|U-095]]

## Changes

- 2026-09-23 [[changes/2026-09|9e2fcc2]] docs: revise the delivery specs after review, add the local CI and hook tests (+178 -97)
- 2026-09-23 [[changes/2026-09|faf9643]] docs: add the delivery specs and correct hand-typed created times (+494 -0)
