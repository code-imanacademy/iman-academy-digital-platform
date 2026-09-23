schema: 1
version: 2
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:55Z
revised: 2026-09-23T10:09Z
status: proposed
based-on: scope.md@2 (sections 12a, 13, 16, 22), architecture.md@2 (sections 2, 7, 9, 10, 11, 12), decisions-architecture.md (D-017, D-021, D-025, D-026, D-028, D-030, D-034, D-038, D-039, D-040, D-041, D-046 to D-050 proposed; D-045 DECIDED), decisions.md (D-042, D-043, D-044), reports/review-delivery-2026-09-23.md, requirements/cross-cutting.md@1 (R-020 to R-023, R-040 to R-054, R-298, R-299), requirements/m0-m1.md@1, reports/audit-2026-09-23.md section 8, migration-plan.md@2, release-runbook.md@1 section 9
writer: eng-telemetry

# Telemetry specification (TELEMETRY_SPEC)

What runtime evidence the platform must produce so that a failure in a critical journey is seen, by whom, and what they do about it. Nothing is built yet: every TS- record is `proposed`, and nothing here has been emitted, fired or validated. Develop builds call sites from an approved version, cited as `TELEMETRY_SPEC@2`.

Until a central VPS exists (D-043) there is no staging or production host, so no alert has anything to watch: every record below applies from the first hosted environment, and until then only its E0 test (on a developer's PC) exists.

Two rules run through the whole file. **No threshold is invented**: a threshold is either sourced from a requirement the owner documented, or UNKNOWN with a question (section 9), or a proposal labelled as one; design defaults such as retry counts are cited to the architecture and are not alert thresholds. **No personal value enters telemetry**: logs, metrics and alert text carry ids, codes and counts only. Some of those ids resolve to a person in one lookup; they are classed personal by link (section 1), and that class decides where logs go and who reads them.

## Changes in version 2

Revision after the L2 review of 2026-09-23 (reports/review-delivery-2026-09-23.md). One line per finding this file addresses.

- RF-B3: TS-015 reads the stored migration inventory (migration-plan.md MG-019, D-050), so a 404 on a keep URL is told apart from a retired one at run time.
- RF-B8: ids that resolve to a person in one lookup (submission_id, audit_event_id, request_id, subject_id of a person-type record) are reclassed personal by link; application logs as a whole are personal by link; metrics stay none. Section 1, TS-004, TS-007, TS-013, section 5, Q-T3.
- RF-B9: one label allow-list that holds every key the records use (22 keys), and one form limit (80) everywhere. Sections 1 and 4.
- RF-B10: every number release-runbook.md section 9 uses is listed in section 7a as proposed, with the values the runbook must also mark proposed.
- RF-B11: new TS-021, an event and signal for a refused audit edit (AC-037).
- RF-B13 (signal side): TS-010 follows D-047: the page cache belongs to web, the worker only retries revalidation, and student images are served through the consent-checking route.
- RF-B22: the TS-011 runbook no longer says the audit log holds "from where"; no IP address is stored in the audit log (D-049).
- RF-B23: device_class has three values (mobile, tablet, desktop) here and in analytics.md.
- RF-B32: section 3a maps every row of architecture section 10 to a signal; the two rows without one (deployment and migration step; import run) get TS-022 and TS-023.
- RF-A1: TS-014 names the backup role of D-045 and adds the verification outcome of migration-plan.md section 12.
- RF-A6: TS-014's runbook sends restores to the restore target of D-044, never to staging, and counts a restore without a working sign-in as failed.
- D-043: new optional TS-024 for the local CI; not required now.

## 1. Standards

```
naming:           metrics are snake_case with the unit as suffix (_total for counters, _seconds, _bytes); log events are dotted lower case, module first (forms.submission.stored); stable once live, renamed only in the open with a D-
label allow-list: the only label keys allowed, 22, each with its closed value set:
                  site (iman, trust: 2); service (web, worker: 2); route (the route template, never the raw path: bounded by the route table, at most 100); status_class (2xx, 3xx, 4xx, 5xx: 4); outcome (a closed set per signal, listed on the record, at most 8); task (the job task names, closed set, at most 20); form (form definition key, at most 80); method (sign-in method: 3); template (home, programme, news_post, contact, other: 5); in_inventory (yes, no: 2); legacy_redirect_hit (yes, no: 2); target (iman_home, trust_home, health: 3); direction (publish, unpublish: 2); layer (application, proxy: 2); reason (unpublish, consent_withdrawal, publish: 3); channel (email: 1); template_module (forms, workflow: 2); action (submit, approve, return, publish, unpublish, archive, upload: 7); kind (database, media: 2); metric (LCP, INP, CLS, TTFB: 4); device_class (mobile, tablet, desktop: 3); stage (release and local CI stages, closed set, at most 12).
                  A key or value outside this list is dropped by the metrics wrapper and counted, never emitted. The form limit is 80 everywhere in this file (80 forms x 6 outcomes x 2 sites = 960 series, under the 1,000-series limit); a site needing more forms raises it by a new version of this file
correlation id:   header x-request-id. Created at the first boundary (the reverse proxy if it sets one, else the application's request middleware); an inbound value is accepted only if it matches a fixed pattern and length (it is untrusted input), else replaced. Carried into every log line, every audit_event row (D-021 names a request id), every outbox row and every job input, so a worker log line joins to the request that queued it. Never regenerated downstream. Never sent to a third party.
log schema:       one JSON object per line: time (UTC, ISO 8601), level, service, version (image tag or digest), environment (E0, E1, E3), event, request_id, outcome, duration_ms where timed, error_class on errors, site where known, route where a request. Nothing else unless the record lists it.
field allowlist:  the fields above plus the extra fields each TS- record names. The logger drops any other field before it is written (enforced in the one logging wrapper, not at call sites).
redaction:        never logged: names, email addresses, phone numbers, IP addresses, user agents, form field values, message text, request and response bodies, headers, cookies, URL query strings, SQL with values, whole error objects or stack arguments, tokens, passwords, secrets, user ids.
data class of ids (review RF-B8): an id that resolves to a person in one lookup is personal by link, not none. In this file that is: submission_id (the submission row holds the enquirer's details); audit_event_id (the row names the actor); request_id on an authenticated request (it joins to the audit_event row of that request, and so to the actor); subject_id when the subject type is a person-type record (a people profile, a testimonial, a user). Content ids of pages, stories and media are none. So application logs as a whole are classed personal by link: they stay on the host, are read only by the system administrator role, and their retention is the owner's under U-013 (Q-T3). Metrics and alert text carry no id and stay class none; the one alert that carries an id (TS-013) is personal by link and goes only to the administrators' role mailbox.
levels:           error for a failure someone may act on; warn for a degraded path that recovered (a retry that later succeeded); info for business events listed below; debug off in production
sinks:            application logs to the host's container log with size-based rotation (local, class production on E3); the external uptime monitor (vendor UNKNOWN, Q-T1); alert delivery by email to a role mailbox (U-007) unless the owner picks another channel (Q-T2). Route type for every alert: test channel first, then the owner's chosen route after an observation period the owner sets (Q-T2)
retention:        application logs: UNKNOWN (Q-T3). They hold no personal value but are personal by link (above), so U-013 applies to them as well as to the proxy access log (section 5). Billed volume cap: none needed while no volume-billed vendor is used; any vendor needs the owner's monthly cap first
tracing:          not required for Milestone 1. One application in two processes (web and worker) and one database; the request id carried into job input and outbox rows gives the web-to-worker join. Revisit when a second process or an external call with its own latency matters (payments, Milestone 2)
```

## 2. Journeys served

| Journey | Critical tag source | User-visible failure | SLIs and signals | Boundaries crossed |
| --- | --- | --- | --- | --- |
| J1 prospective parent discovers and enquires | scope.md section 13 (critical) | the site is down or slow; the enquiry is refused, lost, or never reaches staff | TS-001, TS-002, TS-003, TS-004, TS-005, TS-006, TS-016, TS-017, TS-018 | visitor to proxy to web; web to database; web to bot-check provider; outbox to worker to email provider |
| J2 staff publish through the workflow | scope.md section 13 (critical) | staff cannot sign in; a publish, a scheduled publish or an unpublish silently fails; withdrawn content keeps being served; an audit entry is tampered with | TS-007, TS-008, TS-009, TS-010, TS-011, TS-012, TS-013, TS-019, TS-020, TS-021 | staff browser to web; web to Google or the identity library; workflow to jobs queue to worker; worker to web's internal revalidation endpoint and the proxy purge |
| J3 cutover with no lost URL | scope.md section 13 (critical) | an old URL returns 404 after the DNS switch; the import silently drops items | TS-015 (with AC-049's one-hour check, test-strategy.md), TS-023 | visitor to proxy to web; redirect and inventory tables |
| Platform recovery and release (R-021, R-063, R-053) | R-063 critical (requirements/m0-m1.md) | data cannot be restored after a failure; a release or migration fails half-way | TS-014, TS-022 | host to backup store in a second failure domain; release step to database |

Journeys covered: 3 of 3 critical Milestone 1 journeys, plus the recovery and release requirements. Every SLO and alert threshold below that is UNKNOWN keeps the OBSERVABILITY gate open for that record until the owner sets it.

## 3. TS- records

### TS-001 Uptime and availability (R-020)

```
kind:            sli, slo, alert
name:            external probe of the home page of each public site and of the health endpoint; sli availability_ratio
meaning, unit:   share of one-minute probes that received a successful answer within the probe timeout, per calendar month, excluding the maintenance window; ratio
labels:          target (iman_home, trust_home only while FL-001 is ON, health: 3)
owner role:      system administrator (today the owner, scope.md section 2)
data class:      none
serves:          J1, R-020
slo:             99.9 percent | source: R-020 (PRD 30), ASSUMED owner-documented; the period and the excluded window are UNKNOWN (U-012)
alert condition: the probe fails for a sustained period | threshold: UNKNOWN (Q-T4); proposed: 3 consecutive failed one-minute probes, not in force until the owner accepts it. The release check of release-runbook.md section 9 (30-second probes, abort after three failures in a row) is a separate, also proposed, value (section 7a)
severity:        CRITICAL
responder role:  system administrator
runbook:         section 6, TS-001
route:           UNKNOWN (Q-T2); test channel first
status:          proposed | emitted at: the monitor's configuration, written by eng-devsecops from this record | evidence: none yet | used by: dashboard D1
```

### TS-002 Health endpoint

```
kind:            metric (health signal)
name:            GET /api/health (liveness: process up) and a readiness answer that includes a database round trip; returns status only
meaning, unit:   up or down; no version, no internal address, no data (architecture section 6)
owner role:      system administrator
data class:      none
serves:          J1, J2; the target of TS-001
note:            readiness must not cascade a database outage into a restart loop: the container health check uses liveness only | ASSUMED design rule
status:          proposed | emitted at: call-site spec to eng-develop, version 1
```

### TS-003 Public request rate, errors and duration

```
kind:            metric
name:            http_requests_total, http_request_duration_seconds (histogram)
labels:          site (2), service (web), route (at most 100), status_class (4)
meaning, unit:   requests served and their duration at the application, by route template; seconds
owner role:      system administrator
data class:      none
serves:          J1, J2
sli:             server error share = 5xx / all requests, per route; threshold UNKNOWN (Q-T4). release-runbook.md section 9 uses 1 percent over 30 minutes as a post-change check and 5 percent for 5 minutes as an abort criterion: both proposed, not sourced (section 7a)
series estimate: 2 x 100 x 4 = 800 per metric, within the 1,000 series limit; histogram buckets multiply the stored series and are chosen to straddle the TTFB baseline of 0.92 s (audit section 8), so the bucket count is limited to 8 | ASSUMED
status:          proposed
```

### TS-004 Enquiry submission outcome (J1.4, R-088, R-054)

```
kind:            metric, log, sli, alert
name:            form_submissions_total; log event forms.submission.<outcome>
labels:          site (2), form (at most 80), outcome (stored, rejected_validation, rejected_rate_limit, rejected_bot, bot_check_unavailable, failed_to_store: 6)
meaning, unit:   every submission attempt and how it ended; count
log fields:      the schema of section 1 plus form, outcome, submission_id (only when stored). Never any field value
owner role:      the role that handles enquiries (U-007) for volume; system administrator for failures
data class:      metric: none. Log line: personal by link, because submission_id finds the enquirer's row in one lookup (review RF-B8); the row itself stays in the database
serves:          J1.4, R-088, R-051, R-054, AC-038, AC-039
sli:             store success = stored / (stored + failed_to_store + bot_check_unavailable); rejected_validation, rejected_rate_limit and rejected_bot are valid refusals and are excluded
slo:             UNKNOWN (Q-T4)
alert condition: any failed_to_store or bot_check_unavailable outcome over a window | threshold: UNKNOWN (Q-T4). A failed_to_store is a lost enquiry, so the recommendation is to alert on the first one
severity:        HIGH
responder role:  system administrator
runbook:         section 6, TS-004
status:          proposed
```

### TS-005 Enquiry delivery to the role mailbox (R-054, D-025)

```
kind:            metric, sli
name:            outbox_delivery_seconds (histogram, time from the outbox row's creation to the provider's acceptance); outbox_sends_total
labels:          channel (email: 1), template_module (forms, workflow: 2), outcome (sent, retry, failed, dead_lettered: 4)
owner role:      system administrator
data class:      none (the recipient address stays in the outbox row, never in telemetry)
serves:          J1.4, AC-038, R-054
sli:             share of enquiry notifications accepted by the provider within a time the owner sets; the time is UNKNOWN (Q-T4)
note:            5 attempts with backoff before dead-lettering is a design default (architecture section 10), not an alert threshold
status:          proposed
```

### TS-006 Outbox dead letters and backlog (D-025)

```
kind:            metric, alert
name:            outbox_dead_letters (gauge, rows in dead-letter state not yet handled); outbox_pending_oldest_seconds (gauge)
labels:          template_module (2)
meaning, unit:   messages that will not be retried again, and the age of the oldest message still waiting; count, seconds
owner role:      system administrator
data class:      none
serves:          J1.4, J2.3 (review notifications), R-054, R-086
alert condition: dead letters above a count, or the oldest pending message older than an age | thresholds: UNKNOWN (Q-T4)
severity:        HIGH (an enquiry notification did not reach staff; the enquiry itself is stored and visible in the queue)
responder role:  system administrator; the enquiries role is told to read the queue directly
runbook:         section 6, TS-006
emitted at:      read from `outbox_attempt` (latest attempt per message, migration-plan.md MG-008) by the worker on a schedule; no column of `outbox_message` holding personal data is read
status:          proposed
```

### TS-007 Background job failures (D-026)

```
kind:            metric, log, alert
name:            jobs_completed_total; log event jobs.task.<outcome>
labels:          task (scheduled_publish, scheduled_unpublish, cache_purge, outbox_send, review_reminder, import_batch, others as added: at most 20), outcome (succeeded, retried, failed: 3)
log fields:      section 1 plus task, job_id, attempt, subject_type and subject_id (ids, never personal values), originating request_id
owner role:      system administrator
data class:      metric: none. Log line: personal by link when subject_type is a person-type record or the request was authenticated (section 1)
serves:          J2, R-052
alert condition: a job reaches failed after its last attempt | threshold: UNKNOWN count and window (Q-T4); scheduled publish and cache purge have their own records (TS-009, TS-010)
severity:        MEDIUM, raised to HIGH for the tasks of TS-009 and TS-010
responder role:  system administrator
runbook:         section 6, TS-007
status:          proposed
```

### TS-008 Job backlog and worker liveness (D-026)

```
kind:            metric, alert
name:            jobs_queued (gauge), jobs_oldest_due_seconds (gauge: age of the oldest job whose run time has passed), worker_last_heartbeat_timestamp (gauge)
labels:          task (at most 20) on the first two; none on the heartbeat
meaning, unit:   whether the worker is running and keeping up; if it stops, scheduled publishing, purges and emails all stop at once
owner role:      system administrator
data class:      none
serves:          J1.4 (emails), J2.4 (scheduled publish), R-052
alert condition: the heartbeat has not advanced for a period, or the oldest due job is older than an age | thresholds: UNKNOWN (Q-T4)
severity:        HIGH
responder role:  system administrator
runbook:         section 6, TS-008
status:          proposed
```

### TS-009 Scheduled publish and unpublish failures (R-052, D-038)

```
kind:            metric, log, alert
name:            scheduled_transitions_total; log event workflow.schedule.<outcome>; schedule_lateness_seconds (histogram: actual run time minus scheduled time)
labels:          direction (publish, unpublish: 2), outcome (done, refused_by_workflow, failed: 3)
meaning, unit:   whether an item changed state at its scheduled time. refused_by_workflow means the definition in force no longer allows the transition (D-038): correct behaviour, but a publisher must know
owner role:      the publishing role of the item's site (A-005), and the system administrator
data class:      none (content ids only)
serves:          J2.4, R-052, R-085, AC-035
alert condition: any failed or refused_by_workflow outcome; or lateness beyond an amount | threshold: UNKNOWN for lateness (Q-T4). The in-app visibility to publishers is a requirement (R-052); the alert adds the notification
note:            3 attempts with backoff is a design default (architecture section 10)
severity:        HIGH for unpublish (content that should be gone stays public), MEDIUM for publish
responder role:  publisher of the site; system administrator for failed
runbook:         section 6, TS-009
status:          proposed
```

### TS-010 Cache purge failures after unpublish or consent withdrawal (D-041, D-047)

```
kind:            metric, log, alert
name:            cache_purge_total; log event cache.purge.<outcome>; cache_purge_pending_oldest_seconds (gauge)
labels:          layer (application, proxy: 2; proxy only if U-094 adds one), reason (unpublish, consent_withdrawal, publish: 3), outcome (done, retried, failed: 3)
meaning, unit:   whether a withdrawn item or image may still be served from a cache. Under D-047 the page cache belongs to web: web revalidates in the unpublishing request itself (layer application), and the worker only retries a revalidation that failed, through web's internal endpoint; the proxy purge (layer proxy) is the worker's. Student images are served only through the consent-checking route with a short cache lifetime, so a withdrawn image stops at the origin at once; the residual risk is a copy cached at a proxy for up to that lifetime
emitted at:      web for the in-request revalidation; worker for retries and proxy purges
owner role:      the publishing role and the system administrator (D-041 names both)
data class:      none
serves:          J2, R-046, R-047, D-041, D-047
alert condition: a purge failed after its 5 retries (the retry count is the architecture's design default, section 10), with reason unpublish or consent_withdrawal | threshold: the event itself, as D-041 requires the alert; no numeric value involved
severity:        HIGH (a withdrawn student image may still be cached)
responder role:  system administrator; the publisher is informed
runbook:         section 6, TS-010
status:          proposed
```

### TS-011 Staff sign-in failures (R-081, R-027)

```
kind:            metric, log, alert
name:            sign_in_attempts_total; log event identity.sign_in.<outcome>
labels:          method (google, password, email_code: 3), outcome (success, bad_credentials, second_factor_required, second_factor_failed, refused_suspended, refused_domain, rate_limited, provider_error: 8)
log fields:      section 1 only. Never the email typed, the account id, the IP address or the user agent. Per-account detail lives in audit_event (R-087 logs sign-in and failed sign-in)
owner role:      system administrator
data class:      none
serves:          J2.1, abuse case "credential stuffing" (architecture section 9)
alert condition: failures above a rate over a window (credential stuffing), or provider_error sustained (Google sign-in down) | thresholds: UNKNOWN (Q-T4)
severity:        HIGH
responder role:  system administrator
runbook:         section 6, TS-011
status:          proposed
```

### TS-012 Account lockouts (D-034)

```
kind:            metric, alert
name:            account_lockouts_total
labels:          method (3)
meaning, unit:   lockouts applied by the sign-in rate limits; each lockout is also an audit event with the account, which is where the administrator looks
owner role:      system administrator
data class:      none
serves:          J2.1, D-034
alert condition: lockouts above a count in a window | threshold: UNKNOWN (Q-T4)
severity:        MEDIUM
responder role:  system administrator
runbook:         section 6, TS-012
status:          proposed
```

### TS-013 Second-factor resets (R-298, D-034, AC-186)

```
kind:            log, alert
name:            log events identity.mfa_reset.requested, identity.mfa_reset.approved, identity.mfa_reset.refused
log fields:      section 1 plus audit_event_id; never the account or the administrator by id
owner role:      system administrator
data class:      personal by link: audit_event_id names the actor in one lookup (review RF-B8). The notice goes only to the administrators' role mailbox
serves:          J2.1, R-298, AC-186
alert condition: every reset request and every approval notifies all system administrators, so no reset happens unseen | threshold: the event itself | ASSUMED proposal (D-034 requires a second administrator's approval for privileged roles; notifying every reset is proposed here and needs the owner's yes, Q-T4)
severity:        MEDIUM
responder role:  system administrator (the one who did not act)
runbook:         section 6, TS-013
status:          proposed
```

### TS-014 Backup outcome (R-063, F-004)

```
kind:            metric, alert
name:            backup_last_success_timestamp (gauge, per kind), backup_runs_total, backup_size_bytes (gauge), backup_verifications_total
labels:          kind (database, media: 2), outcome (succeeded, failed: 2; for backup_verifications_total: passed, counts_mismatch, media_reference_missing, sign_in_failed: 4)
meaning, unit:   whether last night's encrypted backup, taken by the backup role of D-045 (never the read-only role), reached the second failure domain; its size against the previous one (a sudden drop suggests a partial backup); and the result of the verification of migration-plan.md section 12 (counts and checksums, media reference check, and on a rehearsal the sign-in on the restored copy)
log fields:      section 1 plus snapshot id, snapshot time, tables compared N of M, media references found N of M; never a row value
owner role:      system administrator
data class:      none
serves:          R-063, R-021, R-053, AC-005
alert condition: the last success is older than the schedule allows, or a run failed, or any verification outcome other than passed | threshold: the schedule is nightly (architecture section 10, ASSUMED); the grace and the size-drop limit are UNKNOWN (Q-T4); whether nightly meets the RPO is UNKNOWN (U-011); a failed verification is the event itself (a restore that cannot sign in fails R-063)
severity:        HIGH
responder role:  system administrator
runbook:         section 6, TS-014
emitted at:      the backup job, written by eng-devsecops from this record
status:          proposed
```

### TS-015 404 responses after cutover (R-044, AC-049)

```
kind:            metric, alert
name:            http_not_found_total
labels:          site (2), in_inventory (yes, no: 2), legacy_redirect_hit (yes, no: 2)
meaning, unit:   404 answers, split by whether the requested path is a URL in the migration inventory. The raw path is never a label: web checks membership and disposition against the stored inventory, table `migration_inventory_item` (migration-plan.md MG-019, D-050), which holds every URL with its disposition and approval reference, keep URLs included. Version 1 had no store for keep URLs, so it could not see them (review RF-B3)
owner role:      system administrator
data class:      none
serves:          J3.5, R-044, AC-049
alert condition: any 404 for a path with in_inventory yes whose disposition is not retire: that is a never-event (R-044) | threshold: the event itself, sourced from R-044. The label in_inventory is yes only for such paths; a retired inventory path counts as no. The `trust-home` row follows its disposition (flags.md FL-001) The overall 404 rate (in_inventory no) has threshold UNKNOWN (Q-T4) and is a dashboard signal, not an alert
also:            redirects_served_total with label legacy_redirect_hit, to show when old URLs stop being used (evidence for later redirect retirement, never a trigger on its own)
how long:        how many days after cutover this alert runs as a priority is UNKNOWN (Q-T5; proposed criterion routed to eng-scope)
severity:        HIGH
responder role:  system administrator
runbook:         section 6, TS-015
status:          proposed
```

### TS-016 Core Web Vitals (R-022)

```
kind:            sli, slo
name:            lab: per-template LCP, CLS, TTFB and transferred bytes from the lab runner on staging (test-strategy.md, performance check); field: the web_vital event of analytics.md (LCP, INP, CLS), p75 per template
labels:          template (home, programme, news_post, contact, other: 5), metric (LCP, INP, CLS, TTFB: 4), device_class (mobile, tablet, desktop: 3, the same values as analytics.md web_vital)
owner role:      system administrator
data class:      none
serves:          R-022, J1
slo:             at the 75th percentile LCP 2.5 s or less, INP 200 ms or less, CLS 0.1 or less | source: R-022 (PRD 30), ASSUMED owner-documented. TTFB and transferred bytes below the audit baseline on the same four pages (home 0.921 s TTFB and 233,592 bytes uncompressed HTML; early-years programme 1.414 s and 203,443 bytes; contact 0.891 s and 190,237 bytes; most recent post 0.984 s and 202,453 bytes; audit section 8, single cold samples)
window:          field: 28 days rolling | ASSUMED (the published convention for Core Web Vitals; the owner may change it)
field data:      exists only if the owner enables analytics collection (U-022) with a collector chosen under D-039. Without it, R-022 is proved by lab runs only and INP (field-only) stays UNKNOWN
alert:           none. A regression shows in the CI lab check (test-strategy.md) and on dashboard D1
status:          proposed
```

### TS-017 Form abuse volume (architecture section 9, abuse case "bot flood")

```
kind:            metric, alert
name:            from form_submissions_total (TS-004): rate of rejected_rate_limit and rejected_bot
owner role:      system administrator
data class:      none
serves:          J1.4, AC-039, R-027
alert condition: rejections above a rate over a window | threshold: UNKNOWN (Q-T4)
severity:        MEDIUM (stored-first means real enquiries are not dropped; the alert is for awareness and rate-limit tuning)
responder role:  system administrator
runbook:         section 6, TS-017
status:          proposed
```

### TS-018 Bot-check provider unavailable (D-030)

```
kind:            metric, alert
name:            from form_submissions_total (TS-004): outcome bot_check_unavailable; bot_check_calls_total with outcome (ok, timeout, error: 3)
meaning, unit:   D-030 fails closed: while the provider is down, visitors cannot submit and see a fallback contact. Every such refusal is a potential lost enquiry
owner role:      system administrator
data class:      none (the visitor's IP address goes to the provider as part of D-030, never into telemetry)
serves:          J1.4, R-050
alert condition: provider errors sustained over a window | threshold: UNKNOWN (Q-T4)
severity:        HIGH
responder role:  system administrator
runbook:         section 6, TS-018
status:          proposed
```

### TS-019 Editorial action failures (J2.2 to J2.4, architecture section 10)

```
kind:            metric, log
name:            editorial_actions_total; log event workflow.transition.<outcome>, files.upload.<outcome>
labels:          action (submit, approve, return, publish, unpublish, archive, upload: 7), outcome (done, refused_by_policy, failed: 3)
meaning, unit:   whether staff actions commit; a failed transition rolls back with its audit event (R-026). refused_by_policy is correct behaviour (for example AC-028) and is counted, not alerted
owner role:      system administrator
data class:      none
serves:          J2, R-026, R-046
alert:           none in Milestone 1; failed is a dashboard signal. Revisit if staff report silent failures
status:          proposed
```

### TS-020 Audit write failures (R-048, D-021)

```
kind:            metric, log, alert
name:            audit_write_failures_total; log event audit.write.failed
labels:          none
meaning, unit:   an audit event that could not be written; because it shares the transaction with its change, the change was refused too. A non-zero count means audited actions are failing
owner role:      system administrator
data class:      none
serves:          R-048, R-087, AC-037
alert condition: any occurrence | threshold: the event itself, sourced from R-048 (a change is never applied without its audit event, so any failure is abnormal)
severity:        HIGH
responder role:  system administrator
runbook:         section 6, TS-020
status:          proposed
```

### TS-021 Refused audit edits (AC-037, R-087, review RF-B11)

```
kind:            metric, log, alert
name:            audit_edit_refusals_total; log event audit.edit.refused
labels:          outcome (refused_by_service, refused_by_database: 2)
meaning, unit:   an attempt, by any user including a system administrator, to edit or delete an audit entry through the interface or the API. refused_by_service: the service has no edit or delete path and answers the request with a refusal; refused_by_database: a write reached the database and the grant refused it (the application role holds INSERT and SELECT only, D-045), which means code tried to change a ledger and is a defect. Each refusal also writes its own audit event, action audit.edit_refused (migration-plan.md MG-005), so AC-037's "the refusal is itself logged" holds in the audit log and in telemetry
log fields:      section 1 plus audit_event_id of the refusal event, subject_id of the entry targeted; never the actor by id
owner role:      system administrator
data class:      metric: none. Log line: personal by link (audit_event_id)
serves:          J2, R-087, R-048, AC-037
alert condition: any occurrence | threshold: the event itself, sourced from AC-037 and R-087 (no role may edit an entry, so every attempt is worth a look). refused_by_database is raised to HIGH because it means code, not a person, tried
severity:        MEDIUM (refused_by_service), HIGH (refused_by_database)
responder role:  system administrator; the owner when the actor is an administrator
runbook:         section 6, TS-021
status:          proposed
```

### TS-022 Release step outcome: backup, migration, deploy (architecture section 10 "Deployment", R-053)

```
kind:            metric, log, alert
name:            release_steps_total; log event release.step.<outcome>; migration_head (info metric: the applied MG- head, one series)
labels:          stage (pre_release_backup, migrate, deploy_web, deploy_worker, post_checks: 5), outcome (done, failed, aborted: 3)
meaning, unit:   whether each step of a release completed. A failed migration is the start of rollback path B (release-runbook.md); a migration head different from the planned one after a release is drift
emitted at:      the release procedure of release-runbook.md (eng-devsecops), written from this record
owner role:      system administrator
data class:      none (image digests, MG- ids and durations only)
serves:          R-053, R-021, AC-003, migration-plan.md section 3
alert condition: any failed or aborted step | threshold: the event itself (a release is attended; the alert makes the record, not the discovery)
severity:        HIGH
responder role:  the release executor (the owner, or eng-devsecops through the procedure)
runbook:         release-runbook.md procedure 2
status:          proposed
```

### TS-023 Import run outcome (architecture section 10 "Import run", F-032)

```
kind:            metric, log
name:            import_batches_total; import_items_total; log event import.batch.<outcome> and import.reconciliation.<outcome>
labels:          outcome (committed, failed: 2 for batches; migrated, redirected, merged, archived, retired, failed, conflict: 7 for items). Items are counted per measure (pages, posts, media, forms) in the run report, not by label
meaning, unit:   whether each batch committed whole (architecture section 10), how many items ended in each outcome, and whether the run's counts sum to the inventory's M per measure (migration-plan.md section 7.9). A reconciliation mismatch is a failed run even when every batch committed
log fields:      section 1 plus run id, batch number, counts, WordPress ids of failed or conflicting items; never a title, name or field value
emitted at:      the import tool, on whichever machine runs it (the run may be a command, not a worker job, so TS-007 does not see it)
owner role:      system administrator; the content lead reads the run report
data class:      none (WordPress ids of public content; failed items that are people profiles are listed by WordPress id only, and the list stays in the run report on the host)
serves:          J3, R-064, R-092, AC-043, AC-006
alert:           none: every run is attended and ends with its report; a failed batch or a mismatch fails the run visibly
status:          proposed
```

### TS-024 Local CI outcome (D-043; optional, not required now)

```
kind:            log (local file), metric only once a central CI exists
name:            ci.stage.<outcome>
labels:          stage (map_tests, map_freshness, secret_scan, lint, typecheck, unit, integration: 7 at most), outcome (passed, failed: 2)
meaning, unit:   the result of each stage of the pre-push local CI (test-strategy.md section 11a); a push is blocked on any failure, so this is a record, not a detector
emitted at:      tools/ci/local-ci.mjs, to a local git-ignored run log on the developer's PC; nothing leaves the PC
owner role:      each developer for their own PC; the owner for the process
data class:      none (stage names, durations, exit codes; never file contents, never a secret-scan match value)
alert:           none. When the local CI moves to a central VPS (D-043), a failed run on main-bound branches becomes a signal to the owner; its threshold is then the owner's
status:          proposed, optional
```

## 3a. Coverage of architecture section 10 (review RF-B32)

Every row of the failure table in architecture.md section 10, with the signal that shows it failing.

| Architecture section 10 row | Signal | Note |
| --- | --- | --- |
| Unpublish or consent withdrawal, then cache purge | TS-010 | alert on a failed purge |
| Workflow transition and publish | TS-019, TS-020 | dashboard; audit failure alerts |
| Scheduled publish job | TS-009, TS-007 | alert |
| Enquiry submission | TS-004, TS-017, TS-018 | alert |
| Email send | TS-005, TS-006 | alert on dead letters |
| Media upload | TS-019 (action upload) | dashboard only; the editor sees the failure in the interface |
| Import run | TS-023 (new) | version 1 had no signal: the import may run as a command, which TS-007 does not see |
| Deployment | TS-022 (new) | version 1 had no signal for a failed migration or deploy step |

Rows covered: 8 of 8.

## 4. Metric catalogue

| TS- id | Name | Unit | Type | Labels | Series estimate |
| --- | --- | --- | --- | --- | --- |
| TS-001 | availability_ratio (monitor) | ratio | gauge | target | 3 |
| TS-003 | http_requests_total | count | counter | site, service, route, status_class | 800 |
| TS-003 | http_request_duration_seconds | seconds | histogram | site, route | 200 x 8 buckets = 1,600 stored; 200 label series |
| TS-004 | form_submissions_total | count | counter | site, form, outcome | at most 960 with the form limit of 80 (section 1); Milestone 1 has a handful of forms, so about 60 (INFERRED) |
| TS-005 | outbox_delivery_seconds | seconds | histogram | template_module | 2 |
| TS-005 | outbox_sends_total | count | counter | channel, template_module, outcome | 8 |
| TS-006 | outbox_dead_letters, outbox_pending_oldest_seconds | count, seconds | gauge | template_module | 2 each |
| TS-007 | jobs_completed_total | count | counter | task, outcome | 60 |
| TS-008 | jobs_queued, jobs_oldest_due_seconds, worker_last_heartbeat_timestamp | count, seconds, timestamp | gauge | task | 20, 20, 1 |
| TS-009 | scheduled_transitions_total, schedule_lateness_seconds | count, seconds | counter, histogram | direction, outcome | 6, 2 |
| TS-010 | cache_purge_total, cache_purge_pending_oldest_seconds | count, seconds | counter, gauge | layer, reason, outcome | 18, 2 |
| TS-011 | sign_in_attempts_total | count | counter | method, outcome | 24 |
| TS-012 | account_lockouts_total | count | counter | method | 3 |
| TS-014 | backup_last_success_timestamp, backup_runs_total, backup_size_bytes, backup_verifications_total | timestamp, count, bytes, count | gauge, counter, gauge, counter | kind, outcome | 2, 4, 2, 8 |
| TS-015 | http_not_found_total, redirects_served_total | count | counter | site, in_inventory, legacy_redirect_hit | 8, 4 |
| TS-016 | web_vital p75 (from the collector) | seconds or unitless | gauge | template, metric, device_class | 60 |
| TS-018 | bot_check_calls_total | count | counter | outcome | 3 |
| TS-019 | editorial_actions_total | count | counter | action, outcome | 21 |
| TS-020 | audit_write_failures_total | count | counter | none | 1 |
| TS-021 | audit_edit_refusals_total | count | counter | outcome | 2 |
| TS-022 | release_steps_total, migration_head | count, info | counter, gauge | stage, outcome | 15, 1 |
| TS-023 | import_batches_total, import_items_total | count | counter | outcome | 2, 7 |

Every label key in this table is in the allow-list of section 1, and no other key is used anywhere in this file. The form label is the one that could approach the 1,000-series limit, which is why the form limit is 80 (80 forms x 6 outcomes x 2 sites = 960). The route label is bounded by the application's route table. Where the metrics are stored and graphed is UNKNOWN (Q-T1); whichever store is chosen, these names and labels are the contract.

## 5. DATA_FLOW register

No TS- record carries a personal or sensitive value. Application logs carry ids that are personal by link (section 1); they stay on the host and have no row here because they do not leave it, but their retention is the owner's under U-013 (Q-T3). The rows below are the destinations that leave the application's own store, and the one place where personal data meets telemetry.

| TS- id | Data class and fields | Destination, and onward forwarding | Purpose | Basis | Retention | Region | Agreement | Owner D- | Row status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TS-001 | none: probe results for public URLs | external uptime monitor (vendor UNKNOWN, Q-T1) | availability, R-020 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | none | incomplete |
| all alerts | none: alert name, severity, counts | email to a role mailbox (U-007) through the email provider (U-009), or the channel of Q-T2 | notify the responder | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | none | incomplete |
| TS-016 (field) | none by design: metric, value, template, device class; the collector necessarily receives the visitor's IP address with the request | the collector of D-039 (first-party recommended: no third party) | R-022 field data | UNKNOWN (U-008, U-013) | UNKNOWN | the platform's own host if D-039 option 1 | not needed if first-party | none | incomplete |
| (not a TS- record) proxy access log | personal: IP address, user agent, requested path with query string | the reverse proxy's access log on each host (eng-devsecops), and any CDN proxy of U-094 | operations | UNKNOWN (U-013) | UNKNOWN | the host's region | not needed for own host | none | incomplete; routed R-DS-T1 |

A row with an UNKNOWN cell runs only on synthetic traffic in E0 and E1. No error-reporting or log-shipping vendor is proposed. If the owner wants one, it needs a row here, the owner's key and the owner's monthly cap before any real traffic.

## 6. Alert responses (runbooks)

Each block is written for a responder who has not read the design. First steps name signals and admin screens, never a production database write. Containment that changes production is A3 and names who may do it.

```
TS-001 site or health endpoint down
what it means:     visitors cannot reach iman.academy (or trust.iman.academy when public), or the application cannot reach its database
first steps:       1 open the monitor and confirm from a second location; 2 check the host's container status for web and the database (release-runbook.md); 3 read the web logs for the last 15 minutes by level error, then follow the request_id of one failed probe
values in E0/E1:   healthy: probe 200, readiness ok; synthetic failure: stop the web container, the probe fails
contain:           restart the web container, or roll back to the previous image if a release just happened (release-runbook.md; A3, system administrator)
escalate to:       the owner, if not back within the recovery objective (U-011)
silence:           only during the owner's maintenance window; every mute has an expiry
```

```
TS-004 enquiry could not be stored, or bot check unavailable
what it means:     a visitor tried to send an enquiry and it was not saved, or was refused because the bot-check provider did not answer
first steps:       1 read forms.submission.failed_to_store log lines and their error_class; 2 check database health (TS-002) and disk space; 3 if bot_check_unavailable, check the provider's status page and TS-018
values in E0/E1:   healthy: stored only; synthetic failure: make the submission table unwritable on a disposable database, outcome failed_to_store
contain:           put a notice with the fallback contact on the contact page through the CMS (a normal publish); a code change is a release
escalate to:       the enquiries role, so they know enquiries may be missing
silence:           none while failures continue
```

```
TS-006 enquiry or review notification dead-lettered
what it means:     an email to staff failed 5 times and will not be retried; the enquiry itself is stored and visible in the enquiries queue
first steps:       1 open the outbox dead-letter view in the admin panel; 2 read outbox_sends_total outcome failed and the provider's error class; 3 tell the enquiries role to work from the queue until email recovers
values in E0/E1:   healthy: 0 dead letters; synthetic failure: point the email adapter at a refusing test double, rows dead-letter after 5 attempts
contain:           requeue dead letters from the admin view once the provider recovers (an application action, audited)
escalate to:       the owner if the provider account itself is at fault (U-009)
silence:           until requeued, with an expiry
```

```
TS-007 and TS-008 job failed, backlog growing, or worker stopped
what it means:     background work (scheduled publishing, purges, emails, reminders) is failing or not running at all
first steps:       1 check worker_last_heartbeat_timestamp and the worker container's status; 2 open the failed-jobs view and read the task and error_class; 3 follow the originating request_id into the web logs
values in E0/E1:   healthy: heartbeat advancing, queue near zero; synthetic failure: stop the worker, heartbeat stalls and jobs_oldest_due_seconds grows
contain:           restart the worker (A3 in production, system administrator); a failed job is retried from the admin view only after its cause is known
escalate to:       the owner if restarts do not help
silence:           with an expiry
```

```
TS-009 scheduled publish or unpublish failed or was refused
what it means:     content did not appear, or did not disappear, at its scheduled time
first steps:       1 open the item's workflow history; 2 if refused_by_workflow, the workflow definition changed since scheduling, so a publisher re-runs the transition by hand; 3 if failed, see TS-007
values in E0/E1:   healthy: done at the scheduled minute; synthetic failure: change the definition after scheduling, outcome refused_by_workflow
contain:           for a failed unpublish, the publisher unpublishes by hand now (a normal workflow action)
escalate to:       the system administrator if the manual action also fails
silence:           none
```

```
TS-010 cache purge failed after unpublish or consent withdrawal
what it means:     the application already refuses the item (D-041), but a cached copy may still be served by the proxy
first steps:       1 request the item's public URL from outside and see whether it is still served; 2 read the cache.purge.failed lines for the layer; 3 purge by hand through the proxy's console (owner-run)
values in E0/E1:   healthy: done within the purge job; synthetic failure: make the purge adapter refuse, the alert fires after 5 retries
contain:           manual purge at the proxy (A3, owner or administrator)
escalate to:       the owner at once when the reason is consent_withdrawal
silence:           none until the item is confirmed gone
```

```
TS-011 and TS-012 sign-in failures or lockouts rising
what it means:     someone may be guessing staff passwords, or Google sign-in is failing
first steps:       1 read sign_in_attempts_total by method and outcome; 2 open the audit log filtered to failed sign-in for the period (which account and when live there, not in telemetry; no IP address is stored in the audit log, D-049, so the source of an attack is read from the proxy access log, if the owner keeps addresses there under R-DS-T1, by the administrator only); 3 if provider_error, check Google's status and U-073 configuration
values in E0/E1:   healthy: few failures; synthetic failure: scripted bad passwords against a test account trip rate_limited and a lockout
contain:           tighten the sign-in rate limit through configuration, or suspend a targeted account (audited, system administrator)
escalate to:       the owner; a confirmed compromise follows the incident procedure (R-299)
silence:           with an expiry
```

```
TS-013 second-factor reset requested or approved
what it means:     a staff member's second factor is being reset; a reset done by an attacker would give them the account
first steps:       1 open the audit event named in the notice; 2 confirm with the staff member by a channel other than email; 3 if nobody asked for it, refuse or revoke the reset and suspend the account
values in E0/E1:   a synthetic reset on a test account produces the notices
contain:           suspend the account (audited)
escalate to:       the owner, and the incident procedure if unexplained
silence:           never
```

```
TS-014 backup failed or missing
what it means:     last night's database or media backup did not reach the second failure domain
first steps:       1 read the backup job's log; 2 check storage space and credentials at the destination (by location; never print a key), and that the job ran as the backup role (a permission error on a secret column means it ran as the read-only role, D-045); 3 for a verification failure, read which check failed (counts, media references, sign-in) in the log; 4 run the backup by hand once the cause is fixed (A3, administrator)
values in E0/E1:   healthy: last success within the schedule; synthetic failures: point the job at an unwritable destination on a disposable environment; run the dump as the read-only role and see it refused on a secret column
contain:           avoid any release or migration until a fresh verified backup exists (migration-plan.md section 12). A restore to check a backup goes only to the restore target of D-044, never to staging, and a restore where sign-in fails is a failed restore
escalate to:       the owner if a second night fails
silence:           none
```

```
TS-015 inventory URL returns 404
what it means:     an old WordPress address that must keep working is broken after cutover (R-044)
first steps:       1 read the redirect test's latest report (test-strategy.md) for the failing URLs; 2 check the path's inventory row (disposition) and its redirect row; 3 add or correct the redirect through the CMS (audited, no deployment)
values in E0/E1:   healthy: 0; synthetic failure: delete one redirect row on staging
contain:           add the redirect; if many fail at once just after cutover, the owner may switch DNS back to WordPress (R-096 rollback, owner's act)
escalate to:       the owner
silence:           none
```

```
TS-017 and TS-018 form abuse or bot-check outage
what it means:     many rejected submissions (a flood) or the bot check is down and enquiries are being refused
first steps:       1 read form_submissions_total by outcome; 2 for an outage, check the provider status; 3 for a flood, check whether real enquiries still arrive (outcome stored)
values in E0/E1:   synthetic flood from one source trips rejected_rate_limit
contain:           adjust the configured rate limit (audited); publish the fallback contact notice during an outage
escalate to:       the owner if the outage lasts
silence:           with an expiry
```

```
TS-020 audit write failed
what it means:     a staff action was refused because its audit event could not be written
first steps:       1 read audit.write.failed lines and error_class; 2 check database health and the application role's grants (a grant error means a migration or role change went wrong); 3 compare the head with the migration journal
values in E0/E1:   synthetic failure: revoke INSERT on audit_event on a disposable database
contain:           none in the application; fix the database cause (A3)
escalate to:       the owner
silence:           none
```

```
TS-021 someone tried to edit or delete an audit entry
what it means:     a request to change the audit log was refused, as it must be (AC-037). If the outcome is refused_by_database, code tried to write to a ledger, which is a defect
first steps:       1 open the refusal's own audit event (action audit.edit_refused) to see which account and which entry; 2 if the account is a person, ask them what they were doing; 3 if refused_by_database, read the error_class and the request's route, and treat it as a defect for eng-debug
values in E0/E1:   synthetic: a test administrator sends a delete for an audit entry through the API; one refusal, one refusal event
contain:           suspend the account if the attempt was not explained (audited); nothing to repair, the entry is unchanged
escalate to:       the owner when the actor is an administrator or the cause is code
silence:           never
```

```
TS-022 a release step failed
what it means:     a backup, migration, deploy or post-change check failed during a release
first steps:       follow release-runbook.md procedure 2; for a failed migration, path B and migration-plan.md section 12 (keep the failed database; list rows written after the backup)
values in E0/E1:   synthetic: a migration that raises an error on a disposable database; outcome failed at stage migrate
contain:           the runbook's rollback (A3)
escalate to:       the owner
silence:           none
```

## 7. Dashboards

Definitions are written as files once the monitoring store is chosen (Q-T1). Creating one in production is A3.

| Dashboard | Journey | Panel | Question it answers | TS- ids |
| --- | --- | --- | --- | --- |
| D1 public site | J1, J3 | availability, error share by route, request duration against the TTFB baseline, 404s by in_inventory, Web Vitals by template | Is the public site up, fast and keeping its old URLs? | TS-001, TS-003, TS-015, TS-016 |
| D2 enquiries | J1.4 | submissions by outcome, delivery time, dead letters, bot-check health | Are enquiries being stored and reaching staff? | TS-004, TS-005, TS-006, TS-017, TS-018 |
| D3 publishing and jobs | J2, J3 | worker heartbeat, queue depth and age, job failures by task, scheduled transitions, purge outcomes, editorial action failures, import runs | Is publishing working, and is scheduled work running? | TS-007, TS-008, TS-009, TS-010, TS-019, TS-023 |
| D4 access and integrity | J2.1 | sign-in outcomes by method, lockouts, second-factor resets, audit write failures, refused audit edits, last backup and its verification, release steps | Is staff access safe, and can we recover? | TS-011, TS-012, TS-013, TS-014, TS-020, TS-021, TS-022 |

## 7a. Thresholds release-runbook.md uses (review RF-B10)

release-runbook.md section 9 uses numbers for its post-change checks and abort criteria. None of them has an owner source; every one is a proposal. This file lists them so both files say the same thing. This file is edited here; release-runbook.md is eng-devsecops's, which must mark each value below "proposed, owner to accept" in its own section 9 (routed R-DS-T3).

| Runbook check | Runbook value | Signal here | Status in both files |
| --- | --- | --- | --- |
| Health probe interval after a step | every 30 seconds | TS-002 | proposed |
| Health window after a step | 15 minutes | TS-002 | proposed |
| Health abort | three failed probes in a row | TS-001, TS-002 | proposed (the standing TS-001 alert is separately UNKNOWN, Q-T4) |
| Error rate check | below 1 percent of requests are 5xx, over 30 minutes | TS-003 | proposed |
| Error rate abort | above 5 percent for 5 minutes | TS-003 | proposed |
| Latency check | home page TTFB not worse than twice the staging figure for the same digest, over 30 minutes | TS-003 | proposed (the factor two has no source; R-022's baseline is the audit's, TS-016) |
| Jobs check | no new failures, backlog falling, over 30 minutes | TS-007, TS-008 | proposed |
| Artifact identity, configuration, security headers, sign-in | equal, present, every row passes, works | TS-022 (post_checks) | binary checks, no number; sourced from the runbook's own procedure |

None of these values is in force as an alert. They become the owner's when the owner accepts them, with Q-T4.

## 8. Findings

| Id (local) | Route | Finding | Evidence | Blocks |
| --- | --- | --- | --- | --- |
| R-DS-T1 | eng-devsecops | The reverse proxy's access log holds IP addresses, user agents and query strings (personal); its format and retention must follow U-013, and the recommendation is to drop or truncate IP addresses and query strings unless the owner needs them | architecture section 9 (IP addresses are personal); section 5 above | production readiness of the proxy configuration |
| R-DS-T2 | eng-devsecops | Write the monitor, backup-job and alert-route configuration from TS-001, TS-014 and section 1; the backup job must emit TS-014 | this file | F-003, F-004 |
| R-DV-T1 | eng-develop | Call-site spec: the logging wrapper with the field allowlist of section 1; request id middleware; request id carried into audit_event, outbox rows and job input; the emissions named in TS-002 to TS-020 | this file | F-021 to F-028 build |
| R-SC-T1 | eng-scope | No acceptance criterion says a failed nightly backup or a stalled worker reaches the administrator; proposed criteria in the Result block | requirements/m0-m1.md AC-005, requirements/cross-cutting.md R-052 | nothing now |
| R-DS-T3 | eng-devsecops | release-runbook.md section 9 must mark every value in section 7a as proposed, and emit TS-022 from the release procedure (review RF-B10, RF-B32) | release-runbook.md section 9 | F-003 |
| R-DV-T2 | eng-develop | Call sites for TS-021 (the audit edit refusal path writes an audit event and the log line) and TS-023 (the import tool's run report and counters) | AC-037; architecture section 10 | F-027, F-032 build |

## 9. Open items and questions for the owner (proposed, U- ids assigned by the decision-log writer)

- **Q-T1. Where do monitoring and metrics live?** An external uptime monitor is needed (R-020's method); metrics need a store and graphs. Recommendation: one external uptime monitor on a free or low-cost plan, and metrics served by the application to a small self-hosted store on the production host, so no visitor or staff data leaves the platform. Alternative: a hosted monitoring service (less to run, one more provider, a DATA_FLOW row and a monthly cap).
- **Q-T2. Who receives alerts, and how?** Recommendation: the system administrator's role mailbox (U-007) by email for every alert, with the publisher's mailbox added for TS-009 and TS-010, after two weeks in a test channel. Alternative: a messaging app channel (faster to notice, one more provider).
- **Q-T3. How long are application logs kept?** Recommendation: 30 days on the host. They hold no personal value, but they carry ids that are personal by link (section 1), so the period is the owner's under U-013, with the adviser. Alternative: shorter or longer; longer costs disk and keeps linkable records longer.
- **Q-T4. The alert and SLO thresholds marked UNKNOWN** (TS-001, TS-003 to TS-009, TS-011, TS-012, TS-014, TS-017, TS-018), whether every second-factor reset notifies all administrators (TS-013), and the release-check values of section 7a. Recommendation, for the owner to accept or change: site down for 3 consecutive one-minute probes; alert on the first failed_to_store enquiry; enquiry email delivered within 15 minutes; any dead letter; worker heartbeat older than 5 minutes; scheduled publish later than 10 minutes; more than 20 failed sign-ins in 10 minutes; backup missing 26 hours after the last success; notify every reset; the section 7a values as the runbook states them. None of these values is in force until the owner says so.
- **Q-T5. How long after cutover is TS-015 watched as a priority?** Recommendation: 30 days, then weekly review.

Existing items this file depends on: U-007 (mailboxes), U-009 (email provider), U-011 (RTO and RPO), U-012 (availability period and window), U-013 (retention and obligations), U-022 and D-039 (field Web Vitals), U-073 (Google sign-in), U-094 (proxy and bot check).
