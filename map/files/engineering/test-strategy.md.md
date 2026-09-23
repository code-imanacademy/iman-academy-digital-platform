---
path: "engineering/test-strategy.md"
group: "Engineering records"
tags: [area/engineering, ext/md]
bytes: 48328
lines: 294
commits: 2
first_commit: 2026-09-23
last_commit: "2026-09-23 9e2fcc2"
---
# test-strategy.md

`engineering/test-strategy.md` in **Engineering records**. [Open the file](../../../engineering/test-strategy.md).

## Links to

- [[files/engineering/analytics.md.md|engineering/analytics.md]] (mention, line 8)
- [[files/engineering/architecture.md.md|engineering/architecture.md]] (mention, line 8)
- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (mention, line 8)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (mention, line 8)
- [[files/engineering/flags.md.md|engineering/flags.md]] (mention, line 8)
- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (mention, line 8)
- [[files/engineering/migration/downloads-and-forms.csv.md|engineering/migration/downloads-and-forms.csv]] (mention, line 219)
- [[files/engineering/scope.md.md|engineering/scope.md]] (mention, line 8)
- [[files/engineering/telemetry.md.md|engineering/telemetry.md]] (mention, line 8)
- [[files/engineering/ux/baseline/gallery-1440.png.md|engineering/ux/baseline/gallery-1440.png]] (mention, line 283)
- [[files/engineering/ux/baseline/home-1440.png.md|engineering/ux/baseline/home-1440.png]] (mention, line 283)
- [[files/tools/ci/local-ci.mjs.md|tools/ci/local-ci.mjs]] (mention, line 27)
- [[files/tools/project-map/build.test.mjs.md|tools/project-map/build.test.mjs]] (mention, line 8)
- [[files/tools/project-map/hooks.test.mjs.md|tools/project-map/hooks.test.mjs]] (mention, line 229)
- [[files/tools/project-map/README.md.md|tools/project-map/README.md]] (mention, line 45)
- [[files/tools/project-map/setup.mjs.md|tools/project-map/setup.mjs]] (mention, line 229)

## Linked from

- [[files/engineering/analytics.md.md|engineering/analytics.md]] (mention, line 169)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (mention, line 217)
- [[files/engineering/flags.md.md|engineering/flags.md]] (mention, line 33)
- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (mention, line 397)
- [[files/engineering/reports/review-delivery-2026-09-23-2.md.md|engineering/reports/review-delivery-2026-09-23-2.md]] (mention, line 14)
- [[files/engineering/reports/review-delivery-2026-09-23.md.md|engineering/reports/review-delivery-2026-09-23.md]] (mention, line 14)
- [[files/engineering/telemetry.md.md|engineering/telemetry.md]] (mention, line 60)
- [[files/tools/project-map/hooks.test.mjs.md|tools/project-map/hooks.test.mjs]] (mention, line 2)

## Spec ids

Defines: [[ids/AC-001|AC-001]], [[ids/AC-002|AC-002]], [[ids/AC-003|AC-003]], [[ids/AC-004|AC-004]], [[ids/AC-005|AC-005]], [[ids/AC-006|AC-006]], [[ids/AC-007|AC-007]], [[ids/AC-008|AC-008]], [[ids/AC-009|AC-009]], [[ids/AC-010|AC-010]], [[ids/AC-011|AC-011]], [[ids/AC-012|AC-012]], [[ids/AC-013|AC-013]], [[ids/AC-014|AC-014]], [[ids/AC-015|AC-015]], [[ids/AC-016|AC-016]], [[ids/AC-017|AC-017]], [[ids/AC-018|AC-018]], [[ids/AC-019|AC-019]], [[ids/AC-020|AC-020]], [[ids/AC-021|AC-021]], [[ids/AC-022|AC-022]], [[ids/AC-023|AC-023]], [[ids/AC-024|AC-024]], [[ids/AC-025|AC-025]], [[ids/AC-026|AC-026]], [[ids/AC-027|AC-027]], [[ids/AC-028|AC-028]], [[ids/AC-029|AC-029]], [[ids/AC-030|AC-030]], [[ids/AC-031|AC-031]], [[ids/AC-032|AC-032]], [[ids/AC-033|AC-033]], [[ids/AC-034|AC-034]], [[ids/AC-035|AC-035]], [[ids/AC-036|AC-036]], [[ids/AC-037|AC-037]], [[ids/AC-038|AC-038]], [[ids/AC-039|AC-039]], [[ids/AC-040|AC-040]], [[ids/AC-041|AC-041]], [[ids/AC-042|AC-042]], [[ids/AC-043|AC-043]], [[ids/AC-044|AC-044]], [[ids/AC-045|AC-045]], [[ids/AC-046|AC-046]], [[ids/AC-047|AC-047]], [[ids/AC-048|AC-048]], [[ids/AC-049|AC-049]], [[ids/AC-050|AC-050]], [[ids/AC-051|AC-051]], [[ids/AC-183|AC-183]], [[ids/AC-186|AC-186]], [[ids/AC-187|AC-187]], [[ids/AC-188|AC-188]], [[ids/AC-189|AC-189]], [[ids/D-043|D-043]], [[ids/R-040|R-040]], [[ids/R-041|R-041]], [[ids/R-042|R-042]], [[ids/R-043|R-043]], [[ids/R-044|R-044]], [[ids/R-045|R-045]], [[ids/R-046|R-046]], [[ids/R-047|R-047]], [[ids/R-048|R-048]], [[ids/R-306|R-306]]

Mentions: [[ids/A-006|A-006]], [[ids/A-044|A-044]], [[ids/D-009|D-009]], [[ids/D-010|D-010]], [[ids/D-018|D-018]], [[ids/D-019|D-019]], [[ids/D-021|D-021]], [[ids/D-028|D-028]], [[ids/D-032|D-032]], [[ids/D-034|D-034]], [[ids/D-038|D-038]], [[ids/D-039|D-039]], [[ids/D-040|D-040]], [[ids/D-041|D-041]], [[ids/D-042|D-042]], [[ids/D-044|D-044]], [[ids/D-045|D-045]], [[ids/D-046|D-046]], [[ids/D-047|D-047]], [[ids/D-048|D-048]], [[ids/D-049|D-049]], [[ids/D-050|D-050]], [[ids/D-051|D-051]], [[ids/F-001|F-001]], [[ids/F-002|F-002]], [[ids/F-003|F-003]], [[ids/F-004|F-004]], [[ids/F-005|F-005]], [[ids/F-007|F-007]], [[ids/F-029|F-029]], [[ids/F-036|F-036]], [[ids/F-037|F-037]], [[ids/FL-001|FL-001]], [[ids/FL-003|FL-003]], [[ids/FL-004|FL-004]], [[ids/MG-001|MG-001]], [[ids/MG-005|MG-005]], [[ids/MG-009|MG-009]], [[ids/MG-019|MG-019]], [[ids/R-022|R-022]], [[ids/R-023|R-023]], [[ids/R-025|R-025]], [[ids/R-027|R-027]], [[ids/R-060|R-060]], [[ids/R-299|R-299]], [[ids/R-300|R-300]], [[ids/R-302|R-302]], [[ids/TS-001|TS-001]], [[ids/TS-004|TS-004]], [[ids/TS-006|TS-006]], [[ids/TS-008|TS-008]], [[ids/TS-009|TS-009]], [[ids/TS-010|TS-010]], [[ids/TS-013|TS-013]], [[ids/TS-014|TS-014]], [[ids/TS-015|TS-015]], [[ids/TS-016|TS-016]], [[ids/TS-020|TS-020]], [[ids/TS-021|TS-021]], [[ids/TS-022|TS-022]], [[ids/TS-024|TS-024]], [[ids/U-001|U-001]], [[ids/U-007|U-007]], [[ids/U-011|U-011]], [[ids/U-013|U-013]], [[ids/U-014|U-014]], [[ids/U-022|U-022]], [[ids/U-083|U-083]], [[ids/U-095|U-095]]

## Changes

- 2026-09-23 [[changes/2026-09|9e2fcc2]] docs: revise the delivery specs after review, add the local CI and hook tests (+108 -49)
- 2026-09-23 [[changes/2026-09|faf9643]] docs: add the delivery specs and correct hand-typed created times (+234 -0)
