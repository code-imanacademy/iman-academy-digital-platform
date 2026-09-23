schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:54Z
status: proposed
based-on: infrastructure.md@1 and environments.md@1 (proposed, this run), architecture.md@2 (sections 9, 10, 12, 13), decisions-architecture.md (D-017, D-026, D-027, D-034, D-040, D-041, proposed), requirements/cross-cutting.md@1 (R-021, R-029, R-041, R-053, R-299, AC-188), requirements/m0-m1.md@1 (R-062, R-063, R-096, AC-003, AC-005, AC-048, AC-049), features/m1-platform-and-cutover.md@1 (F-036), open-questions/m0-m1.md@1 (U-002, U-003, U-004, U-011, U-012, U-021), .claude/rules/wordpress-migration.md
writer: eng-devsecops

# Release runbook (RELEASE_RUNBOOK): the platform application, Milestone 1

```
RELEASE_RUNBOOK  iadp-platform  version 1   status: proposed
based on: INFRASTRUCTURE_SPEC@1, ENVIRONMENT_SPEC@1; MIGRATION_PLAN and TELEMETRY_SPEC not yet written
target: E1 staging and E3 production (environments.md)
rollback mechanism: 1 redeploy the previous digest (the default); 4 restore from backup (data loss or a failed migration)
```

The executable procedures for Milestone 1: release, rollback, the migration step, backup and restore, incident response, emergency maintenance and the cutover from WordPress. Nothing here has been run: no environment exists yet, so every procedure is prepared and none is applied (section 11). The exact commands are written in F-003 into the deploy script (`deploy/`) and cited here as `path@anchor` once they exist. Until then each step states the action, not an invented command.

The designated administrator (today the owner, Clarification A3) must be able to run every procedure from this document alone (R-029). The rehearsals of section 10 prove it.

## 0. Conventions for every procedure

0.1 Classes. A0 is read-only. A3 is an outward step: the owner approves that occasion, naming the action, the environment, the image digest and the rollback path. Every A3 step here is marked A3. Steps marked OWNER-ONLY are done by the owner personally and never by an agent or a script on the owner's behalf.

0.2 Records. Before each A3 step write a `started` line (time, environment, digest, approval reference) and after it a `result` line (time, outcome, evidence), in the release record for that run.

0.3 Never retry a failed A3 step. Read the real state read-only, record PARTIAL or UNKNOWN, and choose with the owner between continuing forward, reversing and holding. Each of those is a new A3 step.

0.4 Confirm the target before anything else (A0). On the host, read the environment identity file and compare it with the environment you mean. Check the running digests of `web` and `worker`, the health endpoint, the free disk space and the time of the last successful backup. Database access for an administrator is only from the host, through the `db` container, as the role the procedure names. Stop if the identity does not match, if the last backup is older than 26 hours on production, or if disk space is below 20 percent.

0.5 One executor for the whole run, and one release at a time per environment.

## 1. Release

### 1A. Staging (automatic from `main`)

Triggered by every merge into `main` (environments.md section 6). The pipeline runs these steps with the staging deploy key.

| No | Step | Class | Expected result | Stop if |
| --- | --- | --- | --- | --- |
| 1 | Confirm the target is staging (0.4) | A0 | identity `staging` | anything else |
| 2 | Pull the new image by digest | E1 | digest present on the host | pull fails |
| 3 | Run `migrate` with the new digest under the owner role (procedure 3) | E1 | migration head as eng-data's plan states | any migration error: stop; do not retry |
| 4 | Start the new `web` beside the old one, wait for its health check, then stop the old one (DS-7) | E1 | new `web` healthy | not healthy within 120 seconds: stop the new one, keep the old one |
| 5 | Replace `worker` with the new digest | E1 | one `worker` running, jobs draining | two workers running at once |
| 6 | Post-change checks (section 9) and the visual comparison (CI stage 16) | A0 | all pass | any fails: staging is marked broken and the release does not go on to production |

### 1B. Production promotion (owner-executed)

Preconditions: the same digest passed 1A and section 9 on staging; the CI run for it shows stages 1 to 12 passed; every gate the release needs is PASS or WAIVED with a D- id; the owner has approved this promotion naming the digest (A3); no incident is open.

| No | Step | Class | Expected result | Stop if |
| --- | --- | --- | --- | --- |
| 1 | Announce the release window to the people the owner names | A0 | done | none |
| 2 | Confirm the target is production (0.4); record the current `web` and `worker` digests as the rollback digests | A0 | identity `production`; rollback digests recorded | identity mismatch |
| 3 | Take a fresh backup (procedure 4A, run now) and verify it | A3 | snapshot id recorded, check passes | backup or check fails: stop the release |
| 4 | Pull the new image by the staging-verified digest | A3 | digest present | pull fails |
| 5 | Run `migrate` (procedure 3) | A3 | migration head as planned | any error: stop; go to procedure 2, path B |
| 6 | Replace `web` by start-then-stop (DS-7) | A3 | new `web` healthy, old one stopped | not healthy in 120 seconds: stop the new one; the old one keeps serving |
| 7 | Replace `worker` | A3 | one `worker`, queue draining | two workers, or jobs failing |
| 8 | Tag the release in the repository as `release-YYYY-MM-DD-N` on the commit of the digest (by the owner, through the pull-request route, or by the promotion script as DS-3 decides) | A3 | tag created | tag rule refuses |
| 9 | Post-change checks (section 9) for the whole observation window | A0 | within thresholds | an abort criterion (section 9): procedure 2 |
| 10 | Record the release: digest, migration head, backup snapshot id, times, the approval reference | A0 | recorded | none |

## 2. Rollback

Choose the path by what failed. Containment order when users are harmed: switch off the exposure if a flag controls the feature (eng-feedback), then redeploy the previous digest if the data is still compatible (eng-data confirms), then restore or fix forward (eng-data).

Path A, application fault, schema compatible (mechanism 1, the default). Migrations follow expand then contract, so the previous image runs against the new schema (architecture section 13).

1. The owner approves the rollback naming the previous digest (A3).
2. Confirm the target (0.4).
3. Replace `web`, then `worker`, with the recorded rollback digest, as in 1B steps 6 and 7 (A3).
4. Run the post-change checks (section 9).
5. Record it, and open an incident record if users were affected (procedure 5).
Time to complete: target under 10 minutes. The time recorded at the staging rehearsal replaces this target (AC-003).

Path B, failed or harmful migration, or data damage (mechanism 4).

1. Put the site into maintenance (procedure 6, steps 1 to 3) so no new writes arrive.
2. Ask eng-data whether a forward fix exists. A forward fix is preferred when it loses nothing.
3. Otherwise restore the backup taken in 1B step 3 into a new database (procedure 4B, steps 3 to 8), under the owner role (A3). Writes made between that backup and the maintenance start are lost; list them from the logs for the owner.
4. Deploy the rollback digest against the restored database (A3), run the post-change checks, then leave maintenance.
A DOWN migration that was never run on a copy is not a rollback path.

## 3. Migration release step (expand then contract)

eng-data writes each migration and its plan (MIGRATION_PLAN, MG- ids). This procedure runs it.

1. A fresh verified backup exists from this release (1B step 3). On staging, the nightly backup of production is not used; staging is re-seeded.
2. Read eng-data's plan for this release: which phase it is (expand, backfill, switch or contract), the expected migration head, the lock and time budget, and whether the previous image still runs against the result.
3. Run the `migrate` service with the new digest. It connects as the owner role (D-040), which only `migrate` and the restore procedure receive. Web and worker never run as the owner.
4. Expand releases add tables, columns and indexes that the old image ignores. Contract releases (dropping or renaming what the old code used) run only in a later release, after the previous image is no longer a rollback target and eng-data confirms nothing reads the old shape.
5. On any error: stop. Do not re-run. Record PARTIAL or UNKNOWN from a read-only look at the migration table, and go to procedure 2, path B with the owner.
6. Record the migration head in the release record.

Each production migration is an A3 step authorised by the owner for that occasion (architecture section 13).

## 4. Backup and restore

### 4A. Nightly backup (automatic) and the pre-release backup

1. The `backup` service dumps the database with the read-only role (custom format), and copies the media as infrastructure.md section 9 says.
2. restic encrypts and uploads both to the second failure domain (DS-6), and verifies the new snapshot.
3. It reports success or failure to the alerting of eng-telemetry. A failure alerts the administrator. Two missed nights in a row is an incident (procedure 5).
4. Retention (proposed): 14 daily, 8 weekly, 12 monthly snapshots, pruned by restic after the new snapshot is verified.
Before a release the owner runs the same service once by hand (1B step 3).

### 4B. Restore, and the rehearsal that proves AC-005

The rehearsal runs on staging monthly and before each milestone release. It copies production data into staging, so each run is an A3 step the owner approves. Restoring into production uses the same steps with production as the target, and only after procedure 2 or 5 calls for it.

| No | Step | Class | Expected result | Stop if |
| --- | --- | --- | --- | --- |
| 1 | Record on production, at the backup time, the counts eng-data names for AC-005: published pages per site, posts, media references, redirects, form submissions, users, audit events. The nightly backup job writes these counts beside each snapshot, from the read-only role | A0 | counts stored with the snapshot id | counts missing: the rehearsal cannot prove AC-005 |
| 2 | Confirm the target is staging (0.4); start the clock | A0 | identity `staging` | anything else |
| 3 | Stop `web` and `worker` on staging | A3 | stopped | none |
| 4 | Create an empty database, and the three roles if absent, with the bootstrap superuser | A3 | empty database | database not empty |
| 5 | Restore the snapshot (last night's) with the password-manager copy of the backup key, into the empty database, as the owner role | A3 | restore finishes without errors | any error |
| 6 | Restore the media to the staging store | A3 | file counts match the snapshot | mismatch |
| 7 | Start `web` and `worker` on the production digest of that night; outbound email stays restricted to the staging allow-list | A3 | healthy | not healthy |
| 8 | Compare the counts of step 1 with the restored ones, and open the four baseline templates and ten sampled published pages on each site | A0 | equal counts; pages render as on production | any difference: record it, the rehearsal fails |
| 9 | Stop the clock; record the restore time against U-011 (recommended 4 hours) and the data loss window (backup time to the failure time assumed) against U-011 (recommended 24 hours) | A0 | times recorded | none |
| 10 | Wipe the staging database and media, re-seed synthetic data, and record the wipe (R-041) | A3 | staging holds synthetic data only | wipe not done the same day: this is an incident |

AC-005 passes when step 8 shows equal counts and the same published pages, and step 9 records the time. A rehearsal that cannot run is NOT RUN, never a pass.

## 5. Incident response (R-299, AC-188)

Who acts: the owner leads every incident. Ahmed Azim assists on staging and on diagnosis. Staff who notice a problem tell the owner by the channel the owner names (UNKNOWN until the owner names it; recorded in the first rehearsal).

Severity (proposed):

- S1: the public site is down or serving wrong or private content, personal data may be exposed, a staff account is compromised, or a secret leaked.
- S2: a core function fails (forms, publishing, sign-in) with the site still up.
- S3: a degraded function with a workaround.

Procedure:

1. Record the start time, who noticed and what was seen. Keep evidence: do not restart or clean up before logs, the running digests and the job states are copied (without personal data or secret values).
2. Classify the severity. For S1, the owner decides within 15 minutes whether to put the site into maintenance (procedure 6).
3. Contain, choosing what fits:
   a. Rapid revocation of one staff account (the rehearsed path of AC-188). In the admin panel, a system administrator suspends the platform account. Every session of that account ends on its next request (AC-027, D-034). Then remove or suspend the person's Google Workspace account, which stops new Google sign-ins (D-034; this is the Workspace administrator's action). Remove their SSH key from both hosts if they had one (A3 access change). Rotate every secret they could read (section 4 of environments.md; A3). Target: the platform account suspended within 15 minutes of the decision.
   b. If the compromised account is an administrator, or no administrator can sign in: the owner rotates `auth_secret` on production (A3). This ends every session for everyone at once. Staff then sign in again, and the compromised account is suspended by the owner. If even that fails, the owner suspends the account directly in the database from the host, as the owner role, recorded at once as an emergency D- (procedure 6, step 5).
   c. A leaked secret: rotate it (infrastructure.md section 5 order), then check the logs for its use.
   d. A bad release: procedure 2.
   e. Data damage or loss: procedure 2, path B, or procedure 4B against production.
   f. Harmful published content: unpublish through the workflow (D-041 makes the item unavailable at the origin at once); if the admin panel is unavailable, maintenance mode.
4. Recover and verify with the post-change checks (section 9).
5. Personal data: if personal data may have been exposed, the owner consults the adviser named under U-013 about notification. No notification decision is made by an agent.
6. Close: write the incident record (timeline, cause, fix, what changes) within five working days. A manual change made during the incident is reconciled into code or reversed, as the owner decides (never silently).

The AC-188 rehearsal: on staging, with a synthetic staff account signed in, run step 3a from this document, confirm the next request of that session is refused, then restore service with procedure 2, path A. Record every step's result and the total time.

## 6. Emergency maintenance

Used for S1 incidents, path B rollbacks, restores and urgent security patches.

1. The owner decides and approves (A3). Record the start.
2. Switch the proxy to the maintenance page (a static page served by the proxy, prepared in F-003). Forms and the admin panel are unavailable; nothing new is written.
3. Stop `worker`, then `web`.
4. Do the work (restore, patch, rollback), each step as its own procedure.
5. A manual change on a host or in the database, done outside the scripts, is recorded at once as an emergency D-: what was done, who ran it, how to undo it, the incident and the time bound. The difference from the code goes to the owner, who decides whether the code takes it or the host is restored.
6. Start `web` and `worker`, run the post-change checks, switch the proxy back, record the end.
7. Planned maintenance uses the same steps inside the maintenance window the owner sets (U-012), announced in advance.

Host security patches that need a reboot: staging first, then production in the maintenance window. Base-image updates arrive as ordinary releases.

## 7. Cutover from WordPress (F-036)

The live WordPress site stays untouched and in service until the owner switches DNS (wordpress-migration.md). Steps marked OWNER-ONLY are the owner's personal actions. The team prepares; it never performs them.

### 7A. Readiness, days before (AC-048)

1. Every Version 1 feature F-036 depends on is verified on staging. The cutover checklist lists each check with its evidence: migration counts reported as N of M against the inventory (pages, posts, media, redirects), the redirect map test with zero 404s for any URL not dispositioned retire, forms end to end, the security header scan, the accessibility scan, the visual comparison accepted (DS-9, AC-189), monitoring and alerts live on production, and a backup and restore rehearsal passed (4B).
2. The content acceptance of U-003 is recorded.
3. The rollback to WordPress has been rehearsed on staging: the staging hostname pointed at the staging proxy and back, timed.
4. U-011, U-021 and U-002 are answered; the date is outside the periods the owner named.
5. Production is provisioned, deployed with the release candidate, and reachable by its own address before DNS changes, protected from indexing until the switch.
6. OWNER-ONLY: lower the TTL of the records to be switched to 300 seconds at least 48 hours before the switch, at the DNS provider of U-002. Record the old TTL and the old record values (by location in the password manager, not in the repository).

### 7B. Content freeze and final import

7. OWNER-ONLY: announce and start the WordPress content freeze. No edits on WordPress from this moment.
8. The final WordPress export is taken (by the owner, or by the team with the access of U-001), stored outside the repository in the owner-approved location.
9. The final import runs on production (F-032), re-runnable and idempotent. Counts are reconciled against the inventory, N of M, and recorded.
10. The redirect test runs against production by its own address: zero 404s for URLs not dispositioned retire.
11. The owner reviews the checklist and gives the go (A3), or stops.

### 7C. Switch

12. OWNER-ONLY: switch DNS for iman.academy (and the www form if present) to the production proxy at the DNS provider.
13. The proxy obtains certificates for the switched names; the team watches the certificate issue and the health checks.
14. Within one hour: the inventory URL check against production reports zero 404s for URLs not dispositioned retire (AC-049). Post-change checks (section 9) and the uptime monitor run.
15. Remove the `noindex` protection from production, and submit the sitemap to the search console (the owner or the team with the owner's account).

### 7D. Roll back to WordPress (if the abort criteria of section 9 are met, or the owner decides)

16. OWNER-ONLY: point DNS back to the WordPress host using the recorded old values. With a 300-second TTL, most visitors return within minutes.
17. WordPress was not changed during the freeze, so it serves as before. Any enquiries received by the new platform during the window are exported from production and handed to the owner.
18. The owner decides whether to lift the freeze.

### 7E. After the switch

19. Keep WordPress running, frozen and unchanged, as the rollback path until the owner declares the cutover stable.
20. OWNER-ONLY: take the secured WordPress archive (files and database), stored outside any repository in the owner-approved location, kept for the period of U-004 (recommended 6 to 12 months).
21. OWNER-ONLY: retire WordPress hosting after the archive is verified and the owner decides.
22. OWNER-ONLY: raise the DNS TTL back to its normal value after a stable week.

## 8. Recovery objectives

RTO and RPO are UNKNOWN (U-011, blocking production readiness at T3). Recommended for Milestone 1, for the owner to accept or change: restore within 4 hours (RTO) and lose at most 24 hours of changes (RPO). The nightly backup plus an off-host copy can meet those figures on one VPS, which the rehearsal in 4B measures. Tighter figures before Milestone 2 (payments) and Milestone 3 (applications) need more frequent backups or a standby, at a cost the owner sets.

## 9. Post-change checks, thresholds and abort criteria

Read-only. eng-verify runs them at L1 after each production step; the executor never certifies their own step. The signals are named by eng-telemetry's TELEMETRY_SPEC when it exists; until then the thresholds below are proposed.

| Check | How | Threshold | Window |
| --- | --- | --- | --- |
| Health | the health endpoint through the proxy, every 30 seconds | healthy on every probe | 15 minutes after the step |
| Home page and one page per template | HTTP status and a content marker | 200 with the marker | once, then by the uptime monitor |
| Error rate | server errors (5xx) as a share of requests | below 1 percent | 30 minutes |
| Latency | time to first byte on the home page | not worse than twice the staging figure for the same digest | 30 minutes |
| Jobs | failed jobs and queue backlog | no new failures; backlog falling | 30 minutes |
| Artifact identity | running digest of `web` and `worker` against the approved digest | equal | once |
| Configuration | the keys of environments.md section 5 present, by name, no value read | as the spec | once |
| Security headers | the header scan of infrastructure.md section 10 | every row passes | once |
| Sign-in | a synthetic staff sign-in with the second factor on staging; on production, the owner signs in | works | once |

Abort criteria: health fails three probes in a row; the error rate stays above 5 percent for 5 minutes; a security header row fails on production; the running digest differs from the approved one; or the owner decides. Abort means procedure 2 (or 7D during cutover).

## 10. Rehearsals required before production (T3)

| Rehearsal | Proves | Where | Status |
| --- | --- | --- | --- |
| Release, 1A and 1B on staging | the procedure runs as written | E1 | NOT RUN (no environment yet) |
| Rollback, path A | AC-003, R-053 | E1 | NOT RUN |
| Rollback, path B with a failed migration | R-053 | E1 | NOT RUN |
| Backup and restore, 4B | AC-005, R-063, the times of U-011 | E1 | NOT RUN |
| Incident with staff account revocation, procedure 5 | AC-188, R-299 | E1 | NOT RUN |
| Emergency maintenance, procedure 6 | R-299 | E1 | NOT RUN |
| Rollback to WordPress, 7D (staging hostname) | AC-048 | E1 | NOT RUN |
| All of the above run by the designated administrator from this document alone | R-029 | E1 | NOT RUN |

A rehearsal that cannot run passes only by an owner D-, which this runbook proposes and never records as granted.

## 11. Applied or prepared

Every procedure in this runbook is prepared, not applied (no environment exists; nothing was deployed, restored or changed). Applied: no.
