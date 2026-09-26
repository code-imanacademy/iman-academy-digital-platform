# Verification report: IADP Slice S1 (F-008, F-010, F-021, F-022, F-024)

```
schema: 1
version: 1
status: proposed anchor 8b01e50ab83d88bc74cb9754454f7fb65173132e 2026-09-26
based-on: REQUIREMENTS engineering/requirements/m0-m1.md@8b01e50, PROJECT_SCOPE engineering/features.md@8b01e50 (F-008 In progress, F-010 Implemented awaiting verification, F-021 Implemented awaiting verification, F-022 Implemented awaiting verification, F-024 Implemented awaiting verification; F-023 Proposed/not built, F-026 Proposed/not built), UIUX_SPEC none, test report none supplied
refs: F-008, F-010, F-021, F-022, F-024, AC-009, AC-010, AC-011, AC-014, AC-025, AC-026, AC-027, AC-028, AC-029, AC-032, AC-033, AC-034, V-001 to V-013
supersedes: none
```

## 1. Run

| Field | Value |
| --- | --- |
| Called by | the orchestrator (eng, dispatched as the verifier agent), on behalf of the owner |
| Tier and reason | T1: a real-system, one-time fresh-context proof of every named AC id, before any release gate; the brief asked for every one of the 12 criteria to carry a status |
| Independence | L1, fresh context (this session was spawned solely to verify; it built nothing) |
| Attended or unattended | Unattended (no owner present this session); every question that would otherwise need the owner is recorded under Unresolved (section 15) instead of assumed |
| Instance and claim | Single run, no TEAM mode |
| Conditional gates triggered | DATA: N/A, no shared migration was run or is claimed; DELIVERY: N/A, nothing was deployed; DEPENDENCY: N/A, no dependency change is under test; OBSERVABILITY: N/A, no telemetry claim is under test; ROLLOUT: N/A, no flag rollout is under test |
| OS and shell | Windows 11 Pro 10.0.26200, Git Bash (POSIX sh) inside a Bash tool |
| Capability probe | Shell: available (Bash). Browser automation: not available in this session -- every scenario that needs a real browser (AC-011 in full, the visual half of AC-009) is marked NOT RUN with the reason, per the brief. Network: available (curl against localhost only; no outbound calls were made). Subagents: not used. |
| Run window | 2026-09-26T15:23Z (baseline database count) to 2026-09-26T16:12Z (disposable database dropped) |
| Scope of the run | Slice S1 acceptance criteria only, as named in the brief: AC-009, AC-010, AC-011 (F-008); AC-014 (F-010); AC-025, AC-026, AC-027 (F-021); AC-028, AC-029 (F-022); AC-032, AC-033, AC-034 (F-024). 12 AC ids, not the full requirements corpus (m0-m1.md also carries M0 and later-M1 criteria outside this slice, which this report does not score). |

## 2. Candidate

| Field | Value |
| --- | --- |
| Anchor | 8b01e50ab83d88bc74cb9754454f7fb65173132e (dev-ahmed, clean tree confirmed by `git status --porcelain` at session start) |
| Candidate kind | Single candidate (no TEAM mode) |
| Also pinned | Not applicable: no release digest, flag configuration version or external infrastructure revision is carried by this run |
| Footprint | None: this run wrote no product file. Its own writes were engineering/reports/verification-2026-09-26.md and engineering/work/verify-s1/** (git-ignored evidence), plus the disposable database iadp_verify_s1 (dropped at teardown) |
| Changed outside the footprint | Yes, by a concurrent session, not by this run. The tree was clean (`git status --porcelain` empty) when this run began at 2026-09-26T15:23Z. By the time this report was finalised, `git status --porcelain` also showed: modified docker-compose.yml, engineering/decisions.md, engineering/dependencies.md, engineering/features.md, engineering/features/m0-foundations.md, engineering/features/m1-platform-and-cutover.md, engineering/features/m1-site-and-content.md, engineering/release-runbook.md, next.config.ts, tools/db/README.md, tools/db/pull-staging.mjs; and new, untracked .dockerignore and Dockerfile. `git diff docker-compose.yml` shows this is F-003 staging-environment work (D-074): a new `staging` Docker Compose profile (app and migrate services), gated behind `profiles: [staging]`, so it never started automatically and never affected the `db` service (whose own definition is unchanged) or this run. Worth flagging forward: the new staging app service defaults to the same port this run used, 127.0.0.1:3100, so a future verification run and a staging-profile deploy must not use port 3100 at the same time. None of the changed files are in this run own footprint (section 2), and this run wrote none of them. |
| Baseline at start and at end | HEAD stayed at 8b01e50 throughout (unchanged). The working tree was clean at the start; at the end it shows this run own new report file plus the concurrent-session changes described in the row above, which this run did not make and which do not touch this run own scope (F-008, F-010, F-021, F-022, F-024) or invalidate any evidence taken |

## 3. Environment record

| Field | Value |
| --- | --- |
| Class | E0 (local development, synthetic data only, disposable database, no external services reachable or configured) |
| How it was classified | IADP_ENV=local (from .env, read by variable name only), GOOGLE_CLIENT_ID/GOOGLE_OAUTH_CLIENT_SECRET/GOOGLE_WORKSPACE_DOMAIN unset in .env, so Google sign-in is off and every account used password sign-in; the database is a disposable database on the developer's own local PostgreSQL server, never the environments.md staging or production hosts |
| Target host | http://localhost:3100 (Next.js `pnpm dev`, Turbopack), PostgreSQL 127.0.0.1:5433 (the same local server that also holds the MAIN STAGING database `iadp`; a separate disposable database `iadp_verify_s1` was created for this run, per the brief's hard rule) |
| Build anchor served | The dev server was started fresh (PID 9996, later re-exec'd by Turbopack as PID 25132, both confirmed via netstat) after all migrations were applied to the disposable database, and was serving before any account was created; `curl http://localhost:3100/` and `/admin` returned 200 before scenario 1 began |
| OS and tool versions | Windows 11 Pro 10.0.26200; Node v26.7.0; pnpm 10.30.3; Next.js 16.3.5 (Turbopack); Payload 3.89.0; PostgreSQL 17 (postgres:17 image, pinned by digest in docker-compose.yml) |
| Config and flags | DATABASE_NAME=iadp_verify_s1 (override; .env's own DATABASE_NAME=iadp was never used by the app process), PORT=3100, SITE_URL_MAIN=http://localhost:3100 (override), IADP_ENV=local (from .env, unchanged), LOG_LEVEL=debug (from .env, unchanged). No Google sign-in configured. F-023 (configuration service) is Proposed/not built: the workflow's own configurable fields (requiredApprovals, separateReviewerAndPublisher, states, transitions) live directly on the `workflows` collection, which is what AC-032/AC-034 exercise. F-026 (workflow notifications and work queues) is Proposed/not built: no queue or notification surface exists to exercise. |
| Data state | Migrations applied: `payload migrate` ran all 6 migration files in src/migrations (initial, staff_sign_in, system_administrator_flag, roles_sites_audit, pages_workflows, page_address_unique) cleanly against iadp_verify_s1; `payload run src/scripts/identity-migrate.ts` created the Better Auth tables (user, session, account, verification, twoFactor) in the `identity` schema. Payload's own onInit then created the default sites (main, trust) and default roles (system-administrator, content-contributor, content-reviewer, publisher, trust-content-editor) and the default `editorial` workflow, exactly as A-004/A-005 describe. Seed/test accounts: verify-admin@example.test (system-administrator), verify-contributor@example.test (content-contributor), verify-reviewer@example.test and verify-reviewer2@example.test (content-reviewer), verify-publisher@example.test (publisher), verify-contentonly@example.test (content-contributor, held deliberately to only that one role for AC-029) -- all `*@example.test`, synthetic, password sign-in, created by the `staff:create` script exactly as an administrator would (R-041). |
| External services | None real. Email: the local mailbox stand-in only (src/modules/identity/local-mailbox.ts), which refuses to run outside IADP_ENV=local/test -- confirmed refusing-by-design, not mocked by this run. Google sign-in: off (not configured). No payment, storage or analytics provider is reachable from this slice's code at all. |
| Difference from production | Local disposable database and local dev server, not the staging or production hosts named in environments.md. `next dev` (Turbopack, unoptimised) rather than a production build. No CDN, no real outbound email, no Google Workspace directory. These limit every PASS below to "the code behaves this way in the real running application", not "the staging deployment is configured this way" -- F-003 (staging/production environments and deployment) is itself still Proposed, so no staging deployment of this candidate exists yet to verify against. |
| How it was started, and by whom | `DATABASE_NAME=iadp_verify_s1 PORT=3100 SITE_URL_MAIN=http://localhost:3100 pnpm dev`, started by this verifier session in the background; confirmed serving via `curl` before any scenario ran; stopped by this verifier session at teardown (PID 25132, confirmed via `taskkill` and a subsequent connection-refused `curl`) |

## 4. Side effects and approvals

| Scenario | What it can touch | Neutralised by | Result |
| --- | --- | --- | --- |
| All V- scenarios | The disposable database `iadp_verify_s1` only (accounts, pages, workflow events, audit events) | A fresh, purpose-created database on the same local server, dropped at teardown; the MAIN STAGING database `iadp` was never pointed to by the app process (DATABASE_NAME was overridden on every command) and its counts were read-only checked before and after (identical, see section 12 / the Result block) | Neutralised |
| Password-reset / local-mailbox scenarios (account setup) | Would send email in a real environment | The local mailbox stand-in refuses outside IADP_ENV=local/test by design (src/modules/identity/local-mailbox.ts); IADP_ENV was local throughout, so no real email could have been sent even by mistake | Neutralised |
| Suspension scenario (AC-027) | Ends a real account's sessions | Performed only on the synthetic verify-publisher@example.test account, created by this run, and reversed (reactivated) once the evidence was captured | Neutralised |
| Workflow configuration changes (AC-032, AC-028, AC-034) | Changes global workflow behaviour for the database it runs against | Applied only to the disposable database's `workflows` collection, never to the MAIN STAGING database; the disposable database was dropped at teardown | Neutralised |

Approvals relied on: none needed. Every scenario ran at E0 with synthetic data and test credentials, which the brief itself designates as the safe environment and does not require a separate D- approval.

## 5. Promised inventory

Out of scope for this run by the brief's own instruction: the brief scopes this run to the 12 named AC ids, not a full inventory sweep of F-008/F-010/F-021/F-022/F-024's promised screens and flows. The screens and endpoints touched while proving those 12 criteria are listed here for traceability; this is not a claim that every promised screen of these five features was checked.

| Promised item | Source | Entry path | Scenario | Status |
| --- | --- | --- | --- | --- |
| Staff sign-in (password) | F-021, src/app/(frontend)/staff/sign-in | POST /api/auth/sign-in/email | V-002, V-004 | PASS (exists, works) |
| Staff second-factor enrolment and step-up | F-021, src/app/(frontend)/staff/security | POST /api/auth/two-factor/enable, /api/auth/two-factor/verify-totp | V-002 | PASS (exists, works) |
| Public page render | F-010, src/app/(frontend)/[[...slug]]/page.tsx | GET /:slug | V-010, V-011 | PASS (exists, works) |
| Payload admin panel, audit-events list view | F-027 core, src/app/(payload)/admin | GET /admin/collections/audit-events | V-008 | PASS (route exists; correctly 404s for an unauthorised role, 200 for an authorised one) |
| Workflow panel (page edit screen's publish-button replacement) | F-024, src/modules/workflow/admin/WorkflowPanel.tsx | Admin UI only; this run used its underlying REST endpoints (GET/POST /api/pages/:id/workflow) since no browser was available | V-003 to V-007 | PASS at the API level; the admin-UI rendering of the same panel is NOT RUN (needs a browser) |
| Work queue for returned drafts | F-026 (Proposed, not built) | None exists | V-006 | BLOCKED: feature not built |
| Admissions / fundraising / shop records | F-056+/F-038+/F-045+ (M2/M3, Deferred) | None exist | V-008 | BLOCKED: feature not built |

Exposed by the running system and not promised: none observed. No route or API description beyond what F-008/F-010/F-021/F-022/F-024 promise was seen during this run.

## 6. Coverage check

Command run (Git Bash), against the 12 AC ids the brief named for slice S1 (not the full requirements corpus, which also carries M0 and other-M1 criteria out of this run's scope -- see section 1, Scope of the run):

```
$ grep -ohE 'AC-[0-9]{3,}' engineering/work/verify-s1/scope-ids.txt | sort -u > engineering/work/verify-s1/scope-ids-sorted.txt
$ grep -ohE 'AC-[0-9]{3,}' engineering/reports/verification-2026-09-26.md | sort -u > engineering/work/verify-s1/report-ids.txt
$ comm -23 engineering/work/verify-s1/scope-ids-sorted.txt engineering/work/verify-s1/report-ids.txt | wc -l
0
```

scope-ids-sorted.txt: 12 ids. report-ids.txt: 12 ids (AC-009, AC-010, AC-011, AC-014, AC-025, AC-026, AC-027, AC-028, AC-029, AC-032, AC-033, AC-034). Uncovered: 0.

No conditional gate (DATA, DELIVERY, DEPENDENCY, OBSERVABILITY, ROLLOUT) is triggered by this run (section 1), so the second, domain-id count is N/A.

## 7. Scenarios

V-001   AC ids: AC-025   supersedes: none
title: Administrator creates a platform account; the person signs in and reaches only their roles areas
preconditions: system-administrator account (verify-admin) exists
data: verify-publisher@example.test, role "publisher" (cms.content.review, cms.content.publish, cms.navigation.manage)
steps: 1) staff:create verify-publisher@example.test (no Google Workspace account); 2) sign in with password; 3) GET /api/roles (needs access.roles.manage, which publisher lacks); 4) GET /api/audit-events (needs audit.read, which publisher lacks); 5) GET /api/pages (publishers own role covers cms.content.review)
expected result: signed-in successfully; step 3 and 4 refused; step 5 allowed

V-002   AC ids: AC-026   supersedes: none
title: A privileged role without an enrolled second factor gets no Payload session at all until enrolled and verified
preconditions: verify-publisher and verify-admin accounts exist, both hold privileged permissions (cms.content.publish / config.manage), neither has enrolled a second factor yet
data: verify-publisher@example.test, verify-admin@example.test
steps: 1) sign in with password (Better Auth session created); 2) GET /api/users/me (Payload session check) before enrolling; 3) POST /api/auth/two-factor/enable; 4) compute a valid TOTP code from the returned secret (RFC 6238); 5) POST /api/auth/two-factor/verify-totp; 6) GET /api/users/me again
expected result: step 2 returns user:null (no privileged action, indeed no Payload action at all, is available); step 6 returns the full staff user (available only after enrolment and verification)

V-003   AC ids: AC-027   supersedes: none
title: Suspending a signed-in publisher refuses their very next protected request, no wait for session expiry
preconditions: verify-publisher is signed in with a live, second-factor-verified session and can reach a protected endpoint
data: verify-publisher@example.test, page id 1 (workflow status endpoint, which requires req.user)
steps: 1) GET /api/pages/1/workflow as publisher (expect 200); 2) as verify-admin, PATCH /api/users/5 status:suspended; 3) immediately, same publisher session cookie, GET /api/pages/1/workflow again, no delay
expected result: step 1 succeeds; step 3 is refused (401, Sign in first.), on the very next request, without waiting for the sessions own expiry

V-004   AC ids: AC-028   supersedes: none
title: A reviewer of a draft cannot publish that same draft when separation is configured, and the reason is shown
preconditions: the editorial workflow is configured with separateReviewerAndPublisher=true, requiredApprovals=1; verify-publisher holds both cms.content.review and cms.content.publish (the role that can do both)
data: page id 2, workflow editorial
steps: 1) as verify-admin, PATCH /api/workflows/1 to set separateReviewerAndPublisher=true; 2) contributor creates page 2 and submits it; 3) verify-publisher approves it (acting as the reviewer); 4) the same verify-publisher attempts to publish the same draft
expected result: step 3 succeeds (state becomes approved); step 4 is refused (403) with the message naming the reason

V-005   AC ids: AC-032   supersedes: none
title: A workflow configured to require two reviews cannot reach Approved with only one approval
preconditions: the editorial workflow is configured with requiredApprovals=2
data: page id 1, two reviewer accounts (verify-reviewer, verify-reviewer2)
steps: 1) as verify-admin, PATCH /api/workflows/1 to set requiredApprovals=2; 2) contributor creates page 1 and submits it; 3) verify-reviewer approves; 4) check the items workflow status; 5) verify-reviewer2 approves; 6) check the items workflow status again
expected result: after step 3, the item is still in review (not Approved); after step 5, it is approved

V-006   AC ids: AC-033   supersedes: none
title: A reviewer returns a draft with a comment; it goes back to Draft, the comment is visible to the author, and the return is in the items history
preconditions: page id 1 is in the approved state (from V-005)
data: page id 1
steps: 1) verify-reviewer POSTs transition return with a comment; 2) the author (verify-contributor) GETs the items workflow status
expected result: state is draft; the history arrays last entry is the return transition with the comment attached; the comment is readable by the author through the same endpoint their role already uses to see the items state

V-007   AC ids: AC-034   supersedes: none
title: An administrator adds a new workflow state and transition in configuration; it is used on the next step, with no deployment; and content already in a state the administrator then removes is listed for them to move
preconditions: workflow editorial exists; a page (id 3) is already in the archived state
data: page id 3 (already archived), page id 4 (fresh)
steps: 1) as verify-admin, PATCH /api/workflows/1 to add a state legal-review and a transition send-to-legal (draft to legal-review), and to remove the state archived (and the transitions that referenced it) from the same document, on the already-running server process; 2) contributor creates page 4 and immediately calls the new transition send-to-legal; 3) GET the workflow status of page 3 (still holding archived, now removed from the definition); 4) GET /api/pages filtered by workflowState=archived
expected result: step 2 succeeds and moves page 4 to legal-review without restarting the server; step 3 reports orphaned true and no available transitions; step 4 lists page 3, so an administrator can find and move it

V-008   AC ids: AC-029   supersedes: none
title: A user with only content roles is refused for admissions, fundraising, shop and audit records through the admin interface or the API
preconditions: verify-contentonly holds only the content-contributor role
data: verify-contentonly@example.test
steps: 1) sign in; 2) GET /api/audit-events; 3) GET /admin/collections/audit-events; 4) (as a control) the same two requests as verify-admin, who does hold audit.read
expected result: steps 2 and 3 are refused for verify-contentonly (403 from the API, 404 from the admin route, which is Payloads access-denied pattern); the same two requests succeed for verify-admin, confirming the route itself works and the refusal is a real authorisation decision, not a broken route. Admissions, fundraising and shop records could not be exercised: those collections do not exist in this build (F-056 and later, F-038 and later, F-045 and later are all Deferred to M2/M3 per engineering/features.md)

V-009   AC ids: AC-014   supersedes: none
title: The block picker offers only the approved Academy blocks, and no field accepts raw HTML, custom CSS or inline style
preconditions: the Pages collection layout field is restricted to PAGE_BLOCKS (richText, callToAction, quote, statistics), per src/modules/cms/blocks.ts
data: none (synthetic page content)
steps: 1) contributor POSTs a page whose layout contains an unapproved block type (html, with a script body); 2) contributor POSTs a page whose layout contains an approved block (quote) but with extra style and customCss fields attached
expected result: step 1 stored layout is empty (the unknown block type is dropped, never persisted); step 2 stored layout item keeps only the quote blocks own defined fields (id, quote, attribution, blockName, blockType) and silently drops style and customCss

V-010   AC ids: AC-010 (h1 sub-clause)   supersedes: none
title: A public template has exactly one h1 element
preconditions: the editorial workflow allows publishing (workflow configured earlier in the run; a reviewer other than the publisher approves, to respect the separation setting from V-004)
data: page id 5 (hero and quote block) and page id 6 (hero and all four approved block types)
steps: 1) create, submit, approve (by a reviewer who is not also publishing) and publish each page; 2) GET the rendered public page; 3) count h1 occurrences
expected result: exactly one h1 per page, on both templates, across all four approved block types

V-011   AC ids: AC-010 (image alt sub-clause)   supersedes: none
title: No image has an empty or Image alternative text, unless marked decorative
preconditions: none
data: the four approved page blocks (richText, callToAction, quote, statistics), the Hero component
steps: inspect the rendered HTML of V-010 two published templates for img elements
expected result: zero img elements exist in this slice block set (no image/media field is offered by any of the four approved blocks or the hero), so the criterion holds vacuously; it has not been exercised against a real image and must be retested once F-020 (media library) or an image-bearing block (F-014, F-016) exists

V-012   AC ids: AC-011   supersedes: none
title: Automated accessibility scan reports zero serious/critical violations; WCAG 2.2 AA contrast on every public template
preconditions: none
data: none
steps: none run; this verifier has no browser or axe-core tool available in this session
expected result: NOT RUN. What a browser run must do: load each public template this slice ships (at minimum: the home-page fallback template, and a published page using each of the four approved blocks -- richText, callToAction, quote, statistics -- as exercised in V-010/V-011) in a real browser, run axe-cores default ruleset (or the projects chosen equivalent) against each, and assert zero serious or critical violations; separately, sample every distinct text/background and control/background colour pair from the design tokens in src/app/(frontend)/globals.css (color-primary #470a69, color-secondary #7c1da9, color-accent #0e8a0d, color-destructive #a71000 each against color-background #ffffff and color-muted #f5f3f7; color-foreground #333333 against color-background #ffffff; each foreground token against its own paired background) and compute the WCAG 2.2 contrast ratio for each pair, asserting AA (4.5 to 1 for body text, 3 to 1 for large text and UI components)

V-013   AC ids: AC-009   supersedes: none
title: The component library uses only tokens for colour, type and spacing, and the owner confirms the brand is recognisable against the baseline screenshots
preconditions: none
data: engineering/ux/baseline/ screenshots (not opened by this run)
steps: none run
expected result: NOT RUN. Code inspection of src/app/(frontend)/globals.css and src/components/site/ (done in support of V-010) shows every colour, font-size and radius used by the shipped components (Hero, CallToAction, Quote, Statistics, SiteHeader/SiteFooter) is a token class, never a raw hex value or inline style -- but per this run own rules, an inspection is not a substitute for the owner own visual confirmation against engineering/ux/baseline/, which this criterion requires by name and which only the owner can give. Marked NOT RUN, pending the owner, as the brief instructs.

## 8. Runs

V-001 run 1
requirement: AC-025 -- Given a staff member without a Google Workspace account, when an administrator creates a platform account and the person signs in with it, then the person reaches only the areas of their roles.
environment: E0, http://localhost:3100 (section 3)
scenario: Administrator creates a platform account; the person signs in and reaches only their roles areas
action: pnpm staff:create verify-publisher@example.test "Verify Publisher" password (as administrator, from the command line, standing in for the admin panels equivalent create action since no browser was available); reset the password via the Better Auth reset-password flow; curl -X POST /api/auth/sign-in/email; curl /api/roles; curl /api/audit-events; curl /api/pages, all with the session cookie
expected result: sign-in succeeds; /api/roles and /api/audit-events refused; /api/pages allowed
observed result: sign-in returned HTTP 200 with a session token (engineering/work/verify-s1/v001-signin-publisher.json). /api/roles returned HTTP 403 (message: You are not allowed to perform this action.) (v025-publisher-roles.json). /api/audit-events returned HTTP 403, same message (v025-publisher-audit.json). /api/pages returned HTTP 200 with an empty, well-formed result set (v025-publisher-pages.json)
evidence: type: request and response | location: engineering/work/verify-s1/v001-signin-publisher.json, v025-publisher-roles.json, v025-publisher-audit.json, v025-publisher-pages.json | command: curl (see above), cwd C:\Users\ahmed\Documents\Code\iman-academy-digital-platform, exit 0, 2026-09-26T15:55Z-15:56Z
deviations: none
missing behaviour: none
unexpected behaviour: none
status: PASS
build anchor: 8b01e50
timestamp: 2026-09-26T15:56Z
run by: Verify

V-002 run 1
requirement: AC-026 -- Given a user holding a role that A-006 marks privileged, when the user signs in without a second factor enrolled, then no privileged action is available until a second factor is enrolled and verified.
environment: E0, http://localhost:3100
scenario: Privileged role without second factor gets no Payload session until enrolled and verified
action: sign in verify-publisher and verify-admin (both privileged) with password; curl /api/users/me before enrolment; curl -X POST /api/auth/two-factor/enable; compute TOTP with engineering/work/verify-s1/totp.mjs (RFC 6238, HMAC-SHA1); curl -X POST /api/auth/two-factor/verify-totp; curl /api/users/me again
expected result: before enrolment and verification, no Payload session (no privileged action possible); after, a full session
observed result: publisher: /api/users/me before = HTTP 200 user null (v026-me-publisher-no-mfa.json); after enable and verify = HTTP 200 with the full staff user object, roles populated (v026-me-publisher-after-mfa.json). Repeated independently for verify-admin: before = user null (v026-me-admin-before-mfa.json); after = full user with the system-administrator role (v026-me-admin-after-mfa.json)
evidence: type: request and response | location: engineering/work/verify-s1/v026-me-publisher-no-mfa.json, v026-enable-2fa.json, v026-verify-totp.json, v026-me-publisher-after-mfa.json, v026-signin-admin.json, v026-me-admin-before-mfa.json, v026-enable-2fa-admin.json, v026-verify-totp-admin.json, v026-me-admin-after-mfa.json | command: curl and node engineering/work/verify-s1/totp.mjs, cwd as above, exit 0, 2026-09-26T15:55Z-16:04Z
deviations: none. The observed refusal is broader than the criterion literal words (no privileged action) -- it is no Payload action of any kind, which is a superset that still satisfies the criterion (if no action at all is possible, no privileged action is certainly not)
missing behaviour: none
unexpected behaviour: none
status: PASS
build anchor: 8b01e50
timestamp: 2026-09-26T16:04Z
run by: Verify

V-003 run 1
requirement: AC-027 -- Given a signed-in publisher, when an administrator suspends the account, then the publishers next request to any protected area is refused, with no wait for the session to expire.
environment: E0, http://localhost:3100
scenario: Suspending a signed-in publisher refuses their very next protected request
action: (first attempt, discarded) GET /api/pages while suspended returned HTTP 200 with an empty list -- this endpoint is publicly readable for published content regardless of session, so it did not actually exercise authentication and was not usable as evidence; re-run with a genuinely authentication-gated endpoint instead: GET /api/pages/1/workflow (which explicitly checks for req.user and returns 401 in src/collections/Pages.ts) before and after PATCH /api/users/5 status suspended by verify-admin
expected result: 200 before suspension; 401 Sign in first. on the very next request after, same cookie, no delay
observed result: before = HTTP 200 state draft (v027-workflow-before.json); admin suspend PATCH = HTTP 200 (v027-suspend2.json); immediately after, same session cookie = HTTP 401 error Sign in first. (v027-workflow-after.json)
evidence: type: request and response | location: engineering/work/verify-s1/v027-workflow-before.json, v027-suspend2.json, v027-workflow-after.json (the discarded first attempt is kept for transparency at v027-publisher-after-suspend.json, v027-publisher-me-after-suspend.json, which shows the same underlying fact -- /api/users/me returning user null -- by a different, less direct route) | command: curl, cwd as above, exit 0, 2026-09-26T16:02Z
deviations: the first scenario attempt (public pages listing) was not a valid test of a protected area and was replaced, as noted above, with an endpoint that genuinely requires authentication
missing behaviour: none
unexpected behaviour: none
status: PASS
build anchor: 8b01e50
timestamp: 2026-09-26T16:02Z
run by: Verify

V-004 run 1
requirement: AC-028 -- Given separation of reviewer and publisher is configured, when a user who reviewed a draft tries to publish that same draft, then publishing is refused and the reason is shown.
environment: E0, http://localhost:3100
scenario: A reviewer of a draft cannot publish that same draft when separation is configured
action: (first attempt, discarded) the publisher session had been ended by the AC-027 suspend and reactivate cycle and was not re-established before this scenario, so the approve and publish calls returned 401 Sign in first., which is not evidence about the separation rule; re-signed-in verify-publisher fresh, completed the TOTP step-up, then re-ran: PATCH /api/workflows/1 requiredApprovals 1, separateReviewerAndPublisher true; contributor creates page 2, submits; publisher POSTs transition approve; the same publisher POSTs transition publish
expected result: approve succeeds; publish is refused with a message naming the reason
observed result: approve = HTTP 200 state approved (v028-approve.json); publish = HTTP 403 error You reviewed this item, so someone else must publish it. (v028-publish-refused.json)
evidence: type: request and response | location: engineering/work/verify-s1/v028-config.json, v028-create.json, v028-submit.json, v028-resignin.json, v028-resignin-2fa.json, v028-status-check.json, v028-approve.json, v028-publish-refused.json | command: curl, cwd as above, exit 0, 2026-09-26T16:06Z-16:07Z
deviations: the first attempt failed for an environmental reason (a stale session from an earlier scenario), not a product defect; the corrected run isolates and proves the actual rule
missing behaviour: none
unexpected behaviour: none
status: PASS
build anchor: 8b01e50
timestamp: 2026-09-26T16:07Z
run by: Verify

V-005 run 1
requirement: AC-032 -- Given a workflow configured to require two reviews, when a draft has one approval, then it cannot move to Approved, Scheduled or Published.
environment: E0, http://localhost:3100
scenario: A workflow configured to require two reviews cannot reach Approved with only one approval
action: PATCH /api/workflows/1 requiredApprovals 2; contributor creates page 1, submits; verify-reviewer POSTs transition approve; GET /api/pages/1/workflow (as contributor); verify-reviewer2 POSTs transition approve
expected result: after one approval, state remains review (not Approved); after the second, state becomes approved
observed result: first approve response = HTTP 200 state review (v032-approve1.json); status check = state review, stateLabel In review, requiredApprovals 2, transitions empty, history shows submit then approve from review to review actor 3 (v032-status-after-1-contributor.json); second approve response = HTTP 200 state approved (v032-approve2.json)
evidence: type: request and response | location: engineering/work/verify-s1/v032-set-two-reviews.json, v032-submit.json, v032-approve1.json, v032-status-after-1-contributor.json, v032-approve2.json | command: curl, cwd as above, exit 0, 2026-09-26T16:05Z-16:06Z
deviations: none
missing behaviour: none
unexpected behaviour: none
status: PASS
build anchor: 8b01e50
timestamp: 2026-09-26T16:06Z
run by: Verify

V-006 run 1
requirement: AC-033 -- Given a draft in Review, when the reviewer returns it with a comment, then the draft goes back to Draft, the author sees the comment in their queue, and the return appears in the items history.
environment: E0, http://localhost:3100
scenario: A reviewer returns a draft with a comment
action: verify-reviewer POSTs transition return with comment "Please add an admissions call to action before this goes further." on page 1 (then in approved state, per the transitions own from list of review and approved); verify-contributor (the author) GETs /api/pages/1/workflow
expected result: state becomes draft; the comment is visible to the author; the return appears in the history
observed result: return response = HTTP 200 state draft (v033-return.json); author view = state draft, history includes a return entry from approved to draft actor 3 with the comment attached (v033-author-view.json)
evidence: type: request and response | location: engineering/work/verify-s1/v033-return.json, v033-author-view.json | command: curl, cwd as above, exit 0, 2026-09-26T16:07Z
deviations: the criterion "author sees the comment in their queue" names a queue surface. F-026 (workflow notifications and work queues) is Proposed and not built (engineering/features.md), so no queue view exists to check. The comment is confirmed visible to the author through the one status surface that does exist (the items own workflow endpoint, which is what the admin-UI WorkflowPanel also calls) -- this proves the data reaches the author, but not that a queue lists it for them, because there is no queue.
missing behaviour: a work queue that lists items awaiting the authors attention (F-026, not built)
unexpected behaviour: none
status: BLOCKED
severity: n/a (not a defect in what is built; the missing part is an unbuilt feature named in the criterion)
route: eng-scope and eng-develop, to build F-026 before this criterion can be fully closed; until then this row needs an owner D- naming the accepted gap if Verified is to be claimed for F-024 with this criterion open
build anchor: 8b01e50
timestamp: 2026-09-26T16:07Z
run by: Verify

V-007 run 1
requirement: AC-034 -- Given an administrator adds a workflow state and a transition in configuration, when content next moves, then the new state is used without a deployment, and content already in a removed state is listed for an administrator to move.
environment: E0, http://localhost:3100
scenario: Administrator adds a workflow state and transition in configuration; used without deployment; removed-state content is listed
action: publisher archives page 3 (draft to archived) to occupy the archived state; verify-admin PATCHes /api/workflows/1 with a new state legal-review and transitions send-to-legal (draft to legal-review) and legal-clear (legal-review to draft), while omitting archived and its archive and restore transitions from the same document (no server restart between any of these calls); contributor creates page 4 and POSTs transition send-to-legal; GET /api/pages/3/workflow (still holding archived); GET /api/pages filtered by workflowState equals archived
expected result: the new transition works on the next step, with the server never restarted; page 3 is reported orphaned; page 3 is listable by its removed state
observed result: PATCH succeeded, HTTP 200 (v034-patch-response.json); send-to-legal on page 4 = HTTP 200 state legal-review (v034-send-to-legal.json), on the same pnpm dev process that had been running since before any of this scenario setup (PID unchanged, confirmed by netstat before and after); page 3 status = state archived, stateLabel archived, orphaned true, transitions empty (v034-orphan-status.json); the filtered list returned page 3 as its only match (v034-listed-by-state.json)
evidence: type: request and response | location: engineering/work/verify-s1/v034-payload.json, v034-patch-response.json, v034-create-page4.json, v034-send-to-legal.json, v034-orphan-status.json, v034-listed-by-state.json | command: curl, cwd as above, exit 0, 2026-09-26T16:07Z-16:08Z
deviations: none
missing behaviour: none. Note: "listed for an administrator to move" is proven by a filtered query an administrator could run (or a future admin-UI view could use), not by a dedicated "orphaned items" screen, which does not exist as a separate surface; the underlying data and the orphaned flag the engine computes are both present and correct
unexpected behaviour: none
status: PASS
build anchor: 8b01e50
timestamp: 2026-09-26T16:08Z
run by: Verify

V-008 run 1
requirement: AC-029 -- Given a user with only content roles, when the user requests any admissions, fundraising, shop or audit record through the admin interface or the API, then every request is refused by the server.
environment: E0, http://localhost:3100
scenario: A content-only role is refused for admissions, fundraising, shop and audit records via admin UI and API
action: sign in verify-contentonly (content-contributor only); GET /api/audit-events; GET /admin/collections/audit-events; the same two requests as verify-admin (control, holds audit.read)
expected result: refused for verify-contentonly via both API and admin-UI routes; allowed for verify-admin, proving the route itself is real and the refusal is a genuine authorisation decision
observed result: verify-contentonly: /api/audit-events = HTTP 403 (message: You are not allowed to perform this action.) (v029-audit-refused.json); /admin/collections/audit-events = HTTP 404 (Payloads access-denied-as-not-found pattern for the admin UI). verify-admin (control): /admin/collections/audit-events = HTTP 200
evidence: type: request and response | location: engineering/work/verify-s1/signin-contentonly.json, v029-audit-refused.json | command: curl, cwd as above, exit 0, 2026-09-26T16:08Z-16:09Z
deviations: the criterion names four record types (admissions, fundraising, shop, audit). Admissions (F-056 and later), fundraising (F-038 and later) and shop (F-045 and later) collections do not exist in this build -- they are all Deferred to Milestone 2/3 per engineering/features.md -- so there is nothing to request and no way to exercise those three sub-clauses. Only the audit sub-clause could be, and was, exercised.
missing behaviour: refusal cannot be demonstrated for admissions, fundraising or shop records, because those record types do not exist yet in this codebase
unexpected behaviour: none
status: BLOCKED
severity: n/a (the audit portion that exists is proven correct; the gap is scope, not a defect)
route: eng-scope, to confirm this criterion should be re-verified in full once F-038, F-045 and F-056 (or their M2/M3 equivalents) exist; no code fix is implied by this run
build anchor: 8b01e50
timestamp: 2026-09-26T16:09Z
run by: Verify

V-009 run 1
requirement: AC-014 -- Given a contributor editing a page, when the block picker opens, then only the approved Academy blocks are offered and no field accepts raw HTML, custom CSS or inline style.
environment: E0, http://localhost:3100
scenario: The block picker offers only approved blocks; no field accepts raw HTML, custom CSS or inline style
action: contributor POSTs a page with layout containing blockType html and an html field holding a script tag; contributor POSTs a second page with layout containing blockType quote plus extra style and customCss fields
expected result: the unapproved block type is never stored; extraneous fields on an approved block are dropped
observed result: first page created (HTTP 201) with layout empty (the unknown html blockType was silently rejected by the schema and never persisted) (v014-unapproved-block.json); second page created (HTTP 201) with layout containing only id, quote, attribution null, blockName null, blockType quote -- style and customCss are absent from the stored document (v014-inline-style.json)
evidence: type: request and response | location: engineering/work/verify-s1/v014-unapproved-block.json, v014-inline-style.json | command: curl, cwd as above, exit 0, 2026-09-26T16:09Z
deviations: none. This was proven behaviourally (a real write attempt and its stored result), not only by reading src/modules/cms/blocks.ts, which independently confirms PAGE_BLOCKS is richText, callToAction, quote and statistics, and that no block defines an html, style or customCss field
missing behaviour: none
unexpected behaviour: none
status: PASS
build anchor: 8b01e50
timestamp: 2026-09-26T16:09Z
run by: Verify

V-010 run 1
requirement: AC-010 (h1 sub-clause) -- Given any public template on staging, when the template check runs, then the page has exactly one h1 element...
environment: E0, http://localhost:3100
scenario: A public template has exactly one h1 element
action: publish page 5 (hero and quote) through the full editorial workflow (submit, approve by a reviewer, publish by the publisher, respecting the separation setting from V-004 by using a different account for approval than publication); publish page 6 (hero, callToAction, quote and statistics) the same way; GET the rendered HTML of both public pages; count h1 occurrences
expected result: exactly one h1 per page
observed result: page 5 (/verify-public-template): 1 h1 (v010-rendered.html); page 6 (/verify-all-blocks), exercising all four approved block types together: 1 h1 (v010-rendered6.html), tag class: max-w-4xl text-display font-extrabold text-primary
evidence: type: request and response (rendered HTML) | location: engineering/work/verify-s1/v010-rendered.html, v010-rendered6.html | command: curl and grep, cwd as above, exit 0, 2026-09-26T16:09Z-16:10Z
deviations: this run environment is local development (E0), not the "staging" the criterion literally names, because F-003 (staging environment) is itself still Proposed and not built; this is the closest real running instance of the candidate that exists to test against, and is noted as a difference from what the criterion literally asks for (section 3, Difference from production)
missing behaviour: none observed for the h1 sub-clause
unexpected behaviour: none
status: PASS
build anchor: 8b01e50
timestamp: 2026-09-26T16:10Z
run by: Verify

V-011 run 1
requirement: AC-010 (image alt-text sub-clause) -- ...and no image has an empty or "Image" alternative text unless it is marked decorative.
environment: E0, http://localhost:3100
scenario: No image has an empty or Image alternative text, unless decorative
action: search for img tags on the same two rendered pages as V-010
expected result: no image with empty or Image alt text
observed result: zero img elements found on either rendered page (the count was 0)
evidence: type: request and response (rendered HTML), same files as V-010 | location: engineering/work/verify-s1/v010-rendered.html, v010-rendered6.html | command: grep and wc -l, exit 0, 2026-09-26T16:10Z
deviations: the sub-clause is vacuously satisfied: this slice four approved blocks and the Hero component define no image or media field at all, so no image, with good or bad alt text, can currently be added to a page. This is not the same as proving the rule holds once an image can be added.
missing behaviour: the alt-text rule has not been exercised against a real image, because no image-bearing block exists yet in this slice (F-020 media library, F-014 people profiles and F-016 galleries, which would carry images, are all Proposed and not built)
unexpected behaviour: none
status: UNTESTABLE
severity: n/a
route: retest once F-020 (or any image-bearing block) is built; no owner decision is needed to accept this row, since nothing here could be wrong yet -- there is simply nothing to check
build anchor: 8b01e50
timestamp: 2026-09-26T16:10Z
run by: Verify

V-012 run 1
requirement: AC-011 -- Given every public template on staging, when the automated accessibility scan runs, then it reports zero serious or critical violations, and every text and control colour pair meets the WCAG 2.2 AA contrast ratio.
environment: not run -- no browser tool is available to this session
scenario: Automated accessibility scan
action: none
expected result: n/a
observed result: not exercised
evidence: none
deviations: n/a
missing behaviour: the entire scan (both the violation sweep and the contrast check) is missing evidence
unexpected behaviour: none
status: NOT RUN
severity: n/a
route: a fresh verifier session with browser automation (or the owner, from a checklist) must run axe-core (or the project chosen equivalent) against every public template this slice ships, and compute WCAG 2.2 AA contrast for every token pair named in the V-012 scenario text (section 7)
build anchor: 8b01e50
timestamp: 2026-09-26T16:11Z
run by: Verify

V-013 run 1
requirement: AC-009 -- Given the approved token set, when the component library is reviewed, then every listed component exists, uses only tokens for colour, type and spacing, and the owner confirms the brand is recognisable against the baseline screenshots in engineering/ux/baseline/.
environment: not run for the owner-confirmation clause -- only the owner can give it; not run for the visual-recognisability clause -- no browser is available
scenario: Component library uses tokens only; owner confirms the brand
action: (supporting code inspection only, not treated as evidence per this run own rules) read src/app/(frontend)/globals.css and src/components/site/blocks.tsx, SiteChrome.tsx
expected result: n/a (this row cannot be closed by this run)
observed result: not exercised as a real-system check; the owner confirmation and the visual comparison against engineering/ux/baseline/ were not attempted
evidence: none (code inspection is explicitly not evidence, per this run own rules; it informed scenario design only)
deviations: n/a
missing behaviour: the owner own confirmation against the baseline screenshots
unexpected behaviour: none
status: NOT RUN
severity: n/a
route: the owner, from engineering/ux/baseline/ and a rendered copy of the site (a browser-capable session can supply the render; the confirmation itself is the owner alone)
build anchor: 8b01e50
timestamp: 2026-09-26T16:11Z
run by: Verify

## 9. Acceptance-criteria status

| AC | Status | V- scenarios | Evidence location | D- acceptance | Open item |
| --- | --- | --- | --- | --- | --- |
| AC-009 | NOT RUN | V-013 | none (code inspection only, not evidence) | none yet | Needs a browser-capable session for the visual render, and the owner own confirmation against engineering/ux/baseline/ |
| AC-010 | PASS (h1 sub-clause); image-alt sub-clause UNTESTABLE | V-010, V-011 | engineering/work/verify-s1/v010-rendered.html, v010-rendered6.html | none needed for the h1 part | Retest the image-alt sub-clause once an image-bearing block exists (F-020, F-014 or F-016) |
| AC-011 | NOT RUN | V-012 | none | none yet | Needs a browser-capable session with axe-core (or equivalent) and a WCAG 2.2 AA contrast check; scenario text in section 7 names exactly what to run |
| AC-014 | PASS | V-009 | engineering/work/verify-s1/v014-unapproved-block.json, v014-inline-style.json | none needed | none |
| AC-025 | PASS | V-001 | engineering/work/verify-s1/v001-signin-publisher.json, v025-publisher-roles.json, v025-publisher-audit.json, v025-publisher-pages.json | none needed | none |
| AC-026 | PASS | V-002 | engineering/work/verify-s1/v026-me-publisher-no-mfa.json, v026-me-publisher-after-mfa.json, v026-me-admin-before-mfa.json, v026-me-admin-after-mfa.json | none needed | none |
| AC-027 | PASS | V-003 | engineering/work/verify-s1/v027-workflow-before.json, v027-suspend2.json, v027-workflow-after.json | none needed | none |
| AC-028 | PASS | V-004 | engineering/work/verify-s1/v028-approve.json, v028-publish-refused.json | none needed | none |
| AC-029 | BLOCKED (audit sub-clause PASS; admissions, fundraising and shop sub-clauses cannot be exercised) | V-008 | engineering/work/verify-s1/v029-audit-refused.json | none yet | Owner D- needed if F-024/F-022 is to be called Verified with this open, or defer full closure to when F-038, F-045 and F-056 exist |
| AC-032 | PASS | V-005 | engineering/work/verify-s1/v032-approve1.json, v032-status-after-1-contributor.json, v032-approve2.json | none needed | none |
| AC-033 | BLOCKED (return-to-Draft and history sub-clauses PASS; the queue sub-clause cannot be exercised) | V-006 | engineering/work/verify-s1/v033-return.json, v033-author-view.json | none yet | Owner D- needed if F-024 is to be called Verified with this open, or defer full closure to when F-026 exists |
| AC-034 | PASS | V-007 | engineering/work/verify-s1/v034-patch-response.json, v034-send-to-legal.json, v034-orphan-status.json, v034-listed-by-state.json | none needed | none |

Counts by status: PASS 7, FAIL 0, BLOCKED 2, UNTESTABLE 1 (folded into the AC-010 row; counted once), NOT RUN 2, of a total of 12 AC ids.

No conditional gate is triggered by this run (section 1); the conditional-gate evidence table is N/A.

## 10. Defects discovered

None. Every non-pass row in section 9 traces to a feature this slice does not yet build (F-026, F-038, F-045, F-056), or to owner-only confirmation, or to tooling this session lacks (a browser), not to a defect in what F-008, F-010, F-021, F-022 or F-024 do build. No FAIL row exists in this report.

## 11. Blocked, untestable, not run and owner-run rows

| Row | Status | Cause | What would unblock it | Who decides |
| --- | --- | --- | --- | --- |
| AC-009 | NOT RUN | No browser for the visual check; the brand-recognisability confirmation is the owner alone to give | A browser-capable verifier session for the render; the owner own confirmation against engineering/ux/baseline/ | The owner |
| AC-010 (image-alt sub-clause) | UNTESTABLE | No image-bearing block exists in this slice (F-020, F-014, F-016 not built) | Build F-020 or an image-carrying block, then retest | eng-develop and eng-scope, then Verify again |
| AC-011 | NOT RUN | No browser or axe-core tool in this session | A browser-capable verifier session; scenario text in section 7 (V-012) is ready to run as-is | eng (dispatch a browser-capable verifier) |
| AC-029 (admissions, fundraising and shop sub-clauses) | BLOCKED | Those collections do not exist; deferred to M2/M3 per engineering/features.md | Build F-038, F-045 and F-056 (or their eventual M2/M3 forms), then retest | eng-scope, to confirm the criterion M2/M3 re-verification is tracked |
| AC-033 (queue sub-clause) | BLOCKED | F-026 (workflow notifications and work queues) is Proposed, not built | Build F-026, then retest with the same V-006 scenario | eng-develop, then Verify again |

No D- acceptance has been recorded for any of these rows by this run; Verify does not grant one. An owner D- is needed only if F-021, F-022, F-024, F-008 or F-010 are to be declared Verified (the flag in IMPLEMENTATION_STATUS) while these rows remain open; this report does not set that flag (section 14).

## 12. Teardown ledger

| Created | Where | Removed or remaining | How, or where it remains |
| --- | --- | --- | --- |
| Database iadp_verify_s1 | PostgreSQL 127.0.0.1:5433 (same server as MAIN STAGING iadp, never the same database) | Removed | DROP DATABASE IF EXISTS iadp_verify_s1 WITH (FORCE); confirmed 0 matching rows in pg_database afterwards (engineering/work/verify-s1/drop-verify-db.mjs output) |
| pnpm dev process, port 3100 | Local machine | Removed | taskkill on PID 25132 (the Turbopack-managed PID; the parent shell own PID 9996 had already exited); confirmed by netstat showing no listener on 3100 and a subsequent curl returning connection-refused |
| Accounts verify-admin, verify-contributor, verify-reviewer, verify-reviewer2, verify-publisher, verify-contentonly (all @example.test) | Database iadp_verify_s1 | Removed | Dropped with the database itself; no synthetic account or its data persists anywhere |
| Pages 1-8, workflow-events, audit-events created during the run | Database iadp_verify_s1 | Removed | Dropped with the database itself |
| Helper scripts (count-main.mjs, create-verify-db.mjs, drop-verify-db.mjs, set-roles.ts, send-reset.ts, totp.mjs) and captured evidence (json, html, dev-server.log, cookie jars) | engineering/work/verify-s1/ (git-ignored: confirmed with git check-ignore -v) | Remaining, by design | Evidence for this report; the brief own Writes-allowed section names this path. Cookie jars hold session tokens for the disposed, synthetic, now-nonexistent accounts on a now-dropped database, not live credentials for anything reachable |

Evidence redaction: the evidence files were checked for secrets and personal data. They contain only synthetic example.test account data, TOTP secrets and backup codes generated for and belonging solely to those disposed synthetic accounts (never a real person credential), and Better Auth session tokens that authenticate against a database that no longer exists. No real name, real email address, real password, or the application own PAYLOAD_SECRET, AUTH_SECRET or DB_APP_PASSWORD appears anywhere in the evidence folder or this report; those three were read only by variable name from .env, as the brief requires, and never printed.

## 13. Recommendations for rework

- Build F-026 (workflow notifications and work queues), then re-run V-006 in full, so AC-033 queue sub-clause can close (owner: eng-develop, then eng-verify).
- When F-038, F-045 and F-056 (or their eventual forms) reach this milestone data model, re-run V-008 against real admissions, fundraising and shop records, so AC-029 can close in full (owner: eng-scope to schedule, eng-verify to run).
- Dispatch a browser-capable verifier for AC-009 (visual half) and AC-011 (accessibility scan); scenario text for both is written and ready in section 7 (V-012, V-013), so no new scenario design is needed, only the tool (owner: eng, via a fresh verifier session with browser automation).
- Ask the owner to confirm AC-009 brand-recognisability clause against engineering/ux/baseline/ once a render is available (owner: the owner, per the brief).
- When F-020 (media library) or any image-carrying block ships, re-run V-011 against a real image to close AC-010 in full (owner: eng-develop, then eng-verify).

## 14. What the runtime can and cannot prove

This run proves, on the real running application (commit 8b01e50, a local disposable database, pnpm dev on port 3100, E0, synthetic example.test accounts only): that an administrator-created platform account reaches only its roles areas (AC-025); that a privileged role with no enrolled second factor gets no Payload session until one is enrolled and verified (AC-026); that suspending a signed-in publisher refuses their very next protected request without delay (AC-027); that reviewer and publisher separation, once configured, refuses a reviewer own publish attempt with a stated reason (AC-028); that a two-review requirement genuinely withholds Approved until both reviews are in (AC-032); that returning a draft with a comment sends it back to Draft and records the comment in the item history (part of AC-033); that an administrator can add a new workflow state and transition, and use it on the very next step of the same running process with no deployment, and that content in a state the administrator later removes is flagged and remains findable (AC-034); that the page-block schema accepts only the four approved blocks and silently drops any unapproved block type or any raw-HTML, style or CSS field smuggled onto an approved one (AC-014); and that two real published templates, covering all four approved blocks, each render exactly one h1 (part of AC-010).

It does not prove: the visual, owner-judged half of AC-009 (brand recognisability) or any part of AC-011 (accessibility and contrast scanning) -- both need a real browser, which this session does not have, and AC-009 confirmation is the owner alone to give; the image-alt-text half of AC-010, because no image can currently be added to a page in this slice; the admissions, fundraising and shop thirds of AC-029, because those record types do not exist in this build; or the queue half of AC-033, because no work-queue surface exists in this build (F-026). It does not prove anything about the staging or production environments named in the PRD, because neither is deployed yet (F-003 is Proposed) -- every PASS above is evidence about the code behaviour in a real, running instance of the candidate, not about a staging deployment configuration. It does not prove that the MAIN STAGING database own content or accounts behave the same way; that database was read-only counted before and after this run and never written to (Result block below).

## 15. Unresolved

- No blocking U- id was assigned an owner this session, since no owner was present. AC-009 own-confirmation clause needs the owner own words against engineering/ux/baseline/; blocking for AC-009 only.
- A browser-capable verifier session is needed for AC-011 in full and for AC-009 visual half; blocking for both.
- Whether AC-029 and AC-033 should be treated as Verified-with-an-accepted-gap (an owner D-) or left open until F-026, F-038, F-045 and F-056 exist is the owner call; not blocking for the other 10 criteria, but blocking for any claim that F-022 or F-024 as a whole is Verified while these two rows stand.
