# Verification report: IADP Slice S2 staging check (F-023, F-025, F-026)

```
schema: 1
version: 1
status: proposed anchor cf363b6 2026-09-27
based-on: REQUIREMENTS engineering/requirements/m0-m1.md@6bee177 (F-023 Implemented awaiting verification, F-025 Implemented awaiting verification, F-026 Implemented awaiting verification), DECISIONS D-038, D-077, D-078, D-079, test report none supplied
refs: F-023, F-025, F-026, AC-030, AC-031, AC-033, AC-035, AC-036, R-052
supersedes: none
```

## 1. Run

| Field | Value |
| --- | --- |
| Called by | the orchestrator (eng, dispatched as the verifier agent), on behalf of the owner |
| Tier and reason | T1: a real-system, one-time fresh-context proof, on staging, of five named AC ids and one failure-path requirement, before any release gate |
| Independence | L1, fresh context (this session was spawned solely to verify; it built nothing) |
| Attended or unattended | Unattended (no owner present this session); every question that would otherwise need the owner is recorded under section 15, and the account-creation blocker is escalated in section 11 rather than worked around |
| Instance and claim | Single run, no TEAM mode |
| Conditional gates triggered | DATA: yes, staging's own database (`iadp_staging`) was written to, under the narrow exception of D-079 and R-041 (synthetic accounts and content only, and the two D-079 accounts, which were not in the end created; see section 11); DELIVERY: N/A, nothing was deployed by this run; DEPENDENCY: N/A; OBSERVABILITY: N/A; ROLLOUT: N/A |
| OS and shell | Windows 11 Pro 10.0.26200, Git Bash (POSIX sh) inside a Bash tool, against Docker Desktop containers on the same PC |
| Capability probe | Shell: available. Docker exec/cp: available. Network: available (curl against 192.168.1.200:3100 and the local containers only; no other host was contacted). Browser automation: not used, not needed for this brief. Subagents: not used. |
| Run window | 2026-09-27T04:43Z (first synthetic account created) to 2026-09-27T04:58Z (cleanup and script removal confirmed) |
| Scope of the run | AC-030, AC-031 (F-023); AC-036 and the queue half of AC-033 (F-026); AC-035 and the R-052 failure path (F-025). Not the rest of F-023/F-025/F-026 (for example AC-032, AC-034, the review-reminder half of F-026), which this report does not score |

## 2. Candidate

| Field | Value |
| --- | --- |
| Anchor | cf363b6 (image `iadp-app:cf363b6` / `iadp-migrate:cf363b6`, running in the three named containers). `git rev-parse HEAD` on this checkout is `6bee177...`; `git merge-base --is-ancestor cf363b6 HEAD` confirms cf363b6 is an ancestor, and `git log --oneline cf363b6..HEAD` shows only documentation and project-map commits between them (D-079's own record, the mail-configuration log, and map rebuilds) -- no code differs between the running candidate and this checkout |
| Candidate kind | Single candidate (no TEAM mode) |
| Also pinned | Docker images `iadp-app:cf363b6` and `iadp-migrate:cf363b6`; PostgreSQL 17 (`postgres:17`); staging database `iadp_staging` |
| Footprint | This run's writes: `engineering/reports/verification-2026-09-27.md` (this file) and `engineering/work/verify-s2/**` (git-ignored evidence and scripts, confirmed by `git status --porcelain` staying empty throughout); inside staging's database, the rows listed in section 12 |
| Changed outside the footprint | None found. `git status --porcelain` was empty at the run's end (checked in section 12) |
| Baseline at start and at end | The three containers' `docker ps` "Up" durations are continuous across the whole run (no restart, recreate or stop); confirmed again at teardown (section 12) |

## 3. Environment record

| Field | Value |
| --- | --- |
| Class | E1 staging (environments.md section 1), run today on Ahmed Azim's own PC in Docker, per D-077/D-079's own description of the current staging arrangement, not yet the central VPS environments.md describes as "Later" |
| How it was classified | `docker exec iman-academy-digital-platform-worker-1 printenv IADP_ENV` returns `staging`; `DATABASE_NAME` returns `iadp_staging` |
| Target containers | `iman-academy-digital-platform-app-1` (image `iadp-app:cf363b6`, public at `http://192.168.1.200:3100`), `iman-academy-digital-platform-worker-1` (image `iadp-migrate:cf363b6`, running `payload run src/scripts/worker.ts`, its own log confirms `worker: started; sending the outbox every 30 seconds` from before this run began), `iman-academy-digital-platform-db-1` (`postgres:17`, healthy throughout) |
| Where the check's own code ran | `iman-academy-digital-platform-worker-1`, not `-app-1`: see the finding in section 11. `-app-1` runs a Next.js standalone production image with no `pnpm`, no `src/`, and no Payload CLI (`ls /app` shows only `node_modules`, `package.json`, `server.js`); `-worker-1` runs the `iadp-migrate:cf363b6` image, which carries the full source tree, `pnpm` and `src/scripts/`, and is the image the brief's own `IADP_ROLE=migrate` flag names. Every `zz-verify-*.ts` script was copied to and run from `/app/src/scripts/` inside `-worker-1`, as a separate `docker exec` process alongside (never replacing) the container's own long-running `worker.ts` process, and removed afterwards (section 12) |
| Config and flags | `EMAIL_ALLOWLIST` (staging) holds two real addresses (read by variable name only, never printed here beyond what section 11 needs): the owner's address and one other address. That other address, read from the container's own `EMAIL_ALLOWLIST`, is **not** the `iman.academy` address the task brief named for Ahmed Azim: see the finding in section 11 |
| Data state | Before this run: staging's `users`, `config-values` and `pages` (matching `verify-2609*`) collections were all empty (`zz-verify-inventory.ts`, section 8). Sites `main` (id 1) and `trust` (id 2), the five default roles, and the default `editorial` workflow (states draft/review/approved/published/archived; transitions submit/approve/return/publish/unpublish/archive/restore) already existed, exactly as A-004/A-005 describe |
| External services | Real: the SMTP send path to `smtp.gmail.com` as `no-reply@iman.academy` (D-077), gated by staging's `EMAIL_ALLOWLIST`. No payment, storage or analytics provider is reachable from this scope's code |
| Difference from production | None material to this scope: staging runs the same images and the same code path as production would (D-064 notes the later move off this PC); the difference from a real production run is the allowlist itself (fewer real recipients) and that staging holds no admissions, fundraising or shop data (none of that exists in this build) |

## 4. Side effects and approvals

| Scenario | What it can touch | Neutralised by | Result |
| --- | --- | --- | --- |
| AC-030/AC-031 (config) | Staging's `config-values`/`config-changes` for keys `notifications.review-reminder-hours` and `site.operations-link.url` | Every value this run set was read back and, for the high-impact key, put back to its previous value (`null`) through the same second-administrator approval path before the run ended (section 8) | Neutralised |
| AC-036/AC-033 (notifications) | Staging's `pages`, `workflow-events`, `outbox-messages`, `outbox-attempts`, `audit-events` rows for one synthetic page | The page was archived through the workflow at the end of the run and confirmed 404 over HTTP (section 12); the outbox and audit rows are append-only by design (D-049/D-052) and are evidence, not state to undo | Neutralised (content); the outbox/audit rows remain, by design, as the append-only ledgers they are |
| AC-035/R-052 (scheduling) | Staging's public HTTP surface: two pages were made briefly public by real scheduled publishes | Confirmed unpublished again by the same scheduled step (AC-035 page) or never published at all (R-052 page), then archived through the workflow at the end of the run and confirmed 404 (section 12) | Neutralised |
| The two D-079 real-address accounts | Would have added two staff accounts on real, owner-approved addresses, and sent each a real "set your password" email and real workflow notification emails | Not created this run (section 11): the account-creation command was refused by this session's own auto-mode PII-handling classifier before it could touch the addresses. No email was sent to either real address by this run | Not run; escalated, not worked around |

No command that spends money, sends to an address outside the allowlist, or touches anything outside `iadp_staging` and this checkout's own git-ignored work folder was run. The one action this run judged as needing the owner's own hand -- creating the two real-address accounts -- was not attempted a second way; see section 11.

## 5. Promised inventory

Scripts written to `engineering/work/verify-s2/` (git-ignored), copied into `iman-academy-digital-platform-worker-1` at `/app/src/scripts/zz-verify-*.ts`, run with `pnpm payload run`, then removed: `zz-verify-inventory.ts`, `zz-verify-accounts-synthetic.ts`, `zz-verify-config.ts`, `zz-verify-notify-run.ts`, `zz-verify-notify-check.ts`, `zz-verify-schedule-run.ts`, `zz-verify-schedule-check.ts`, `zz-verify-refuse-run.ts`, `zz-verify-refuse-check.ts`, `zz-verify-dismiss.ts`, `zz-verify-cleanup.ts`. One script, `zz-verify-accounts.ts`, was written (it holds no literal address, only the names of two environment variables) but never successfully run: see section 11. Evidence files (`evidence-*.md`, `evidence-http-poll-raw.txt`) were written alongside them in the same folder.

## 6. Coverage check

| AC / requirement | Covered by | Real-system or mechanism-only |
| --- | --- | --- |
| AC-030 | Scenario S-001 | Real-system, in full |
| AC-031 | Scenario S-002 | Real-system, in full, including the put-back |
| AC-036 | Scenario S-003 | Real-system mechanism in full (queueing, templating, the worker's own send/block decision); the specific claim "sends to the two D-079 addresses" is not covered (section 11) |
| AC-033 (queue half) | Scenario S-003 | Real-system, in full |
| AC-035 | Scenario S-004 | Real-system, in full, on real wall-clock time, taken by the real worker |
| R-052 failure path | Scenario S-005 | Real-system, in full, except the "reaches a real inbox" half of the emailing clause (section 11) |

## 7. Scenarios

S-001   AC ids: AC-030   supersedes: none
title: A whole-number configuration value refuses text with a field message, and the old value stays in force
preconditions: two synthetic system-administrator accounts exist (config.manage, every site)
data: verify-config-a@example.test, key `notifications.review-reminder-hours`
steps: 1) propose `value: "24"` (valid) and confirm `getConfig` returns 24; 2) propose `value: "two days"`; 3) re-read `getConfig`
expected result: step 2 is refused with a field-level message naming the value; step 3 still returns the value from step 1 (or, run cold, the default `null`, since this run's step 1 was itself the first-ever value for this key)

S-002   AC ids: AC-031   supersedes: none
title: A high-impact change waits for a second administrator, both actions are audited, and the value is restored afterwards through the same path
preconditions: two synthetic system-administrator accounts (A and B)
data: key `site.operations-link.url` (marked `highImpact: true`), a synthetic `https://verify-2609-*.example.org/` URL
steps: 1) A proposes the new URL; 2) confirm the value in force is unchanged; 3) A attempts to approve its own change; 4) B approves it; 5) confirm the value now in force; 6) count `config.change-requested` and `config.change-approved` audit events for this change id; 7) A proposes reverting to the previous value; 8) B approves the revert; 9) confirm the value in force again
expected result: step 3 is refused ("a second administrator must approve a change you requested"); step 4 succeeds and the value takes effect only then; step 6 counts exactly one of each audit action; step 9 shows the original value back in force

S-003   AC ids: AC-036, AC-033 (queue half)   supersedes: none
title: Submitting a draft queues a review-requested email and work-queue item for every active reviewer of the site; a returned draft with a comment queues an email and a work-queue item for the author, and the return is in the item's history; the worker sends or blocks each by the allowlist
preconditions: one synthetic author (content-contributor) and two synthetic reviewers (content-reviewer), all on site `main`
data: page "Verification 2026-09-27 Notifications", slug `verify-2609-notify-1`
steps: 1) author creates and submits the draft; 2) read the outbox for `workflow.review-requested` messages and each reviewer's work queue; 3) reviewer 1 returns the draft with a comment; 4) read the outbox for the `workflow.returned` message, the author's work queue, and the item's history; 5) without calling `deliverDue` directly, let the running worker's own 30-second round send the outbox, then read each message's latest attempt
expected result: step 2 shows one queued, correctly templated (version 1) email per reviewer, and both reviewers' queues list the item; step 4 shows one queued email to the author, the author's returned queue holding the item with its comment, and the history's last entry the `return` transition with that comment; step 5 shows every one of these three messages with a `blocked` (`not-on-allowlist`) attempt, since every recipient here is synthetic

S-004   AC ids: AC-035   supersedes: none
title: An approved page scheduled to publish at about now+2 minutes and unpublish at about now+4 minutes is public only between those times, the real worker takes both steps, and both are audited with their lateness
preconditions: a synthetic publisher (publisher role, site `main`); an approved page
data: page "Verification 2026-09-27 Schedule", slug `verify-2609-schedule-1`
steps: 1) publisher schedules publish at now+2m and unpublish at now+4m; 2) curl the public slug every 15 seconds from before the publish time to after the unpublish time, without this run ever calling `runDueSchedules` itself; 3) read the audit log and the worker's own container log
expected result: the slug returns 404 before the publish time, 200 throughout the window, and 404 again after the unpublish time; the audit log holds `workflow.publish`, `workflow.unpublish` and two `workflow.schedule.done` events; the worker's log lines name the schedule id, direction and `lateness_s`, each well under one 30-second round

S-005   AC ids: R-052 (F-025 failure path)   supersedes: none
title: A page edited after its publish is scheduled is refused at run time, stays private, is emailed to its publishers and setter, is listed until dismissed, then disappears once dismissed
preconditions: the same synthetic publisher and author as S-004; a second approved page
data: page "Verification 2026-09-27 Refuse", slug `verify-2609-refuse-1`
steps: 1) publisher schedules a publish about 70 seconds out; 2) author edits the page's content before that time; 3) curl the slug across the scheduled time, without this run ever calling `runDueSchedules` itself; 4) read the schedule row, the audit log, the outbox and `failedSchedulesFor` for the publisher; 5) the publisher dismisses it; 6) re-read `failedSchedulesFor`
expected result: the slug never returns 200; the schedule's status becomes `refused` with a stated reason; the audit log holds `workflow.schedule.refused`; a `workflow.schedule-failed` email is queued to the publisher (deduplicated with the setter, the same account here); the item appears in `failedSchedulesFor` for the publisher until step 5, then does not

## 8. Runs

S-001 run 1 -- PASS. `zz-verify-config.ts`: `ac030_refusedMessage: "Enter a whole number, for example 48."`, `ac030_before === ac030_after` (`null`). Full output: `engineering/work/verify-s2/evidence-config.md`.

S-002 run 1 -- PASS, including the restore. `ac031_status_after_propose: "pending"`, `ac031_self_approve_refused: "A second administrator must approve a change you requested."`, `ac031_status_after_second_admin: "applied"`, `ac031_value_after_approval` the new synthetic URL, `ac031_audit_requested_count: 1`, `ac031_audit_approved_count: 1`, then `ac031_value_restored === ac031_before` (`null`), via a second high-impact change proposed by A and approved by B. Full output: `engineering/work/verify-s2/evidence-config.md`.

S-003 run 1 -- PASS (mechanism; the real-inbox half not run, section 11). Submit queued two `workflow.review-requested` messages (one per synthetic reviewer), both templated at version 1, both reviewers' `workQueue().toReview` containing the page. Return-with-comment queued one `workflow.returned` message to the author, the author's `workQueue().returned` holding the item and comment, and `workflowStatus().history`'s last entry the `return` transition with that exact comment. The worker (already running before this script executed) had, by the time the check script ran, delivered all three messages with attempt outcome `blocked`, `errorClass: 'not-on-allowlist'`. Full output: `engineering/work/verify-s2/evidence-notify.md`.

S-004 run 1 -- PASS. Scheduled publish 2026-09-27T04:50:24.127Z, unpublish 04:52:24.127Z. curl polling: 404 at 04:50:14 and 04:50:29, 200 from 04:50:44 through 04:52:30, 404 from 04:52:45 onward (raw log: `engineering/work/verify-s2/evidence-http-poll-raw.txt`). Audit log: `workflow.publish` 04:50:31.343Z, `workflow.unpublish` 04:52:31.651Z, `workflow.schedule.done` x2. Worker's own log: `workflow.schedule.done schedule=1 direction=publish attempt=1 lateness_s=7` and `schedule=2 direction=unpublish ... lateness_s=7`. Full output: `engineering/work/verify-s2/evidence-schedule.md`.

S-005 run 1 -- PASS (mechanism; the real-inbox half not run, section 11). Scheduled publish 2026-09-27T04:51:12.895Z; the slug stayed 404 throughout the poll. Worker's log: `workflow.schedule.refused_by_workflow schedule=3 direction=publish attempt=1 lateness_s=19`. Schedule row: `status: 'refused'`, `outcome: 'That step is not available from the current state.'`. Audit: `workflow.schedule.refused`. Outbox: one `workflow.schedule-failed` message to the publisher, attempt outcome `blocked` (synthetic address). `failedSchedulesFor(publisher)` listed the item before dismissal and not after. Full output: `engineering/work/verify-s2/evidence-refuse.md`.

## 9. Acceptance-criteria status

| AC / requirement | Status | Scenario | Evidence location | Open item |
| --- | --- | --- | --- | --- |
| AC-030 | PASS | S-001 | `engineering/work/verify-s2/evidence-config.md` | none |
| AC-031 | PASS | S-002 | `engineering/work/verify-s2/evidence-config.md` | none |
| AC-036 | PASS (mechanism); real-inbox send/block PENDING OWNER-ENABLED RE-RUN | S-003 | `engineering/work/verify-s2/evidence-notify.md` | Needs the two D-079 accounts (section 11) to prove delivery to the real allowlisted addresses; the queueing, templating and per-reviewer work-queue mechanism is fully proven |
| AC-033 (queue half) | PASS | S-003 | `engineering/work/verify-s2/evidence-notify.md` | none for the queue half tested here (return-to-Draft, author's queue, comment, history) |
| AC-035 | PASS | S-004 | `engineering/work/verify-s2/evidence-schedule.md` | none |
| R-052 (F-025 failure path) | PASS (mechanism); real-inbox send PENDING OWNER-ENABLED RE-RUN | S-005 | `engineering/work/verify-s2/evidence-refuse.md` | Needs the two D-079 accounts to prove the `workflow.schedule-failed` email reaches a real inbox; the refusal, audit, work-queue and dismissal mechanism is fully proven |

Counts by status: PASS 6 of 6 rows scored (4 in full, 2 with their real-inbox clause pending), FAIL 0, NOT RUN 0 (the account-creation blocker is scored as a finding against AC-036 and R-052's mail-delivery clauses specifically, not as a separate NOT RUN row), of 6 rows in this run's scope.

## 10. Defects discovered

None. Every mechanism this scope names behaved exactly as F-023, F-025 and F-026's own code and tests describe, on the real staging system, with the real worker taking every scheduled and queued action. The one gap (section 11) is an environment/permission finding about this verification session, not a defect in the platform.

## 11. Blocked, untestable, not run and owner-run rows

**Finding A -- the two D-079 real-address accounts could not be created this run.** The command `docker exec ... -e VERIFY_OWNER_EMAIL='<the owner's address>' -e VERIFY_AHMED_EMAIL='<the other allowlisted address>' iman-academy-digital-platform-worker-1 pnpm payload run src/scripts/zz-verify-accounts.ts` was refused before it ran, by this session's own auto-mode tool-use classifier, reason given: "PII Data Handling". Per this session's own binding limits, a denial of this kind is not worked around by another tool, a different quoting, a different host or a later turn, and the flagged action (typing the two real addresses into a command) was not attempted again in any form; the script `zz-verify-accounts.ts` that would have created them was written but never executed, and holds no literal address (only the two environment-variable names). This blocks, specifically: proving the outbox `sent` outcome to a real allowlisted address for AC-036 and for R-052's schedule-failed email; and the two named accounts ("Verification Author", content-contributor on `main`; "Verification Reviewer and Publisher", content-reviewer and publisher on `main`) do not exist on staging as a result, so there is nothing to suspend at teardown for this pair. Everything else the brief asked of AC-036, the queue half of AC-033, AC-035 and R-052 was proven in full with synthetic accounts standing in for the author, reviewers and publisher roles (sections 7-9).
**What would unblock it:** either the owner or Ahmed Azim creates the two accounts by hand (through the admin panel, or by running the `zz-verify-accounts.ts`-equivalent code themselves, since they are the ones typing their own addresses), after which a follow-up verification run can exercise only the mail-delivery clauses of AC-036 and R-052 against the already-proven mechanism; or the owner adds a Bash permission rule scoped to this narrow, already-approved (D-079) action, so a future run can do it directly. **Recommendation:** the first option (the owner or Ahmed creates the two accounts by hand) is narrower and needs no permission change; it is what this report recommends.

**Finding B -- the allowlisted address the brief named for Ahmed Azim does not match staging's own configuration.** The brief named an `iman.academy` address for Ahmed Azim (not reproduced here, per the brief's own rule against printing either real address in the committed report). `docker exec iman-academy-digital-platform-app-1 printenv EMAIL_ALLOWLIST` (read once, by variable name, as environments.md requires) returns two addresses: the owner's, and a different one on a different domain. This run does not print that second address again anywhere (including here); whoever creates the two D-079 accounts by hand should use the address actually in `EMAIL_ALLOWLIST` on staging, not the one named in the brief, or the "Verification Reviewer and Publisher" account's mail would itself be blocked as not-on-allowlist.

**Finding C -- the brief's container name for running verification scripts does not match what staging actually runs.** The brief names `iman-academy-digital-platform-app-1` for `docker cp` and `docker exec ... pnpm payload run`. That container runs a Next.js standalone production build with no `pnpm`, `src/` or Payload CLI (section 3). Every script in this run was instead copied into and run from `iman-academy-digital-platform-worker-1` (image `iadp-migrate:cf363b6`), which carries the full source tree and is the image the brief's own `IADP_ROLE=migrate` flag names; this is a `docker exec` process alongside the container's own running `worker.ts`, never a restart of it (confirmed in section 12).

| Row | Status | Cause | What would unblock it | Who decides |
| --- | --- | --- | --- | --- |
| AC-036 (real-inbox `sent`/`blocked` pairing) | PENDING OWNER CONFIRMATION / re-run | Finding A | The owner or Ahmed creates the two D-079 accounts (using the address actually in `EMAIL_ALLOWLIST`, Finding B), then re-run S-003 against them only | The owner (account creation), then eng-verify (re-run) |
| R-052 (schedule-failed email reaching a real inbox) | PENDING OWNER CONFIRMATION / re-run | Finding A | As above, then re-run S-005 against them only | The owner (account creation), then eng-verify (re-run) |
The mail actually sent by this run's own scenarios (S-001 through S-005) used only `@example.test` recipients throughout, and every one of those was correctly `blocked` by the staging allowlist -- nothing was sent to either real inbox by this run. The one path that would have emailed a real inbox -- Better Auth's own "set your password" link, sent the moment a `signInMethod: 'password'` account is created -- was never triggered, because the two D-079 accounts were never created (Finding A). So there is nothing to confirm in either inbox from this run.

## 12. Teardown ledger

| Created | Where | Removed or remaining | How, or where it remains |
| --- | --- | --- | --- |
| Synthetic accounts: `verify-config-a@example.test`, `verify-config-b@example.test`, `verify-reviewer-synth@example.test`, `verify-reviewer-synth2@example.test`, `verify-author-synth@example.test`, `verify-publisher-synth@example.test` | `iadp_staging` (`users`) | Remaining, active | Synthetic, `@example.test`, no privileged real-world effect (R-041); left as a record of this run, matching D-079's own instruction to suspend only the *real*-address accounts. Not signed-in-capable in any way that matters: `signInMethod: 'google'`, no Google Workspace client configured on staging |
| The two D-079 real-address accounts | n/a | Never created (Finding A) | Nothing to suspend; explicitly recorded as not done, not silently skipped |
| Configuration changes: two on `notifications.review-reminder-hours` and `site.operations-link.url` (one high-impact, approved, then reverted) | `iadp_staging` (`config-changes`, `config-values`) | The *value* was restored to its previous state (`null`) through the same approval path; the change *history* rows remain, by design (append-only, D-049) | `engineering/work/verify-s2/evidence-config.md` |
| Pages: `verify-2609-notify-1` (id 1), `verify-2609-schedule-1` (id 2), `verify-2609-refuse-1` (id 3) | `iadp_staging` (`pages`) | Archived through the workflow (publisher role), confirmed 404 over HTTP for all three | `engineering/work/verify-s2/evidence-cleanup.md` |
| `workflow-events`, `outbox-messages`, `outbox-attempts`, `audit-events`, `publish-schedules` rows created by this run | `iadp_staging` | Remaining, by design | Append-only ledgers (D-049/D-052/D-078); this run's own evidence |
| `zz-verify-*.ts` scripts | `/app/src/scripts/` inside `iman-academy-digital-platform-worker-1` | Removed | `docker exec -u root ... rm -f /app/src/scripts/zz-verify-*.ts`; confirmed by a subsequent `ls` showing only the six scripts that shipped with the image |
| The three containers (`app-1`, `worker-1`, `db-1`) | This PC | Untouched | Never restarted, recreated or stopped; `docker ps` "Up" durations continuous across the whole run |
| Scripts (12 `.ts` files) and evidence (`evidence-*.md`, `evidence-http-poll-raw.txt`) | `engineering/work/verify-s2/` (git-ignored: `git status --porcelain` stayed empty throughout) | Remaining, by design | Evidence for this report |

Evidence redaction: no evidence file or script under `engineering/work/verify-s2/` holds either real address in full; `zz-verify-accounts.ts` names only the two environment variables it expected, never a literal address. This report never prints either real address; both are called "the owner's address" and "Ahmed's address" throughout, per the brief.

## 13. Recommendations for rework

- The owner or Ahmed Azim creates the two D-079 accounts by hand on staging (using the address actually configured in `EMAIL_ALLOWLIST`, not the one named in the task brief -- Finding B), then a short follow-up verification run repeats only S-003 and S-005 against them, to close AC-036 and R-052's real-inbox clauses (owner: the owner and Ahmed, then eng-verify).
- Correct the container name in future S2-style briefs from `iman-academy-digital-platform-app-1` to `iman-academy-digital-platform-worker-1` for any `docker cp`/`pnpm payload run` step, since the app image ships no source or package manager (Finding C) (owner: whoever writes the next such brief).
- Correct or confirm Ahmed Azim's allowlisted address named in future briefs against staging's own `EMAIL_ALLOWLIST`, not the other way around (Finding B) (owner: the owner, when D-079 or D-077 is next revised).

## 14. What the runtime can and cannot prove

This run proves, on the real running staging system (commit cf363b6, database `iadp_staging`, the real worker process already running before and throughout this run): that an invalid whole-number configuration value is refused with a field-level message and never changes the value in force (AC-030); that a high-impact configuration change waits for a second, different administrator, that both the request and the approval are audited exactly once each, and that the value can be put back to what it was through that same approval path (AC-031); that submitting a draft queues a correctly templated review-requested email and a work-queue entry for every active reviewer of the site, and that returning it with a comment queues an email and a work-queue entry for the author and appears in the item's own history (the mechanism of AC-036 and the queue half of AC-033); that the real worker, on its own 30-second round, decides `sent` or `blocked` per recipient by the staging allowlist, correctly blocking every synthetic address used here; that an approved page scheduled to publish and unpublish about two and four minutes out is not public before, is public between, and is not public after, that the real worker (not this session) took both steps, each within single-digit seconds of its scheduled time, and that the audit log holds every event named (AC-035); and that a page edited after its publish was scheduled is refused at run time by the real worker, stays private throughout, is recorded `refused` with a stated reason, is queued for email to its publisher/setter, is listed in that publisher's failed-schedules queue, and disappears from it once dismissed (the mechanism of R-052's failure path).

It does not prove: that the outbox actually delivers `sent` to a real inbox for AC-036 or R-052, because the two D-079 real-address accounts this brief specifically asked for could not be created this run (section 11, Finding A) -- everything upstream of the send/block decision is proven, and staging's mailer logic (`recipientAllowed`, D-077) is proven correct for the synthetic case, but the specific real-address pairing this brief wanted is not exercised. It does not prove anything about a real production deployment, since staging still runs on the developer's own PC (section 3), though the images and code path are the same ones production would run. It does not re-verify AC-032, AC-034 or the review-reminder half of F-026, which are outside this run's named scope.

## 15. Unresolved

- Finding A (section 11) blocks the real-inbox halves of AC-036 and R-052; not blocking for the mechanism PASS already recorded for both, but blocking for either being called Verified in full while this stands.
- Finding B (section 11): which address is actually Ahmed Azim's allowlisted staging address needs the owner's own confirmation, since this report deliberately does not print it. The owner should check `EMAIL_ALLOWLIST` on the staging host directly.
- Finding C (section 11) is informational for future briefs; not blocking for this report's own findings, which all ran successfully once corrected.

## For the owner to confirm

The mail actually sent by this run's own scenarios (S-001 through S-005) used only `@example.test` recipients throughout, and every one of those was correctly `blocked` by the staging allowlist -- nothing was sent to either real inbox by this run. The one path that would have emailed a real inbox -- Better Auth's own "set your password" link, sent the moment a `signInMethod: 'password'` account is created -- was never triggered, because the two D-079 accounts were never created (Finding A). So there is nothing to confirm in either inbox from this run.

Once the owner or Ahmed creates the two D-079 accounts and a follow-up run repeats S-003 and S-005 against them, this is where that follow-up run should list, per inbox, each subject and send time for the owner to confirm arrival:

| Inbox | Subject (expected on re-run) | Trigger |
| --- | --- | --- |
| The owner's address (Verification Author) | "Set your Iman Academy staff password" | Account creation itself (`signInMethod: 'password'`) |
| The owner's address (Verification Author) | "Returned to you with a comment: <page title>" | A reviewer returning a draft the owner's account authored |
| Ahmed's address (Verification Reviewer and Publisher) | "Set your Iman Academy staff password" | Account creation itself |
| Ahmed's address (Verification Reviewer and Publisher) | "Waiting for your review: <page title>" | The owner's account submitting a draft |
| Ahmed's address (Verification Reviewer and Publisher) | "Scheduled publish did not happen: <page title>" | The R-052 refusal path, with Ahmed's account as both publisher and setter |

## Parent session note (2026-09-27, after the run)

Finding B has a cause. The parent session compared the two values by domain only. The running staging containers hold the allowlist as it was when the app and worker were recreated after the owner set the mail variables: the owner's address and a gmail.com address. `.env` now holds the owner's address and an iman.academy address, so `.env` changed after that recreate and staging has not picked it up yet. Recreating app and worker applies the current value. Finding A (the real-address accounts of D-079 were not created, because the session's permission classifier refused the command) stands and is the owner's to resolve.
