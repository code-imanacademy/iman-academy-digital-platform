schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T07:37Z
status: proposed
based-on: PRD v0.3, Open Questions v0.2, Clarification Questions v0.1, reports/audit-2026-09-23.md, ux/current-site-audit.md
writer: eng-scope

# Requirements that apply to every milestone

Constraints, non-functional requirements, never-events and failure expectations shared by the whole platform. Milestone requirements are in the other files of this folder. Record form: `templates/requirements.md` of eng-scope.

How to read the status. The PRD and the question documents are the owner's own documents, but the PRD is a discussion draft. A statement taken from them is `ASSUMED (owner-documented)` until the owner approves this scope version, and the approval D- turns each into DECIDED. A statement resting on a D- that already exists is DECIDED now. UNKNOWN means no source gives the value, and a U- carries the question.

## Constraints

R-001 | kind: constraint | critical: no | source tag: owner | status: DECIDED
The platform is built with Next.js App Router, React and TypeScript on Node.js, shadcn/ui and Tailwind CSS, Payload CMS inside the Next.js application, and PostgreSQL.
INTENDED, DECIDED | source: D-002 | certainty: high | may be changed by: the owner | 2026-08-09
refs: D-002

R-002 | kind: constraint | critical: no | source tag: owner | status: DECIDED
The platform is one deployable application with one primary PostgreSQL database and separate domain modules. No microservices.
INTENDED, DECIDED | source: D-003 | certainty: high | may be changed by: the owner | 2026-08-09
refs: D-003

R-003 | kind: constraint | critical: no | source tag: owner | status: DECIDED
Development is local, source control is the private GitHub repository, staging runs on a VPS isolated from production, production runs on a Hostinger VPS, and nothing reaches production except through a pull request to a protected branch.
INTENDED, DECIDED | source: D-004 | certainty: high | may be changed by: the owner | 2026-08-09
refs: D-004

R-004 | kind: constraint | critical: no | source tag: owner | status: DECIDED
Every business value the PRD expects to change (capacities, fees, dates, periods, workflow stages and transitions, role permissions, form fields, links) is changed through authorised administration without a code change or redeployment.
INTENDED, DECIDED | source: D-007 | certainty: high | may be changed by: the owner | 2026-08-09
refs: D-007, F-023

R-005 | kind: constraint | critical: no | source tag: owner | status: DECIDED
Permissions and approvals attach to roles and workflow states. No rule names a person.
INTENDED, DECIDED | source: D-007 | certainty: high | may be changed by: the owner | 2026-08-09
refs: D-007, F-022, F-024

R-006 | kind: constraint | critical: no | source tag: owner | status: DECIDED
Public content is in English, with Arabic (right to left) where required. No other language is required.
INTENDED, DECIDED | source: D-008 | certainty: high | may be changed by: the owner | 2026-08-09
refs: D-008, F-019

R-007 | kind: constraint | critical: yes | source tag: owner | status: DECIDED
Nothing from the separate operations application is rebuilt here: fee tracking, HR, payroll, receivables, expenses, banking, accounting, or the broader student and parent operational portals.
INTENDED, DECIDED | source: D-006 | certainty: high | may be changed by: the owner | 2026-08-09
refs: D-006, F-033

R-008 | kind: constraint | critical: no | source tag: owner | status: DECIDED
The rebuilt public site keeps a close resemblance to the current visual theme and menu structure, and may improve layout, visual appeal and navigation.
INTENDED, DECIDED | source: D-009 | certainty: high | may be changed by: the owner | 2026-08-09
refs: D-009, F-008, F-009, U-006

R-009 | kind: constraint | critical: no | source tag: owner | status: DECIDED
The repository keeps a project map of every file, its connections and its change history from the first day.
INTENDED, DECIDED | source: D-010 | certainty: high | may be changed by: the owner | 2026-09-23
refs: D-010, F-001

R-010 | kind: constraint | critical: yes | source tag: document | status: UNKNOWN
The platform meets the data-protection obligations that apply to the personal data it collects, which from Milestone 1 includes enquiry-form data and from Milestone 3 children's and sensitive data. The applicable law and its requirements are not stated in any source. No skill interprets the law.
UNKNOWN | source: PRD 26 (the trigger), no source for the obligation | certainty: low | may be changed by: the owner | 2026-09-23
refs: U-013, R-011

R-011 | kind: constraint | critical: yes | source tag: document | status: UNKNOWN
Personal data may be stored or processed outside Sri Lanka (Google Workspace, a media CDN, an email provider, a payment gateway) only as the applicable obligations allow. Which transfers are allowed is not stated in any source.
UNKNOWN | source: PRD 21, PRD 22 (the providers), no source for the rule | certainty: low | may be changed by: the owner | 2026-09-23
refs: U-013

R-012 | kind: constraint | critical: yes | source tag: document | status: ASSUMED (owner-documented)
Retention periods are configurable, and the production values are set only after the Academy confirms its policy with legal or privacy review.
INTENDED, ASSUMED | source: PRD 14.4, PRD 26.3 | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-074, U-013

R-013 | kind: constraint | critical: yes | source tag: owner | status: DECIDED
The live WordPress site is never written to by this project before cutover, and DNS changes, the content freeze and WordPress retirement are the owner's actions.
INTENDED, DECIDED | source: .claude/rules/wordpress-migration.md, written by the owner | certainty: high | may be changed by: the owner | 2026-09-23
refs: F-032, F-036

## Non-functional requirements

R-020 | kind: NFR | class: availability and recovery | critical: yes | source tag: document | status: ASSUMED (owner-documented)
The public site and the admissions service are available 99.9 percent of the time, excluding planned maintenance.
required level: 99.9 percent per calendar month (PRD gives the percentage; the period is UNKNOWN, U-012) | measurement method: an external uptime check of the public home page and one authenticated health endpoint, every minute, from outside the hosting provider (method proposed, U-012) | proved by: eng-verify, with the signal from eng-telemetry
INTENDED, ASSUMED | source: PRD 30 | certainty: medium | may be changed by: the owner | 2026-08-09
refs: U-011, U-012

R-021 | kind: NFR | class: availability and recovery | critical: yes | source tag: document | status: UNKNOWN
The tolerable outage (RTO) and the tolerable data loss (RPO) for production are stated by the owner before production.
required level: UNKNOWN | measurement method: a timed restore rehearsal on staging | proved by: eng-devsecops rehearsal, eng-verify
UNKNOWN | source: PRD 27.3 asks for tested restores; no figure given | certainty: low | may be changed by: the owner | 2026-09-23
refs: U-011, F-004

R-022 | kind: NFR | class: performance | critical: no | source tag: document | status: ASSUMED (owner-documented)
Primary public templates meet good Core Web Vitals and are materially faster than the WordPress baseline.
required level: at the 75th percentile, Largest Contentful Paint 2.5 seconds or less, Interaction to Next Paint 200 milliseconds or less, Cumulative Layout Shift 0.1 or less (the published thresholds for "good"); and a lower time to first byte and lower transferred bytes than the baseline in reports/audit-2026-09-23.md section 8 on the same four pages | measurement method: lab measurement on staging for the home, programme, news post and contact templates, then field data after cutover | proved by: eng-verify, with regression checks from eng-test
INTENDED, ASSUMED | source: PRD 30, PRD 32 ("materially faster") | certainty: medium | may be changed by: the owner | 2026-08-09
refs: F-008, F-010

R-023 | kind: NFR | class: accessibility | critical: yes | source tag: document | status: ASSUMED (owner-documented)
Public and admissions journeys conform to WCAG 2.2 level AA.
required level: WCAG 2.2 AA | measurement method: an automated accessibility scan with zero serious or critical violations on every public template, plus a manual keyboard and screen-reader pass of each critical journey | proved by: specified by eng-uiux, automated by eng-test, manual by eng-verify
INTENDED, ASSUMED | source: PRD 30 | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-008, ux/current-site-audit.md section 7

R-024 | kind: NFR | class: other (browser support) | critical: no | source tag: document | status: ASSUMED (owner-documented)
The platform works on current major desktop and mobile browsers, and admissions forms are designed mobile first.
required level: the current and previous major version of Chrome, Safari, Firefox and Edge, on desktop and mobile (the version window is proposed) | measurement method: end-to-end tests on the browser matrix in ux/charter.md | proved by: eng-test, eng-verify
INTENDED, ASSUMED | source: PRD 30 | certainty: medium | may be changed by: the owner | 2026-08-09
refs: ux/charter.md

R-025 | kind: NFR | class: other (scalability) | critical: no | source tag: document | status: UNKNOWN
The platform supports several times the current website traffic and admissions volume without architectural redesign.
required level: several times current volume (PRD); the current volume is UNKNOWN (U-014) | measurement method: a load test on staging at the stated multiple of the measured baseline | proved by: eng-verify
UNKNOWN | source: PRD 30 | certainty: low | may be changed by: the owner | 2026-09-23
refs: U-014

R-026 | kind: NFR | class: data integrity | critical: yes | source tag: document | status: ASSUMED (owner-documented)
Workflow and payment state changes are transactional, and gateway webhooks are processed idempotently.
required level: no partial state change is ever visible, and a repeated webhook changes nothing | measurement method: tests that interrupt a transition and replay a webhook | proved by: eng-test, checked by eng-review
INTENDED, ASSUMED | source: PRD 30 | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-024, F-038

R-027 | kind: NFR | class: security | critical: yes | source tag: document | status: ASSUMED (owner-documented)
The platform has TLS on all traffic, server-side authorisation for every protected record and file, MFA for privileged roles, secure sessions and account recovery, rate limiting, bot protection on public forms and sign-in, a Content Security Policy and modern security headers, strict input validation and safe upload handling, secrets outside the repository, dependency and container patching, audit trails for high-impact actions, and a rapid account revocation process.
required level: each control present | measurement method: security tests per control, a header scan of every environment, a dependency scan in CI | proved by: eng-test, checked by eng-review
INTENDED, ASSUMED | source: PRD 26.1 | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-021, F-022, F-027, F-028

R-028 | kind: NFR | class: privacy and retention | critical: yes | source tag: document | status: ASSUMED (owner-documented)
Analytics are privacy-conscious and never receive applicant personal data, uploaded documents or sensitive admissions fields.
required level: zero personal fields in any analytics event | measurement method: inspection of the analytics event schema and a test that fails on a personal field | proved by: eng-review, eng-verify
INTENDED, ASSUMED | source: PRD 24.3 | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-034

R-029 | kind: NFR | class: other (maintainability) | critical: no | source tag: document | status: ASSUMED (owner-documented)
Deployment, configuration and rollback are documented well enough that the designated administrator can perform them without a developer.
required level: a rehearsal by the administrator from the documents alone succeeds | measurement method: a rehearsal on staging | proved by: eng-devsecops, eng-verify
INTENDED, ASSUMED | source: PRD 30, PRD 32 | certainty: medium | may be changed by: the owner | 2026-08-09
refs: F-003, F-004

R-030 | kind: NFR | class: other (auditability) | critical: yes | source tag: document | status: ASSUMED (owner-documented)
High-impact actions and configuration changes are attributable to a person and timestamped.
required level: every action in the audited list of F-027 writes an event | measurement method: tests per action | proved by: eng-test
INTENDED, ASSUMED | source: PRD 30, PRD 26.1 | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-027

## Never-events

Each is written so a test can detect it.

R-040 | kind: never-event | critical: yes | source tag: document | status: ASSUMED (owner-documented)
A secret (credential, token, key or connection string) is never committed to the repository or written into a log, an error page or client code.
INTENDED, ASSUMED | source: PRD 26.1, PRD 27.2 | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-002

R-041 | kind: never-event | critical: yes | source tag: owner | status: DECIDED
Real applicant, guardian, donor or buyer data never appears in fixtures, seed data, logs, analytics events, error reports, screenshots or prompts to a model.
INTENDED, DECIDED | source: .claude/rules/platform-guardrails.md | certainty: high | may be changed by: the owner | 2026-09-23
refs: F-002, F-034

R-042 | kind: never-event | critical: yes | source tag: document | status: ASSUMED (owner-documented)
A protected record or file is never returned to a request whose server-side authorisation check has not passed, whatever the interface shows or hides.
INTENDED, ASSUMED | source: PRD 5.1, PRD 26.1 | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-022

R-043 | kind: never-event | critical: yes | source tag: document | status: ASSUMED (owner-documented)
A suspended account, or a person whose role was removed, never completes a protected action after the change is saved.
INTENDED, ASSUMED | source: PRD 10.1 | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-021, F-022

R-044 | kind: never-event | critical: yes | source tag: document | status: ASSUMED (owner-documented)
After cutover, a URL listed in the migration inventory never returns 404 unless its recorded disposition is retire.
INTENDED, ASSUMED | source: PRD 28.2, .claude/rules/wordpress-migration.md | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-005, F-031, F-036

R-045 | kind: never-event | critical: yes | source tag: document | status: ASSUMED (owner-documented)
A sensitive file (admissions document, proof of income, medical or learning-support evidence) is never stored in, or served from, the public media library.
INTENDED, ASSUMED | source: PRD 26.2 | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-020, F-061

R-046 | kind: never-event | critical: yes | source tag: document | status: ASSUMED (owner-documented)
Content never becomes public without passing the review steps its workflow configuration requires at the time of publication.
INTENDED, ASSUMED | source: PRD 9.2, Clarification B3 | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-024, F-025

R-047 | kind: never-event | critical: yes | source tag: document | status: ASSUMED (owner-documented)
A student image is never published while its consent state is anything other than cleared, once the gallery consent rule of U-083 is decided as blocking.
INTENDED, ASSUMED | source: PRD 9.3, Clarification B5 | certainty: medium (depends on U-083) | may be changed by: the owner | 2026-08-09
refs: F-016, F-020, U-083

R-048 | kind: never-event | critical: yes | source tag: document | status: ASSUMED (owner-documented)
A configuration or permission change is never applied without an audit event naming who changed what, from which value, to which value.
INTENDED, ASSUMED | source: PRD 25.3, PRD 26.1 | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-023, F-027

## Failure expectations

R-050 | kind: failure expectation | critical: yes | source tag: design | status: ASSUMED
When an external provider (email, file storage, Google, a payment gateway) is unavailable, the public site keeps serving published content, the action that needed the provider shows a clear error, and nothing is recorded as done that did not happen.
INTENDED, ASSUMED | source: PRD 30 (availability, data integrity), proposed by eng-scope | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-026, F-028, F-038

R-051 | kind: failure expectation | critical: yes | source tag: document | status: ASSUMED (owner-documented)
A sensitive submission counts as complete only after the server confirms it, and the person submitting sees whether it was received.
INTENDED, ASSUMED | source: PRD 10.4 | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-028, F-062, F-075

R-052 | kind: failure expectation | critical: no | source tag: design | status: ASSUMED
A scheduled publish or unpublish that fails is visible to the publishing role and is retried or reported, never silently skipped.
INTENDED, ASSUMED | source: PRD 9.2 (scheduling), proposed by eng-scope | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-025, F-026

R-053 | kind: failure expectation | critical: yes | source tag: document | status: ASSUMED (owner-documented)
A failed deployment can be rolled back to the previous release, and a failed database migration can be recovered from the backup taken before it.
INTENDED, ASSUMED | source: PRD 27.2 | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-003, F-004

R-054 | kind: failure expectation | critical: yes | source tag: design | status: ASSUMED
When an enquiry cannot be delivered to its recipient mailbox, it is still stored and visible to the staff role that handles enquiries.
INTENDED, ASSUMED | source: proposed by eng-scope from R-050 | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-028

## Additions after the independent review of 2026-09-23

R-298 | kind: NFR | class: security | critical: yes | source tag: document | status: ASSUMED (owner-documented)
Staff can recover a lost password and a lost second factor safely: a password by an expiring single-use link, a second factor only through a reset by a system administrator (with a second administrator's approval for a privileged role), and every reset is audited.
required level: every listed recovery path exists and is audited | measurement method: security tests per path | proved by: eng-test, checked by eng-review
INTENDED, ASSUMED | source: PRD 26.1 ("Secure session handling, account recovery"); the reset procedure is a design proposal (D-034) | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-021, D-034, AC-186

R-299 | kind: NFR | class: reliability | critical: yes | source tag: document | status: ASSUMED (owner-documented)
An incident response procedure and an emergency maintenance procedure exist, name who acts, and include rapid revocation of a staff account; both are rehearsed before production.
required level: both procedures written and rehearsed once on staging | measurement method: a timed rehearsal | proved by: eng-devsecops, eng-verify
INTENDED, ASSUMED | source: PRD 26.1 ("Incident response and rapid account revocation process"), PRD 27.2 ("Document rollback, database restore and emergency maintenance procedures") | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-003, AC-188

R-300 | kind: NFR | class: other (visual acceptance) | critical: no | source tag: document | status: ASSUMED (owner-documented)
Key rebuilt templates are compared with the current site's screenshots at desktop, tablet and mobile widths, and each page passes a page-by-page visual and content acceptance on staging before cutover.
required level: every template in engineering/ux/baseline/ compared; every inventory page accepted | measurement method: automated screenshot comparison plus the acceptance record of U-003 | proved by: eng-test, eng-verify
INTENDED, ASSUMED | source: PRD 29 ("Visual regression"), PRD 28.1 step 9 | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-008, F-036, AC-189

R-302 | kind: functional | critical: yes | source tag: document | status: UNKNOWN
A person whose data the platform holds can ask to see, correct, export or delete it, and authorised staff handle the request within a recorded process.
UNKNOWN | source: Clarification R5 (asked, unanswered); PRD 26.3 (retention and deletion workflows); the obligation itself waits for U-013 | certainty: low | may be changed by: the owner | 2026-09-23
refs: F-084, U-013, AC-183

R-306 | kind: never-event | critical: yes | source tag: document | status: ASSUMED (owner-documented)
A user holding a privileged role never reaches a privileged action through any sign-in path that did not verify their second factor, including a framework's built-in login endpoint.
INTENDED, ASSUMED | source: PRD 5.1, PRD 26.1 (MFA for privileged roles); review finding RF-L4 | certainty: high | may be changed by: the owner | 2026-09-23
refs: F-021, D-034, AC-187

AC-183 | req: R-302 | check: real-system | risk: high | critical: yes | status: UNKNOWN (U-013)
Given a verified request from an enquirer to delete their enquiry data, when authorised staff complete it, then the submission's personal fields are removed or anonymised, an audit event records the request and the action without the personal values, and the enquirer is told.
refs: F-084

AC-186 | req: R-298 | check: automated | risk: high | critical: yes | status: ASSUMED
Given a privileged staff member who lost their second factor, when one system administrator resets it, then the reset takes effect only after a second administrator approves, and both actions appear in the audit log.
refs: F-021, D-034

AC-187 | req: R-306 | check: automated | risk: high | critical: yes | status: ASSUMED
Given the deployed application, when a request is sent to the framework's built-in login and forgot-password endpoints for staff users, then no session is issued and no reset email is sent, and the only working sign-in path requires the second factor for privileged roles.
refs: F-021, D-034

AC-188 | req: R-299 | check: real-system | risk: high | critical: yes | status: ASSUMED
Given the incident procedure, when the rehearsal on staging revokes a compromised staff account and restores service from the runbook, then every step completes as written, and the time taken is recorded.
refs: F-003

AC-189 | req: R-300 | check: automated | risk: medium | critical: no | status: ASSUMED
Given the baseline screenshots in engineering/ux/baseline/, when the visual comparison runs against staging at 1440, 768 and 390 pixels, then each template's result is recorded, and differences are accepted or fixed before cutover.
refs: F-008, F-036
