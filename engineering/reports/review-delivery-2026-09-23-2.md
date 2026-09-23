schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T10:40Z
status: snapshot (REVIEW_REPORT, re-review)
based-on: the nine delivery specs at version 2 (revised 2026-09-23T10:09Z and 10:12Z), the local CI (tools/ci/, .githooks/pre-push), review-delivery-2026-09-23.md; two reviewer agents, fresh contexts, independence L2

# Re-review of the delivery specs

This follows [the first review](review-delivery-2026-09-23.md). Two reviewers who wrote none of the files checked every earlier finding against version 2, and looked for new defects. Afterwards the orchestrator checked each new finding against the files and fixed the ones that did not need the owner. Those fixes are listed below, with their evidence.

- **Reviewer A** covered infrastructure.md, environments.md, release-runbook.md, dependencies.md and the local CI. Verdict: ACCEPT WITH CONDITIONS. Of RF-A1 to RF-A27, 26 are closed and 1 was partly closed (RF-A24). It found 8 new findings: 2 HIGH, 3 MEDIUM and 3 LOW.
- **Reviewer B** covered migration-plan.md, telemetry.md, analytics.md, flags.md and test-strategy.md. Verdict: CHANGES REQUIRED. Of RF-B1 to RF-B32, 30 are closed and 2 were partly closed (RF-B5 and RF-B27). It found 6 new findings: 1 CRITICAL, 2 HIGH, 1 MEDIUM and 2 LOW.

## New findings and what happened to each

| Key | Sev | Finding | State after the re-review |
| --- | --- | --- | --- |
| RB-1 | CRITICAL | The committed baseline screenshots in `engineering/ux/baseline/` show identifiable children. gallery-1440.png and home-1440.png were confirmed, which is 2 of 22 opened. They sit on main, dev-ahmed and dev-azim on GitHub, from commit 9e5d77f. test-strategy.md called this a possibility | **Decided: kept, as an accepted risk (D-051).** test-strategy.md states it as a confirmed fact. No file was removed and no history was rewritten |
| RA-1 / RB-2 | HIGH | migration-plan.md said PostgreSQL 18 was proposed, with 17 as the fallback. That reverses DP-053 and the other specs (RF-A24, RF-B27) | Fixed: migration-plan.md sections 1 and MG-006, and its changes entry |
| RB-3 | HIGH | The restore sign-in check differed between the two specs. migration-plan.md section 12 used a synthetic account made after the restore, which proves nothing about the restored identity rows. release-runbook.md 4B step 9 used an account that already existed in the backup | Fixed: section 12 step 5 now uses an account that already existed in the backup, the same check as the runbook |
| RA-2 | HIGH | The local CI's built-in secret scan missed unquoted `KEY=value` lines (.env files, shell and YAML) | Fixed: a pattern for unquoted values, with tests for three real shapes and four prose or placeholder shapes. The whole history (10 commits) and the uncommitted changes raise no false alarm |
| RA-3 | MEDIUM | On Windows the gitleaks range for a new branch was split by the shell | Fixed: only pnpm runs through a shell, and every other command gets its arguments whole |
| RA-4 | MEDIUM | The map check passed silently for a pushed branch that was not checked out | Fixed: such a push now fails with a message to push each branch from its own checkout. Tested in a scratch clone |
| RA-5 | MEDIUM | dependencies.md said 50 + 24 = 64 | Fixed: recounted from the Licence source column as 44 npm + 20 gh = 64 |
| RB-4 | MEDIUM | The release-runbook.md header cited migration-plan.md@1 and telemetry.md@1 | Fixed: both now cite @2, as does the RF-A23 entry in infrastructure.md |
| RA-6 | LOW | The gitleaks path does not exclude `map/`, but the built-in path does | Open. Scanning more is safe, and the exclusion cannot be tested here without gitleaks. It is revisited when gitleaks is installed (DPX-8) |
| RA-7 | LOW | infrastructure.md described the map check as `build.mjs --json` | Fixed: it now describes the in-process build and the one-branch rule |
| RA-8 | LOW | A missing pnpm gave an empty failure message | Fixed: the message now names the command that could not run |
| RB-5 | LOW | The outbox split (R-DA-5) was put into the data model before eng-architect confirmed it | **Decided: accepted (D-052)** |
| RB-6 | LOW | architecture.md section 10 still rehearsed restores on staging | Fixed: it now says the restore target (D-044). The introduction points to D-045 to D-050 |
| RF-B5 | was PARTLY | The D-042 hook tests H1 to H5 were specified but not written | Fixed: `tools/project-map/hooks.test.mjs` has 6 tests, all passing. H4 found a real defect: after a rebase the map was never rebuilt, because git runs post-rewrite before removing the rebase folder. Fixed in `.githooks/update-map` version 3 and `post-rewrite` version 3 |

## Evidence for the fixes

- The tests: `node --test tools/ci/local-ci.test.mjs tools/project-map/hooks.test.mjs tools/project-map/build.test.mjs` printed `tests 16, pass 16, fail 0`. Before the hook fix, H4 failed with `actual: false, expected: true` on the freshness check.
- The local CI on this repository printed all four stages as pass: map-tests with 16 of 16, map-fresh with 1039 notes matching, the secret scan, and the application stage as not yet.
- A push simulation in a scratch clone gave these results:
  - a clean push exited 0;
  - a commit with a password in a connection string exited 1, naming the file and the kind, never the value;
  - a commit made with the hooks off exited 1, reporting a stale map;
  - a branch deletion exited 0;
  - a push that also sends a branch that is not checked out exited 1.

## Owner decisions this re-review adds

1. The screenshots of children (RB-1): kept as an accepted risk, D-051 (owner, 2026-09-23).
2. The outbox split (RB-5, R-DA-5): accepted, D-052 (owner, 2026-09-23).

The revisions also raised these, which are still open: DS-4 (the Organization plan, and whether `code-imanacademy` is an organisation account), DS-14, DS-15, DS-16, DPX-1 to DPX-8, Q-D5, Q-F8 and Q-T1 to Q-T5.
