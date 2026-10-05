# Verification report: F-001 project map against the reworded AC-001

```
schema: 1
version: 1
status: proposed 2026-10-05
based-on: REQUIREMENTS engineering/requirements/m0-m1.md (R-060, AC-001); DECISIONS D-091, D-042, D-010
refs: F-001, AC-001, R-060, D-091, D-042, D-010, D-052
supersedes: none
```

## 1. F-001 project map (AC-001), candidate fb25bee

The verification of 2026-10-03 (reports/verification-2026-10-03.md section 2, check 6) failed AC-001 against its text, not the system. The owner chose to reword AC-001 to the map as built (D-091, commit 09ec356: engineering/decisions.md, engineering/requirements/m0-m1.md, engineering/features/m0-foundations.md; no code changes).

Fresh-context verifier at fb25bee, in a throwaway clone: VERIFIED.

| # | Check | Result |
| --- | --- | --- |
| 1 | Two builds with an uncommitted file present | `project-map: 19 workflows, 107 screens, 321 files, 1048 connections, 101 commits, 0 broken references -> map/ (486 notes)` both times; `diff -r` empty, byte-identical; the uncommitted file appears nowhere in map/. PASS |
| 2 | One note per committed file | 321 notes in map/files; 932 tracked files less 485 under map/, 4 under .obsidian/ and 122 generated harness files (.claude/.workspace-link.json and the 121 it lists, tools/project-map/build.mjs:128-131) = 321. PASS |
| 3 | One note per screen and per workflow | screens 107 of 107 SCR- rows in engineering/ux/screens.md; workflows 19 of 19. PASS |
| 4 | Change logs, hub and connections | map/changes/2026-09.md and 2026-10.md; map/Home.md present. A link (tools/project-map/README.md:7 to engineering/ux/screens.md) and an import (src/collections/AuditEvents.ts:8 to src/modules/access/payload-access.ts) both appear in their file notes. PASS |
| 5 | `node --test tools/project-map/build.test.mjs` | 8 of 8 pass. PASS |
| 6 | Scope | 09ec356 touched only its three engineering records; fb25bee only map/. PASS |

Not checked: the Obsidian canvases beyond what build.test.mjs exercises; the 1,048 connections one by one (counts from the tool's summary, two spot-checked); graph.json (D-052, outside AC-001).

AC-001: PASS. F-001: Verified.
