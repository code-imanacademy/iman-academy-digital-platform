schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:55Z
status: proposed
based-on: scope.md@2 (sections 12a, 13, 16, 22), architecture.md@2 (sections 2, 7, 9, 10, 11, 12), decisions-architecture.md (D-017, D-021, D-025, D-026, D-028, D-030, D-034, D-038, D-039, D-040, D-041, proposed), requirements/cross-cutting.md@1 (R-020 to R-023, R-040 to R-054, R-298, R-299), requirements/m0-m1.md@1, reports/audit-2026-09-23.md section 8, migration-plan.md@1
writer: eng-telemetry

# Telemetry specification (TELEMETRY_SPEC)

What runtime evidence the platform must produce so that a failure in a critical journey is seen, by whom, and what they do about it. Nothing is built yet: every TS- record is `proposed`, and nothing here has been emitted, fired or validated. Develop builds call sites from an approved version, cited as `TELEMETRY_SPEC@1`.

Two rules run through the whole file. **No threshold is invented**: a threshold is either sourced from a requirement the owner documented, or UNKNOWN with a question (section 9); design defaults such as retry counts are cited to the architecture and are not alert thresholds. **No personal field enters telemetry**: logs, metrics and alert text carry ids, codes and counts only.

## 1. Standards

```
naming:           metrics are snake_case with the unit as suffix (_total for counters, _seconds, _bytes); log events are dotted lower case, module first (forms.submission.stored); stable once live, renamed only in the open with a D-
label allow-list: site (iman, trust: 2 values); service (web, worker: 2); route (the route template, never the raw path: bounded by the route table, at most 100); status_class (2xx, 3xx, 4xx, 5xx: 4); outcome (a closed set per signal, listed on the record); task (the job task names, closed set, at most 20); form (form definition key, at most 100 by the label limit); method (sign-in method: 3); template (the four measured templates plus other: 5); in_inventory (yes, no: 2). No other label key is allowed.
correlation id:   header x-request-id. Created at the first boundary (the reverse proxy if it sets one, else the application's request middleware); an inbound value is accepted only if it matches a fixed pattern and length (it is untrusted input), else replaced. Carried into every log line, every audit_event row (D-021 names a request id), every outbox row and every job input, so a worker log line joins to the request that queued it. Never regenerated downstream. Never sent to a third party.
log schema:       one JSON object per line: time (UTC, ISO 8601), level, service, version (image tag or digest), environment (E0, E1, E3), event, request_id, outcome, duration_ms where timed, error_class on errors, site where known, route where a request. Nothing else unless the record lists it.
field allowlist:  the fields above plus the extra fields each TS- record names. The logger drops any other field before it is written (enforced in the one logging wrapper, not at call sites).
redaction:        never logged: names, email addresses, phone numbers, IP addresses, user agents, form field values, message text, request and response bodies, headers, cookies, URL query strings, SQL with values, whole error objects or stack arguments, tokens, passwords, secrets. An account appears in logs only as the audit_event id of the action, never as a user id: a user id is pseudonymous and counts as personal. Actors are found through the audit log, which the access policy protects.
levels:           error for a failure someone may act on; warn for a degraded path that recovered (a retry that later succeeded); info for business events listed below; debug off in production
sinks:            application logs to the host's container log with size-based rotation (local, class production on E3); the external uptime monitor (vendor UNKNOWN, Q-T1); alert delivery by email to a role mailbox (U-007) unless the owner picks another channel (Q-T2). Route type for every alert: test channel first, then the owner's chosen route after an observation period the owner sets (Q-T2)
retention:        application logs: UNKNOWN (Q-T3; logs hold no personal field by this standard, so U-013 applies only to the proxy access log, section 5). Billed volume cap: none needed while no volume-billed vendor is used; any vendor needs the owner's monthly cap first
tracing:          not required for Milestone 1. One application in two processes (web and worker) and one database; the request id carried into job input and outbox rows gives the web-to-worker join. Revisit when a second process or an external call with its own latency matters (payments, Milestone 2)
```

## 2. Journeys served

| Journey | Critical tag source | User-visible failure | SLIs and signals | Boundaries crossed |
| --- | --- | --- | --- | --- |
| J1 prospective parent discovers and enquires | scope.md section 13 (critical) | the site is down or slow; the enquiry is refused, lost, or never reaches staff | TS-001, TS-002, TS-003, TS-004, TS-005, TS-006, TS-016, TS-017, TS-018 | visitor to proxy to web; web to database; web to bot-check provider; outbox to worker to email provider |
| J2 staff publish through the workflow | scope.md section 13 (critical) | staff cannot sign in; a publish, a scheduled publish or an unpublish silently fails; withdrawn content keeps being served | TS-007, TS-008, TS-009, TS-010, TS-011, TS-012, TS-013, TS-019 | staff browser to web; web to Google or the identity library; workflow to jobs queue to worker; worker to cache and proxy purge |
| J3 cutover with no lost URL | scope.md section 13 (critical) | an old URL returns 404 after the DNS switch | TS-015 (with AC-049's one-hour check, test-strategy.md) | visitor to proxy to web; redirect table |
| Platform recovery (R-021, R-063, R-053) | R-063 critical (requirements/m0-m1.md) | data cannot be restored after a failure | TS-014 | host to backup store in a second failure domain |

Journeys covered: 3 of 3 critical Milestone 1 journeys, plus the recovery requirement. Every SLO and alert threshold below that is UNKNOWN keeps the OBSERVABILITY gate open for that record until the owner sets it.

## 3. TS- records

### TS-001 Uptime and availability (R-020)

```
kind:            sli, slo, alert
name:            external probe of the home page of each public site and of the health endpoint; sli availability_ratio
meaning, unit:   share of one-minute probes that received a successful answer within the probe timeout, per calendar month, excluding the maintenance window; ratio
labels:          target (iman home, trust home when public, health: 3)
owner role:      system administrator (today the owner, scope.md section 2)
data class:      none
serves:          J1, R-020
slo:             99.9 percent | source: R-020 (PRD 30), ASSUMED owner-documented; the period and the excluded window are UNKNOWN (U-012)
alert condition: the probe fails for a sustained period | threshold: UNKNOWN (Q-T4)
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
sli:             server error share = 5xx / all requests, per route; threshold UNKNOWN (Q-T4)
series estimate: 2 x 100 x 4 = 800 per metric, within the 1,000 series limit; histogram buckets multiply the stored series and are chosen to straddle the TTFB baseline of 0.92 s (audit section 8), so the bucket count is limited to 8 | ASSUMED
status:          proposed
```

### TS-004 Enquiry submission outcome (J1.4, R-088, R-054)

```
kind:            metric, log, sli, alert
name:            form_submissions_total; log event forms.submission.<outcome>
labels:          site (2), form (at most 100), outcome (stored, rejected_validation, rejected_rate_limit, rejected_bot, bot_check_unavailable, failed_to_store: 6)
meaning, unit:   every submission attempt and how it ended; count
log fields:      the schema of section 1 plus form, outcome, submission_id (only when stored). Never any field value
owner role:      the role that handles enquiries (U-007) for volume; system administrator for failures
data class:      none (submission_id is an internal row id; the row itself is personal and stays in the database)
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
emitted at:      read from the outbox table by the worker on a schedule (no personal column read)
status:          proposed
```

### TS-007 Background job failures (D-026)

```
kind:            metric, log, alert
name:            jobs_completed_total; log event jobs.task.<outcome>
labels:          task (scheduled_publish, scheduled_unpublish, cache_purge, outbox_send, review_reminder, import_batch, others as added: at most 20), outcome (succeeded, retried, failed: 3)
log fields:      section 1 plus task, job_id, attempt, subject_type and subject_id (content ids, never personal values), originating request_id
owner role:      system administrator
data class:      none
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

### TS-010 Cache purge failures after unpublish or consent withdrawal (D-041)

```
kind:            metric, log, alert
name:            cache_purge_total; log event cache.purge.<outcome>; cache_purge_pending_oldest_seconds (gauge)
labels:          layer (application, proxy: 2; proxy only if U-094 adds one), reason (unpublish, consent_withdrawal, publish: 3), outcome (done, retried, failed: 3)
meaning, unit:   whether a withdrawn item or image may still be served from a cache; D-041 makes the origin refuse it first, so the residual risk is a cached copy at the proxy
owner role:      the publishing role and the system administrator (D-041 names both)
data class:      none
serves:          J2, R-046, R-047, D-041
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
data class:      none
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
name:            backup_last_success_timestamp (gauge, per kind), backup_runs_total, backup_size_bytes (gauge)
labels:          kind (database, media: 2), outcome (succeeded, failed: 2)
meaning, unit:   whether last night's encrypted backup reached the second failure domain, and its size against the previous one (a sudden drop suggests a partial backup)
owner role:      system administrator
data class:      none
serves:          R-063, R-021, R-053, AC-005
alert condition: the last success is older than the schedule allows, or a run failed | threshold: the schedule is nightly (architecture section 10, ASSUMED); the grace and the size-drop limit are UNKNOWN (Q-T4); whether nightly meets the RPO is UNKNOWN (U-011)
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
meaning, unit:   404 answers, split by whether the requested path is a URL in the migration inventory. The raw path is never a label: the application checks membership against the inventory set held with the redirect data
owner role:      system administrator
data class:      none
serves:          J3.5, R-044, AC-049
alert condition: any 404 for a path with in_inventory yes whose disposition is not retire: that is a never-event (R-044) | threshold: the event itself, sourced from R-044. The overall 404 rate (in_inventory no) has threshold UNKNOWN (Q-T4) and is a dashboard signal, not an alert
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
labels:          template (home, programme, news post, contact, other: 5), metric (LCP, INP, CLS, TTFB: 4), device_class (mobile, desktop: 2)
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

## 4. Metric catalogue

| TS- id | Name | Unit | Type | Labels | Series estimate |
| --- | --- | --- | --- | --- | --- |
| TS-001 | availability_ratio (monitor) | ratio | gauge | target | 3 |
| TS-003 | http_requests_total | count | counter | site, service, route, status_class | 800 |
| TS-003 | http_request_duration_seconds | seconds | histogram | site, route | 200 x 8 buckets = 1,600 stored; 200 label series |
| TS-004 | form_submissions_total | count | counter | site, form, outcome | at most 1,200 with 100 forms; Milestone 1 has a handful of forms, so about 60 (INFERRED); a form limit of 80 keeps it under 1,000 |
| TS-005 | outbox_delivery_seconds | seconds | histogram | template_module | 2 |
| TS-005 | outbox_sends_total | count | counter | channel, template_module, outcome | 8 |
| TS-006 | outbox_dead_letters, outbox_pending_oldest_seconds | count, seconds | gauge | template_module | 2 each |
| TS-007 | jobs_completed_total | count | counter | task, outcome | 60 |
| TS-008 | jobs_queued, jobs_oldest_due_seconds, worker_last_heartbeat_timestamp | count, seconds, timestamp | gauge | task | 20, 20, 1 |
| TS-009 | scheduled_transitions_total, schedule_lateness_seconds | count, seconds | counter, histogram | direction, outcome | 6, 2 |
| TS-010 | cache_purge_total, cache_purge_pending_oldest_seconds | count, seconds | counter, gauge | layer, reason, outcome | 18, 2 |
| TS-011 | sign_in_attempts_total | count | counter | method, outcome | 24 |
| TS-012 | account_lockouts_total | count | counter | method | 3 |
| TS-014 | backup_last_success_timestamp, backup_runs_total, backup_size_bytes | timestamp, count, bytes | gauge, counter, gauge | kind, outcome | 2, 4, 2 |
| TS-015 | http_not_found_total, redirects_served_total | count | counter | site, in_inventory, legacy_redirect_hit | 8, 4 |
| TS-018 | bot_check_calls_total | count | counter | outcome | 3 |
| TS-019 | editorial_actions_total | count | counter | action, outcome | 21 |
| TS-020 | audit_write_failures_total | count | counter | none | 1 |

The form label is the one that could exceed the 1,000-series limit (100 forms x 6 outcomes x 2 sites). The route label is bounded by the application's route table. Where the metrics are stored and graphed is UNKNOWN (Q-T1); whichever store is chosen, these names and labels are the contract.

## 5. DATA_FLOW register

No TS- record carries a personal or sensitive field. The rows below are the destinations that leave the application's own store, and the one place where personal data meets telemetry.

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
first steps:       1 read sign_in_attempts_total by method and outcome; 2 open the audit log filtered to failed sign-in for the period (who and from where lives there, not in telemetry); 3 if provider_error, check Google's status and U-073 configuration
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
first steps:       1 read the backup job's log; 2 check storage space and credentials at the destination (by location; never print a key); 3 run the backup by hand once the cause is fixed (A3, administrator)
values in E0/E1:   healthy: last success within the schedule; synthetic failure: point the job at an unwritable destination on staging
contain:           avoid any release or migration until a fresh verified backup exists (migration-plan.md section 12)
escalate to:       the owner if a second night fails
silence:           none
```

```
TS-015 inventory URL returns 404
what it means:     an old WordPress address that must keep working is broken after cutover (R-044)
first steps:       1 read the redirect test's latest report (test-strategy.md) for the failing URLs; 2 check the redirect table for the path; 3 add or correct the redirect through the CMS (audited, no deployment)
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

## 7. Dashboards

Definitions are written as files once the monitoring store is chosen (Q-T1). Creating one in production is A3.

| Dashboard | Journey | Panel | Question it answers | TS- ids |
| --- | --- | --- | --- | --- |
| D1 public site | J1, J3 | availability, error share by route, request duration against the TTFB baseline, 404s by in_inventory, Web Vitals by template | Is the public site up, fast and keeping its old URLs? | TS-001, TS-003, TS-015, TS-016 |
| D2 enquiries | J1.4 | submissions by outcome, delivery time, dead letters, bot-check health | Are enquiries being stored and reaching staff? | TS-004, TS-005, TS-006, TS-017, TS-018 |
| D3 publishing and jobs | J2 | worker heartbeat, queue depth and age, job failures by task, scheduled transitions, purge outcomes, editorial action failures | Is publishing working, and is scheduled work running? | TS-007, TS-008, TS-009, TS-010, TS-019 |
| D4 access and integrity | J2.1 | sign-in outcomes by method, lockouts, second-factor resets, audit write failures, last backup | Is staff access safe, and can we recover? | TS-011, TS-012, TS-013, TS-014, TS-020 |

## 8. Findings

| Id (local) | Route | Finding | Evidence | Blocks |
| --- | --- | --- | --- | --- |
| R-DS-T1 | eng-devsecops | The reverse proxy's access log holds IP addresses, user agents and query strings (personal); its format and retention must follow U-013, and the recommendation is to drop or truncate IP addresses and query strings unless the owner needs them | architecture section 9 (IP addresses are personal); section 5 above | production readiness of the proxy configuration |
| R-DS-T2 | eng-devsecops | Write the monitor, backup-job and alert-route configuration from TS-001, TS-014 and section 1; the backup job must emit TS-014 | this file | F-003, F-004 |
| R-DV-T1 | eng-develop | Call-site spec: the logging wrapper with the field allowlist of section 1; request id middleware; request id carried into audit_event, outbox rows and job input; the emissions named in TS-002 to TS-020 | this file | F-021 to F-028 build |
| R-SC-T1 | eng-scope | No acceptance criterion says a failed nightly backup or a stalled worker reaches the administrator; proposed criteria in the Result block | requirements/m0-m1.md AC-005, requirements/cross-cutting.md R-052 | nothing now |

## 9. Open items and questions for the owner (proposed, U- ids assigned by the decision-log writer)

- **Q-T1. Where do monitoring and metrics live?** An external uptime monitor is needed (R-020's method); metrics need a store and graphs. Recommendation: one external uptime monitor on a free or low-cost plan, and metrics served by the application to a small self-hosted store on the production host, so no visitor or staff data leaves the platform. Alternative: a hosted monitoring service (less to run, one more provider, a DATA_FLOW row and a monthly cap).
- **Q-T2. Who receives alerts, and how?** Recommendation: the system administrator's role mailbox (U-007) by email for every alert, with the publisher's mailbox added for TS-009 and TS-010, after two weeks in a test channel. Alternative: a messaging app channel (faster to notice, one more provider).
- **Q-T3. How long are application logs kept?** Recommendation: 30 days on the host, since they hold no personal field. Alternative: shorter or longer; longer costs disk.
- **Q-T4. The alert and SLO thresholds marked UNKNOWN** (TS-001, TS-003 to TS-009, TS-011, TS-012, TS-014, TS-017, TS-018), and whether every second-factor reset notifies all administrators (TS-013). Recommendation, for the owner to accept or change: site down for 3 consecutive one-minute probes; alert on the first failed_to_store enquiry; enquiry email delivered within 15 minutes; any dead letter; worker heartbeat older than 5 minutes; scheduled publish later than 10 minutes; more than 20 failed sign-ins in 10 minutes; backup missing 26 hours after the last success; notify every reset. None of these values is in force until the owner says so.
- **Q-T5. How long after cutover is TS-015 watched as a priority?** Recommendation: 30 days, then weekly review.

Existing items this file depends on: U-007 (mailboxes), U-009 (email provider), U-011 (RTO and RPO), U-012 (availability period and window), U-013 (retention and obligations), U-022 and D-039 (field Web Vitals), U-073 (Google sign-in), U-094 (proxy and bot check).
