schema: 1
version: 2
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:15Z (no later than: first committed in 9e5d77f; the exact creation time was not recorded, corrected 2026-09-23)
status: approved (D-053, 2026-09-24; version 2 was corrected after the independent review, reports/review-2026-09-23.md)
revised: 2026-09-23T10:35Z (text only: section 10 restore rehearsal moved to the restore target of D-044; the delivery-spec revisions D-045 to D-050 amend records named in the introduction)
based-on: PROJECT_SCOPE scope.md@2 (proposed, D-011), requirements/cross-cutting.md@1, requirements/m0-m1.md@1, features.md@1, reports/audit-2026-09-23.md, ux/charter.md
writer: eng-architect

# Architecture: Iman Academy Digital Platform

Decisions are D-014 to D-041 in `decisions-architecture.md`, all proposed; D-034 to D-041 amend earlier records after the independent review. D-045 to D-050 amend them again after the review of the delivery specs (four database roles, emergency sign-out, fail-safe unpublishing and the public-consent image zone, the static-page CSP, no personal values in audit events, the import through the workflow); where this document and a later D- differ, the later D- wins until this document is next revised. This document states each fact once and points to the decision that governs it. No machine-readable source exists yet; until code exists this document is the source. Nothing here is DECIDED until the owner approves this version and the D- ids.

## 1. Scope of this design

Slice: the whole of Milestone 0 and Milestone 1 (F-001 to F-037) in full, and the structural deferrals of Milestones 2 to 4 (scope.md section 9) as seams only. Requirements served: R-001 to R-097. Tier: T3 (scope.md). Kind: web application, one modular monolith. Run: design.

## 2. Requirements and targets

| R- id | Requirement in short | Target | Method | Proved by | Status |
| --- | --- | --- | --- | --- | --- |
| R-020 | Availability | 99.9 percent per month, excluding the maintenance window; on one VPS this depends on restore speed (risk) | outside monitor every minute on the home page and a health endpoint | eng-verify, eng-telemetry signal | ASSUMED (period and window U-012) |
| R-021 | Recovery | recommended RTO 4 hours, RPO 24 hours for Milestone 1 | timed restore rehearsal on staging | eng-devsecops, eng-verify | UNKNOWN (U-011) |
| R-022 | Performance | LCP 2.5 s or less, INP 200 ms or less, CLS 0.1 or less at p75; TTFB and bytes below the audit baseline (home 0.92 s TTFB, 233,592 bytes uncompressed) | lab runs on staging for four templates, field data after cutover | eng-verify | ASSUMED (owner-documented) |
| R-023 | Accessibility | WCAG 2.2 AA, zero serious or critical scanner violations | scanner in CI plus a manual pass per critical journey | eng-test, eng-verify | ASSUMED (owner-documented) |
| R-025 | Scale | several times current volume; current volume UNKNOWN | load test at the stated multiple | eng-verify | UNKNOWN (U-014) |
| R-026 | Data integrity | no partial transition visible; a repeated webhook changes nothing | interruption and replay tests | eng-test | ASSUMED |
| R-027 | Security controls | every control of PRD 26.1 present (section 9) | control tests, header scan, dependency and container scan in CI | eng-test, eng-review | ASSUMED |
| R-028 | Analytics privacy | zero personal fields in any event | schema test | eng-test | ASSUMED |
| R-030 | Auditability | every audited action writes one event | per-action tests | eng-test | ASSUMED |

## 3. Style and boundaries

Style: modular monolith (D-014) because D-003 requires one deployable and no requirement justifies distribution. Beyond a modular monolith: N/A. One exception inside the one image: a separate worker process for background jobs (D-026), justified by R-052 (a scheduler must not run in every web instance).

| Unit | Responsibility | Owns data | May call | Serves |
| --- | --- | --- | --- | --- |
| identity | accounts, sessions, MFA, Google sign-in (D-017) | users, accounts, sessions, two-factor secrets | audit | R-081, critical |
| access | roles, permission bundles, the policy function (D-018) | roles, role assignments | audit, sites | R-082, R-042, critical |
| sites | sites and hostnames (D-023) | sites | none | R-097 |
| config | typed configuration (D-020) | config values, pending changes | access, audit | R-083, R-004 |
| workflow | definitions and instances (D-019) | workflow definitions, instances, approvals, comments | access, config, audit, notify | R-084, R-046, critical |
| audit | append-only events (D-021) | audit_event | none | R-087, R-030, critical |
| notify | templates, outbox, channels (D-025) | templates, outbox | config | R-086, R-054 |
| files | file references, versions, zones (D-022) | file references | access, audit | R-078, R-080, R-045 |
| cms | content types, navigation, redirects, forms and submissions | pages, programmes, news, events, people, testimonials, galleries, publications, documents, navigation, settings, redirects, form definitions, submissions | workflow, files, access, config, notify, audit, sites | R-067 to R-080, R-088 to R-095 |
| system | health, job wiring | none | all public surfaces | R-020 |
| payments, fundraising, commerce, admissions | reserved boundaries, not built in Milestone 1 (D-015, D-029) | none yet | as their milestones decide | scope section 9 |

Seams for testing: time (an injectable clock for scheduling and effective dates), storage (a file-zone adapter), email (a channel adapter), sign-in (a test identity strategy in non-production only), and later the payment adapter.

Technology in use:

| Choice | Purpose | Basis |
| --- | --- | --- |
| Next.js App Router, React, TypeScript, Node.js | application | D-002 (DECIDED) |
| Payload CMS 3.x with its PostgreSQL adapter | CMS, admin, content data, migrations, jobs | D-002 (DECIDED), D-016, D-026 |
| PostgreSQL | the one database | D-002, D-003 (DECIDED) |
| shadcn/ui, Tailwind CSS with Academy tokens | interface | D-002 (DECIDED), ux/tokens-proposed.md |
| React Hook Form and Zod, validation repeated on the server | forms and validation, configuration schemas | D-002 (DECIDED), D-020 |
| Better Auth 1.x | sign-in, sessions, TOTP, Google, email codes | D-017 (proposed; DP- pending) |
| Docker, Docker Compose or Coolify, GitHub Actions | delivery | D-004 (DECIDED), D-027 |
| Public media store and CDN | images and files | F-006 decision (pending proof of concept) |
| Email provider | notifications | U-009 |

Every package and version is accepted by eng-dependency as a DP- record before it is added (DEPENDENCY gate).

## 4. Domain model

- A **site** is iman.academy or trust.iman.academy. Every content item, navigation tree, role assignment and template belongs to one site (D-023).
- A **person** has one **account** with one or more sign-in methods; staff hold **role assignments** per site; a role is a bundle of permission codes. Applicants and guardians (Milestone 3) are persons with no staff role.
- A **content item** (page, programme, story, event, profile, testimonial, gallery, publication, document) has a draft and published version history (Payload) and a **workflow instance**. Only the workflow service publishes.
- A **workflow definition** is versioned configuration: states, transitions, the roles allowed on each, the approvals required, and an external status label per state. An instance records every transition, approval and comment.
- A **configuration value** belongs to a declared key, has a scope and an effective-from time, and may wait as a pending change for a second approval.
- A **file reference** belongs to a zone, has a version chain, a sensitivity and, for an image of a student, a consent reference.
- An **audit event** is immutable.
- A **redirect** maps an old path on a site to a new path with a status code; the inventory row it came from is kept as its source.
- A **form submission** is stored before it is routed; it records the privacy notice version shown.
Vocabulary shared with the owner: site, section, role, workflow, review, publish, schedule, disposition, redirect, enquiry.

## 5. Data model

source-of-truth: this section, until the Payload collection and migration files exist; then those files, with this section holding ownership and constraints only.

| Entity | Single writer | Store | Key constraints | Retention | Serves |
| --- | --- | --- | --- | --- | --- |
| site | sites | PostgreSQL | unique hostname | permanent | R-097 |
| user, account, session, two-factor | identity | PostgreSQL | unique email per person; session revocable | UNKNOWN (U-013) | R-081 |
| role, role_assignment | access | PostgreSQL | assignment unique per user, role, site | permanent, changes audited | R-082 |
| config_key (code), config_value, config_pending | config | code and PostgreSQL | value validates against the key's schema; one effective value per key, scope and time | permanent history | R-083 |
| workflow_definition, workflow_instance, workflow_event | workflow | PostgreSQL | a transition is valid only if the definition in force allows it | with the content item | R-084 |
| content collections (pages and the other types) | cms | PostgreSQL (Payload) | site id required; slug unique per site and type | versions kept (Payload maxPerDoc set by eng-data) | R-070 to R-079 |
| navigation, settings | cms | PostgreSQL (Payload globals per site) | one per site | versions kept | R-069 |
| redirect | cms | PostgreSQL | unique source path per site; no chains longer than one hop | permanent | R-091 |
| form_definition, submission | cms | PostgreSQL | submission stores the notice version | UNKNOWN (U-013) | R-088 |
| file_reference | files | PostgreSQL, bytes in the zone store | checksum per version; versions never overwritten | public media permanent until retired | R-078, R-080 |
| audit_event | audit | PostgreSQL, INSERT and SELECT only | none editable | UNKNOWN (U-013) | R-087 |
| outbox | notify | PostgreSQL | idempotency key per message | purged after delivery plus a period eng-data sets | R-086 |

Personal data in Milestone 1: staff identities, enquiry submissions, people profiles, testimonial contributors, and images of students. Each table that holds it is marked personal in the data classes of the eng-data migration plan; section 9 gives the classes.

## 6. API contracts

source-of-truth: this section. Frozen at: not frozen, single instance.

| Interface | Consumer | Auth | Pagination and limit | Rate limit | Error model | Version policy | Serves |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Public pages (HTML) | visitors, crawlers | none | listings 12 per page default, 100 maximum (design defaults) | at the proxy | HTML error pages; 404 and 410 per disposition | URLs are the contract (R-044) | R-069 to R-080 |
| Form submission endpoint | visitors | none, bot check | N/A | per source address, configured | field errors in the form's schema shape | versioned by form definition | R-088 |
| Payload admin and REST or local API | staff | session with MFA where required | Payload default page 10, maximum 100 | per account on sign-in | Payload error shape | internal, not public | R-081 to R-087 |
| Health endpoint | the uptime monitor | none, no data returned | N/A | yes | status only | stable | R-020 |
| Sitemap, robots | crawlers | none | sitemap split at 50,000 URLs | at the proxy | N/A | standard | R-090 |

No public data API is offered in Milestone 1. The Payload REST and GraphQL endpoints are restricted to authenticated staff; GraphQL is disabled unless a need appears.

## 7. Integration map

| Integration | Direction | Data | Timeout | Retry and key | Partial failure and degraded mode | Exit path | D- | Serves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Google (staff sign-in) | out | staff email and name | 10 s | no retry; user retries | platform-account sign-in still works | disable the provider | D-017 | R-081 |
| Email provider | out | recipient address, message | 10 s | outbox, backoff, idempotency key per message | message waits in the outbox; the enquiry is already stored | swap the adapter | D-025 | R-086, R-054 |
| Public media store and CDN | out | public images and files | 30 s upload | retry upload with checksum | upload fails visibly; published pages keep serving cached media | copy the bucket | D-022 | R-080 |
| Bot check provider | out | visitor IP, challenge token | 5 s | none | fail closed on submission with a clear message and a fallback contact | swap provider | D-030 | R-088 |
| Search console | out | site verification | N/A | N/A | none | remove | D-028 | R-090 |
| WordPress export | in, once and at the freeze | content, media, redirects, personal data in form entries | per run | re-runnable import keyed by WordPress id | a failed run changes nothing (import in a transaction per batch) | not needed after cutover | F-032 | R-092 |
| Payment gateway (Milestone 2) | both | amounts, references; never card data | set in Milestone 2 | idempotency key per intent and per webhook | pending stays pending, never assumed paid | adapter swap (D-029) | D-029 | Milestone 2 |
| Google Drive and Calendar (Milestone 3) | both | private documents, appointments | set in Milestone 3 | set in Milestone 3 | set in Milestone 3 | zone adapter | D-022 | Milestone 3 |

## 8. Value sources

| Value | Used in | Source type | Governed by |
| --- | --- | --- | --- |
| Menu items and order | site shell | database (navigation per site) | R-069 |
| Footer address and section phone numbers | footer | database (settings per site), migrated from the current footer | R-069, audit 3.4 |
| Operations application link and label | header or footer | configuration | R-093, U-010 |
| Workflow states, transitions, approvals required | editorial | configuration (workflow definitions) | R-084, A-004 |
| Whether reviewer and publisher are separated | editorial | configuration | R-082 |
| Reminder delay for waiting reviews | notifications | configuration, default UNKNOWN | U-007 (owner sets with the mailboxes) |
| Role permissions | every check | database (roles) | R-082, A-005 |
| Which roles need MFA | sign-in | configuration | A-006 |
| Enquiry routing mailbox per form | forms | configuration | R-088, U-007 |
| Form rate limit | forms | configuration, technical default recorded by eng-devsecops | R-088 |
| Redirect targets | every old URL | database, seeded from the inventory | R-091, U-005 |
| Disposition of each URL | migration | owner decision in the inventory | R-064, U-005 |
| Publish and unpublish times | scheduling | user input | R-085 |
| Consent state of an image or testimonial | publication rule | user input now; the consent record from Milestone 3 | R-075, R-076, U-083 |
| Alternative text | images | user input, required | R-080 |
| Privacy notice version | forms | database (documents) | R-095, U-008 |
| Retention periods | deletion | UNKNOWN | U-013 |
| Brand colours, type, spacing | every page | design tokens in code | U-025 |

## 9. Security

Data classes: public (published content, public media); internal (drafts, configuration, workflow comments); personal (staff identities, enquiry submissions, testimonial contributors, profiles, images of students); secret (OAuth client secret, database credentials, storage keys, email provider key, session signing keys). Sensitive admissions, medical and money classes arrive in Milestones 2 and 3 and each gets its compartment (D-018).
Trust boundaries and entry points: the public site and form endpoint (untrusted input: validation with Zod on the server, bot check, rate limits); the admin panel and API (authenticated, MFA for privileged roles); file uploads (type and size allow-list, content-type sniffing, image re-encoding, never executable, stored outside the web root); the WordPress export (untrusted content: no HTML carried except through the sanitising import, R-092); later, webhooks (signature check, D-029).
Authentication and authorisation: D-017 and D-018. Every check runs on the server through `can()`; the admin interface hides what the policy denies, but hiding is never the control (R-042). Sessions are checked against the account's status on every request (AC-027).
Secrets: in each host's environment store; injected at runtime; never in the repository, the image, logs, errors or client bundles (R-040); rotated on staff departure and on a schedule (yearly is a design default), by the owner or the administrator (an A3 step).
Personal-data handling: collected only through the listed forms; used only for the stated purpose; retention and deletion periods UNKNOWN until U-013; providers receiving personal data are the email provider (addresses) and, if chosen, the proxy and bot check (IP addresses). Cross-border transfer: UNKNOWN (R-011, U-013).
Audit logging: D-021. Logged: sign-in and failures, MFA enrolment and reset, role and permission changes, configuration changes, workflow transitions, publish and unpublish, redirect changes, exports, account suspension. Readable by the system administrator and roles granted `audit.read`.
Headers and transport: TLS everywhere with HSTS; a Content Security Policy with nonces for scripts; X-Content-Type-Options, frame-ancestors none (except where a payment page later needs otherwise), Referrer-Policy strict-origin-when-cross-origin, a minimal Permissions-Policy. Today's site sends only `upgrade-insecure-requests` (audit section 6); the new site must pass a header scan (R-027).
Compliance triggers, UNKNOWN until the owner names the requirement: personal data, children (images now, applications later), cross-border transfer, accessibility (target set by PRD 30), payments later.
Abuse cases:
- A bot floods the enquiry form: bot check, rate limit per source, stored-first so a flood cannot drop real enquiries silently; alerts on volume (eng-telemetry).
- Credential stuffing on staff sign-in: rate limits, lockout with notice, MFA for privileged roles, Google sign-in for Workspace staff.
- A contributor publishes without review: only the workflow service publishes, and it checks the definition in force (R-046, AC-032).
- A reviewer approves their own draft into publication: separation of duties in configuration (AC-028).
- A malicious upload (script disguised as an image): allow-list, re-encoding, separate storage origin.
- Stored script in rich text or imported WordPress HTML: rich text stored as structured data, rendered by components, never as raw HTML (AC-014, AC-044).
- A departed staff member keeps access: offboarding suspends the platform account, which ends every session on the next request (AC-027). Removing the Workspace account alone stops new Google sign-ins but not a session already open (D-034).
- A password sign-in skips the second factor: Payload's own local login is disabled, so the only sign-in path is the one that enforces MFA (D-034, R-306, AC-187).
- Session theft: HttpOnly, Secure, SameSite cookies, origin checks on state changes, idle and absolute timeouts (D-034).
- An open redirect through the redirect table: targets limited to the site's own paths or an allow-list of hosts.
- Enumeration of hidden people profiles or drafts: the same `can()` check on every read path, including sitemap and search (AC-018, AC-040).
Critical components (T3 scrutiny): identity, access, workflow, audit, forms, redirects, and the import.

## 10. Failure and consistency

| Integration or workflow | Timeout | Retry and key | Partial-failure behaviour | Degraded mode |
| --- | --- | --- | --- | --- |
| Unpublish or consent withdrawal, then cache purge | 5 s transaction, purge job 30 s | purge retried 5 times (design default) | the item is unavailable at the origin first; a failing purge alerts the publisher and administrator (D-041) | the application refuses to serve the item even while a cached copy may exist at the proxy |
| Workflow transition and publish | 5 s database transaction | none automatic; user retries | transition, version change and audit event commit together or not at all (R-026) | public site serves the last published version |
| Scheduled publish job | 60 s per job | 3 attempts with backoff (design default), key = item and scheduled time | job failed stays visible to publishers (R-052) | content remains in its previous state |
| Enquiry submission | 5 s | none for the visitor; the outbox retries email | stored first; email later (R-054) | visitor sees a confirmation once stored; staff see it in the queue |
| Email send | 10 s | outbox, 5 attempts with backoff (design default), dead-letter | message remains queued | queue view shows undelivered |
| Media upload | 30 s | client retry with checksum | no reference saved until the bytes are stored | editing continues without the image |
| Import run | per batch | re-runnable, idempotent by WordPress id | a batch commits whole or not at all | the previous import remains |
| Deployment | set by eng-devsecops | none | migration expand then contract, so the previous image still runs | roll back to the previous image (R-053) |

Transaction boundaries: a workflow transition with its version change and audit event; a configuration change with its audit event; a submission with its outbox row. Consistency: strong within PostgreSQL; the public cache is eventually consistent, revalidated on publish within seconds.
Recovery objectives: tolerable outage UNKNOWN (U-011; recommended 4 hours), tolerable loss UNKNOWN (U-011; recommended 24 hours).
Backup and restore: nightly database dump and media sync, encrypted, to a second failure domain; restore rehearsed on the separate, locked-down restore target, never on staging (D-044), on a schedule eng-devsecops sets (AC-005).

## 11. State and processing

State: PostgreSQL is authoritative for everything except file bytes (zone store). The public page cache is derived and revalidated on publish (D-028). Sessions live in PostgreSQL through the identity module.
Workflows: editorial (D-019); scheduled publish (D-026); enquiry routing (D-025); import (F-032). A half-finished import is repaired by re-running it.
Asynchronous processing: Payload jobs queue in PostgreSQL, run only by the worker (D-026); at-least-once delivery, so every job is idempotent by key; failed jobs stay visible; the queue backlog is a telemetry signal.

## 12. Operations

Observability: structured logs with a request id and no personal fields; metrics for request rate and errors, job backlog and failures, outbox backlog, sign-in failures, form volume; alerts for the uptime check, job failures, outbox dead letters and backup failures. Detail: eng-telemetry's TELEMETRY_SPEC.
Deployment: D-027. Environments: local (E0), staging (E1, synthetic or masked data only, R-041), production (E3). Detail: eng-devsecops's INFRASTRUCTURE_SPEC, ENVIRONMENT_SPEC and RELEASE_RUNBOOK.
Operational concerns: backups (section 10); certificate renewal automatic; dependency and base-image updates weekly by pull request; the designated administrator can release and roll back from the runbook (R-029).

## 13. Migration and compatibility

Compatibility surface: every public URL of the current site (R-044) and, after cutover, every URL of the new site. Versioning: URLs never change without a redirect.
Content migration: F-032, from the WordPress export to the content types, re-runnable and idempotent, with counts reconciled against the inventory; the final run follows the content freeze. The export stays outside the repository (wordpress-migration rule).
Schema migration: Payload's migration system only, expand then contract, reviewed by eng-data, applied as a release step; a production migration is an A3 step authorised by the owner for each occasion. Downtime budget for Milestone 1 releases: none planned; cutover itself is a DNS change by the owner with WordPress kept as the rollback until the owner retires it.

## 14. Implementation constraints

| Constraint | Tag | Source |
| --- | --- | --- |
| No module imports another module's internals or writes its tables | design | D-014, D-015 |
| Every protected read and write passes `can()` on the server | design | D-018, R-042 |
| Only the workflow service sets published state | design | D-019, R-046 |
| Every value the PRD expects to change is a configuration key | owner | D-007, D-020 |
| Every money amount uses the Money type, from the first price shown | design | D-029 |
| No raw HTML stored or rendered from content | design | R-070, R-092 |
| Every content, navigation and role record carries a site id | design | D-023 |
| No secret in the repository, image, logs or client code | owner | R-040, platform guardrails |
| No real personal data outside production | owner | R-041 |
| Every package added through a DP- record | design | DEPENDENCY gate |
| Every new file carries the attribution header | owner | D-013 |
| The live WordPress site is never written to | owner | R-013 |

## 15. Coverage and traceability

| Concern | Section | N/A reason |
| --- | --- | --- |
| architecture style | 3 | |
| system boundaries | 3, 7 | |
| domains and domain boundaries | 3, 4 | |
| modules, components, services | 3 | |
| technology choices | 3 | |
| seams for testing | 3 | |
| data ownership | 3, 5 | |
| data model, persistence | 5 | |
| state | 11 | |
| caching | 11, D-028 | |
| workflows | 11, D-019 | |
| asynchronous processing | 11, D-026 | |
| transaction boundaries | 10 | |
| consistency model | 10 | |
| failure handling | 10 | |
| APIs and contracts | 6 | |
| integrations | 7 | |
| external providers | 7 | |
| security | 9 | |
| authorization | 9, D-018 | |
| scalability | 2 | target UNKNOWN (U-014) |
| performance | 2 | |
| observability | 12 | |
| deployment | 12, D-027 | |
| operational concerns | 12 | |
| migration strategy | 13 | |
| compatibility strategy | 13 | |

27 of 27 concerns answered. Traceability: every unit in section 3 names its R- ids; elements with no R- id: 0. Milestone 1 R- ids with no element: 0 of 38 (R-060 to R-097 map to the units above; R-060 is the project map, served by tools/project-map/). The worker process cites R-052.

## 16. Structural deferrals

| F- id | Deferral type | Do not build | Do not preclude: how | D- id |
| --- | --- | --- | --- | --- |
| F-056, F-078, F-080 | architecturally important | applicant, guardian, student accounts; federation | one identity table and a standards-based library | D-017 |
| F-057, F-060 | architecturally important | relationships and sensitive compartments | `can()` over role, site, relationship and compartment | D-018 |
| F-059, F-063, F-068 | architecturally important | admissions configuration | scoped, effective-dated configuration keys | D-020 |
| F-064, F-067 | architecturally important | admissions stages | the shared workflow engine with external status mapping | D-019 |
| F-061 | architecturally important | private document zone | file references with zones and sensitivity | D-022 |
| F-038, F-039, F-082 | architecturally important | payments, funds, currencies | Money type, reserved payments boundary, fund and entity dimension | D-029 |
| F-037, F-044 | architecturally important | Trust public launch and funds | sites as tenants from the first migration | D-023 |
| F-055, F-079 | architecturally important | transaction and SMS messages | outbox and channel interface | D-025 |
| F-074 | architecturally important | retention deletion | audit events without sensitive values; deletion jobs later | D-021 |
| F-075 | architecturally important | PWA | no personal data cached in the client; authenticated routes never cached | D-028 |
| F-072 | architecturally important | consent records (F-016 galleries is built in Version 1 with the consent reference; it is not a deferral) | consent reference on file references | D-022 |
| F-040, F-041, F-046, F-087 | architecturally important | donations, receipts, checkout, donor records | Money type, payments boundary, legal entity on money records, receipt templates per entity | D-029, D-037 |
| F-045, F-051 | architecturally important | products and paid downloads | publication records can link to a product; a private zone for paid files | D-035 |
| F-042 | Needs Decision (U-053), not a structural deferral | payment evidence uploads, only if bank transfers stay | the private-money zone is available if the owner keeps them | D-035 |
| F-058, F-071 | architecturally important | child records, enrolment | one identity table and household relationships; the enrolment transition as a workflow state | D-017, D-019 |
| F-069 | architecturally important | parent status view | external status mapping in workflow definitions | D-019 |
| F-068 | architecturally important | capacity by grade, class and gender grouping | configuration scope dimensions include gender grouping | D-036 |
| F-060 | architecturally important | document categories and end dates | category and terminal date on file references | D-035 |
| F-084 | architecturally important | personal data requests | every personal field classed, so it can be found, exported or erased | D-040 with the eng-data classes |
| F-080 | architecturally important | student accounts (only if the owner scopes a portal, U-069) | one identity table; nothing student-specific is built, and PRD 4.2 keeps operational portals in the operations application | D-017 |
| F-029, F-081 | temporarily deferred | search | PostgreSQL full-text when needed | none needed |

## 17. Decisions, deviations and unresolved

Decisions this design rests on: D-014 structure; D-015 modules; D-016 collections and ledgers; D-017 identity; D-018 authorisation; D-019 workflow; D-020 configuration; D-021 audit; D-022 files; D-023 sites; D-024 Arabic; D-025 notifications; D-026 jobs; D-027 delivery; D-028 rendering; D-029 money; D-030 forms; D-031 analytics (superseded by D-039); D-032 testing technology; D-034 sign-in hardening; D-035 file zones and categories; D-036 configuration dimensions; D-037 legal entity; D-038 scheduled publishing through workflow; D-039 analytics collector; D-040 database roles; D-041 fail-safe unpublishing.

Approved deviations: none yet.

Unresolved:

| U- id | Question | Blocks | Reason and owner |
| --- | --- | --- | --- |
| U-011 | recovery objectives | production readiness of F-003, F-004 | the owner |
| U-012 | availability period and window | the availability target | the owner |
| U-009 | email provider | F-026 build | the owner (provider receives addresses) |
| U-094 | proxy and bot-check providers | D-028, D-030 provider choice | the owner |
| U-073 | Google API authorisation | Google sign-in in F-021 | the owner (Workspace administration) |
| U-013 | data-protection obligations | production of forms and retention values | the owner's adviser |
| U-014 | current volume | the load target | non-blocking; measurable |

Open assumptions: A-040 (the identity bridge, proved in slice S1), A-041 (form definitions), A-042 (the multi-tenant plugin under can(), slice S1), A-043 (backup codes and second-factor reset, slice S1).

Structural coverage: the rows of section 16 cover 31 of 31 features marked structural in features.md (29 before the review, plus F-084 and F-087 added by it).
