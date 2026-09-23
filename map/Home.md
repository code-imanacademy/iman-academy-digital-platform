---
tags: [home]
---
# Project map

Built from commit `43d1771` (committed content only; map-only commits are not counted). 96 files, 365 connections, 954 ids, 0 packages, 8 commits.

Open the [[Project Map.canvas|mind map canvas]], or use the Obsidian graph view (filter `path:map`).

## Areas

| Area | Files | Connections out |
| --- | --- | --- |
| [[areas/Specification\|Specification]] | 6 | 0 |
| [[areas/Tests\|Tests]] | 3 | 8 |
| [[areas/UX\|UX]] | 26 | 58 |
| [[areas/Migration\|Migration]] | 5 | 4 |
| [[areas/Engineering records\|Engineering records]] | 36 | 250 |
| [[areas/Tools\|Tools]] | 11 | 23 |
| [[areas/Harness\|Harness]] | 7 | 21 |
| [[areas/Other\|Other]] | 2 | 1 |

## How the areas connect

```mermaid
graph LR
  Specification["Specification (6)"]
  Tests["Tests (3)"]
  UX["UX (26)"]
  Migration["Migration (5)"]
  Engineeringrecords["Engineering records (36)"]
  Tools["Tools (11)"]
  Harness["Harness (7)"]
  Other["Other (2)"]
  Engineeringrecords -->|18| Harness
  Engineeringrecords -->|12| Migration
  Engineeringrecords -->|57| Specification
  Engineeringrecords -->|7| Tests
  Engineeringrecords -->|18| Tools
  Engineeringrecords -->|8| UX
  Harness -->|8| Specification
  Harness -->|6| Tools
  Other -->|1| Tools
  Tests -->|3| Engineeringrecords
  Tests -->|5| Tools
  Tools -->|1| Engineeringrecords
  Tools -->|2| Harness
  Tools -->|5| Specification
  Tools -->|8| Tests
  UX -->|4| Harness
  UX -->|6| Specification
```

## Spec ids

- A: 44
- AC: 190
- C: 5
- D: 52
- DP: 71
- F: 87
- FL: 4
- GP: 3
- MG: 19
- R: 285
- RF: 24
- TS: 24
- U: 100
- WF: 1
- external: 45

## Recent changes

- 2026-09-23 [[changes/2026-09|43d1771]] chore: mark the git hooks executable so macOS and Linux clones run them (5 files)
- 2026-09-23 [[changes/2026-09|9e2fcc2]] docs: revise the delivery specs after review, add the local CI and hook tests (22 files)
- 2026-09-23 [[changes/2026-09|faf9643]] docs: add the delivery specs and correct hand-typed created times (17 files)
- 2026-09-23 [[changes/2026-09|851b917]] feat: commit the project map and keep it live on every branch (932 files)
- 2026-09-23 [[changes/2026-09|7fbd018]] docs: add PRD v1.0 and apply the independent review to scope and architecture (25 files)
- 2026-09-23 [[changes/2026-09|9e5d77f]] feat: rescope the platform, audit the live site and add the project map (62 files)
- 2026-09-23 [[changes/2026-09|9699ebb]] feat: add the sync-dev skill for the dev-ahmed and dev-azim branches (2 files)
- 2026-09-23 [[changes/2026-09|1d89716]] chore: initial import of the Iman Academy Digital Platform specification and Claude Code harness (134 files)

## Unlinked files

Files with no connection in or out. Each is either self-contained or missing a link.

- [[files/.githooks/post-commit.md|.githooks/post-commit]]
- [[files/.githooks/post-merge.md|.githooks/post-merge]]
- [[files/.githooks/post-rewrite.md|.githooks/post-rewrite]]
- [[files/.githooks/pre-push.md|.githooks/pre-push]]
- [[files/.githooks/update-map.md|.githooks/update-map]]
- [[files/.gitignore.md|.gitignore]]
- [[files/Iman_Academy_Digital_Platform_PRD_v0.2.docx.md|Iman_Academy_Digital_Platform_PRD_v0.2.docx]]
- [[files/Iman_Academy_Digital_Platform_PRD_v1.0.docx.md|Iman_Academy_Digital_Platform_PRD_v1.0.docx]]

## Broken references

Relative links or imports that point at a file that does not exist.

- none
