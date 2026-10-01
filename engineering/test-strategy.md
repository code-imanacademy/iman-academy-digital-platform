schema: 1
version: 2
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:55Z
revised: 2026-09-23T10:35Z (re-review corrections, reports/review-delivery-2026-09-23-2.md)
status: proposed
based-on: scope.md@2 (sections 12a, 13, 23, 24), architecture.md@2 (sections 2, 3, 9, 10, 14), decisions-architecture.md (D-018, D-019, D-021, D-032, D-034, D-038, D-040, D-041, D-046 to D-050 proposed; D-045 DECIDED), decisions.md (D-042, D-043, D-044 DECIDED), reports/review-delivery-2026-09-23.md, requirements/m0-m1.md@1 (AC-001 to AC-051), requirements/cross-cutting.md@1 (R-022, R-023, R-040 to R-048, R-300, R-306, AC-183, AC-186 to AC-189), ux/baseline/ (22 screenshots), migration-plan.md@2, telemetry.md@2, analytics.md@2, flags.md@2, tools/project-map/build.test.mjs (7 tests) and .githooks/ (post-commit, post-merge, post-rewrite, update-map) at 0b4182c
writer: eng-test
tier: T3, because the platform will hold children's personal and sensitive data and move money (scope.md header); rated 2026-09-23

# Test strategy (TEST_STRATEGY)

How the platform's behaviour is protected by automated tests from Milestone 0 onwards: which level proves what, where each Milestone 1 acceptance criterion is tested, how each never-event becomes a test that fails when its protection is missing, and which checks run in the local CI now and in a hosted CI later. No application code exists yet, so no test beyond the project map's has been written or run. The one runnable suite today is the project map's (section 11): 7 of 7 tests pass (OBSERVED 2026-09-23T10:08Z, this revision, section 11).

## Changes in version 2

Revision after the L2 review of 2026-09-23 (reports/review-delivery-2026-09-23.md). One line per finding this file addresses.

- RF-B2: every coverage row that runs on E1 cites D-044 (staging holds public content only, synthetic for the rest), and AC-005 runs on the separate restore target of D-044, never on staging. Sections 3, 6, 9.
- RF-B5: re-baselined against `tools/project-map/build.test.mjs`, which holds 7 tests (version 1 said 5); 7 of 7 pass, run in this revision; tests are added for the D-042 hooks and the map freshness check. Sections 6 (AC-001), 11, 12.
- RF-B11: AC-037's "the refusal is itself logged" now has a test oracle: the refusal writes an `audit.edit_refused` audit event and emits TS-021. Section 6.
- RF-B14: the migration QA counts gain a forms row (the Contact Form 7 form, M UNKNOWN until the export). Section 10.
- RF-B16: the grant tests cover four roles (D-045): the read-only role denied every secret column, the backup role read-only on everything, the migration ledger SELECT-only for the application role, and the insert-only history tables of D-049. Sections 5, 7.
- RF-B30: the R-042 deny-by-default sweep includes GraphQL: it asserts GraphQL is disabled for every role, or, if it is ever enabled, sweeps it like REST. Section 5.
- RF-B31: the live-site baseline exception is stated: the ux/baseline screenshots and the audit's TTFB and byte figures were captured read-only from the live public site, the one exception to "synthetic and E0 or E1 only", and no test ever runs against the live WordPress site. Section 9.
- D-043: section 11a describes the local CI (pre-push hook, `tools/ci/local-ci.mjs`) and maps each test level to where it runs now and after DS-4. AC-002 cannot pass until the Organization plan exists. Sections 2, 6, 11a, 12.
- New open items: question Q-TS1 (baseline screenshots that may show students, U-083) and routed item R-SC-TS1 (AC-005's "clean staging database" wording against D-044). Sections 9, 12.
- D-045, D-047, D-048, D-049, D-050: the contract tests follow them (grants, consent zone, hash-based CSP on public pages, no personal values in audit events, import as drafts). Sections 5, 7.

Passing tests are never verification. eng-verify proves each `real-system` and `inspection` criterion on the running system; the tests here protect behaviour against regression and give Verify its tools.

## 1. Scope of this strategy

- Covers: the Milestone 0 and Milestone 1 platform (F-001 to F-037), the 51 criteria AC-001 to AC-051, and the 5 Milestone 1 criteria added after the review (AC-183, AC-186 to AC-189): 56 criteria. Also the cross-cutting never-events R-040 to R-048 and R-306.
- Leaves out: Milestones 2 and 3 (their criteria get rows here when their scope is approved), and load testing (R-025 has no target: U-014).
- Project kind: a web application, one modular monolith, with a web and a worker process and one PostgreSQL database (architecture section 3).

## 2. Commands

No application repository layout, package manifest or runner exists yet; every application command is UNKNOWN and is never invented. eng-develop fixes them at Milestone 0, and this table is updated then.

| Purpose | Command | Shell | Source file | Time limit |
| --- | --- | --- | --- | --- |
| Project map tests (exists) | `node --test tools/project-map/build.test.mjs` | any (Node 24 observed) | tools/project-map/README.md line 14 | 10 minutes |
| Local CI (being built by the orchestrator, D-043) | `node tools/ci/local-ci.mjs`, run by `.githooks/pre-push` | any, from the repository root | tools/ci/local-ci.mjs (not yet committed; described in section 11a, not created by this file) | 10 minutes |
| Unit and integration, narrow | UNKNOWN (Milestone 0) | | | 10 minutes |
| Affected modules | UNKNOWN | | | 10 minutes |
| Full suite | UNKNOWN | | | profile value, else 10 minutes |
| End-to-end, accessibility, visual | UNKNOWN | | | profile value |
| Performance lab | UNKNOWN | | | profile value |
| Inventory and redirect checker | UNKNOWN | | | profile value |

## 3. Environments and guards

| Suite | Target | Class | How it is classed | Guard |
| --- | --- | --- | --- | --- |
| unit, component | none (in-process) | E0 | no network or database | none needed |
| integration, database, migration | a disposable database on the developer's local PostgreSQL (D-043), or a disposable container | E0 | created by the test setup on the developer's own PC; its host is the local socket or localhost | the setup refuses any database host not on the E0 list, read from the resolved configuration, before the first write; a test proves the refusal |
| local CI (all of the above, on each PC; D-043) | the same disposable databases, run by the pre-push hook | E0 | the developer's PC | same guard; section 11a |
| hosted CI (after DS-4 or a central VPS) | an ephemeral job container | E0 | created per job | same guard |
| end-to-end, accessibility, visual, performance, inventory checker | local build (E0); the staging site (E1) before a release, once a staging host exists | E0 or E1 | E1 is the staging host named in the environment spec (eng-devsecops); an unresolved host counts as E3 and stops the run. E1 holds public content only (D-044), so an E1 run sees migrated public content and synthetic everything else | the suite reads the target from the environment spec and refuses any other host |
| AC-005 restore rehearsal | the separate restore target of D-044: isolated, not reachable from the internet, reached only by the owner or the designated administrator, destroyed after each rehearsal | its own class: holds production data, never E1 | run by eng-verify and the owner, A3 each time | the reconciliation script reads counts and checksums only (migration-plan.md section 12) and never prints a row |
| AC-049 URL check after cutover | production, GET requests to public URLs only | E3, read-only | run by eng-verify under the owner's approval for that occasion | the checker sends only GET and HEAD, identifies itself, runs at concurrency 1 |

No test runs against the live WordPress site at iman.academy before cutover. The one exception, already spent, is the baseline of section 9.

Test data: synthetic only (section 9). External effects go to doubles or sandboxes: email to a test double or the provider's sandbox; the bot check to a double plus one contract test; Google sign-in to the non-production test identity strategy (architecture section 3, seams) plus one contract test against a test Workspace account the owner designates.

Volume data: only the synthetic set that eng-data's generator produces (migration-plan.md section 9), in E0. Never production, never a masked copy without eng-data's masking proof.

## 4. Levels, and what each proves

Tool classes follow D-032; the packages are eng-dependency's to accept (a DP- record each).

| Level | Tool class | What it proves | Where it fits here |
| --- | --- | --- | --- |
| Unit | TypeScript unit runner | one rule in isolation: the `can()` policy, workflow transition rules, configuration schemas, the HTML sanitiser, the analytics event schemas | fast; most rule and permission cases |
| Component | the same runner with a DOM renderer | a block or component renders its contract: Arabic direction, one h1, alt text, no purchase control | blocks and templates |
| Integration | the runner with a real PostgreSQL container | services with their real database: transactions, audit events in the same transaction, jobs, outbox, file versions | the default for anything with data |
| Database and migration | the runner against a disposable database, applying migrations | each MG- applies, re-applies with no change, the four-role grants hold (D-045, D-049: the application role cannot UPDATE or DELETE the insert-only tables and can only SELECT the migration ledger; the read-only role reads no secret column; the backup role reads everything and writes nothing), constraints reject bad rows | migration-plan.md section 13 |
| Contract | the runner, against recorded shapes | a double matches the real interface: email adapter, bot check, Google provider, analytics event schema | one per double |
| API and security | HTTP requests against a running application (E0) | every route answers with the right status for each role, suspended accounts, disabled endpoints, headers | permissions, never-events |
| End-to-end | browser runner | a critical journey works through the real interface: J1 enquiry, J2 publish, J3 redirect | few, only the journeys |
| Accessibility | automated scanner inside the browser runner | zero serious or critical violations and contrast on each public template (R-023) | CI and staging |
| Visual comparison | browser runner screenshots with a pixel or perceptual comparison | templates at 1440, 768 and 390 pixels against the baseline (R-300) | CI and staging |
| Performance lab | a lab performance runner on a production build | LCP, CLS, TTFB and bytes per template against R-022 and the audit baseline | staging, before release |
| Inventory and redirect checker | a plain HTTP checker over the migration inventory | every inventory URL answers as its disposition says; N of M reported | staging before cutover; production after (AC-049, by eng-verify) |
| Data-validation | a script over files | the inventory CSVs are complete (AC-006); the import report sums to M | E0, now |

Conventions (proposed; eng-develop confirms with the layout): a test names the AC- or R- id it protects in its name; tests live beside their module or under the module's test folder; shared fixtures come from one synthetic generator; one double per outward boundary, each with its contract test.

## 5. Critical items and depth (T3)

T3 needs, beyond a test per criterion: a failure or edge test per business rule, permission and data-integrity boundary; a contract test per changed public contract; and invariant, security and performance tests for the recorded targets. The never-events are the core of it. Each is a test that must fail when its protection is removed; the "shown to fail by" column is how that is demonstrated on a scratch copy, never by editing the shared tree.

| Never-event | Test | Level | Shown to fail by |
| --- | --- | --- | --- |
| R-040 no secret in the repository, logs, error pages or client code | secret scanner over the repository in CI (AC-004); a canary test: a synthetic secret placed in the environment of an E0 run must appear in none of: logs, error page bodies, the built client bundles, HTTP responses | security, CI and E0 | commit a planted fake credential in a scratch copy: the scanner fails; log a whole config object in a scratch copy: the canary search finds it |
| R-041 no real applicant, guardian, donor or buyer data in fixtures, seeds, logs, analytics or screenshots | a fixture scan: every fixture and seed value comes from the generator's reserved ranges; the seed guard refuses a non-E0 or E1 host; the analytics schema test (AC-046); screenshots taken only from synthetic data | data-validation, unit | add a fixture row outside the reserved ranges in a scratch copy; point the seed at a non-listed host: both fail |
| R-042 no protected record or file without a passing server check | a deny-by-default sweep: the test enumerates every collection and every custom route from the configuration, and for each role (anonymous, each content role, Trust editor, suspended) asserts the server refuses what `can()` denies, through the REST API, the GraphQL API, the local API used by pages, the admin API, the sitemap and listings (AC-018, AC-029, AC-051). GraphQL (review RF-B30): Payload serves a GraphQL endpoint unless it is disabled; the sweep asserts it answers no query for any role while disabled (R-306 disables it for staff), and if the owner ever enables it, the sweep runs every collection through it exactly as through REST | API and security, integration | remove the access function from one collection in a scratch copy: the sweep fails for that collection; re-enable GraphQL in a scratch copy: the sweep fails. The enumeration itself is tested so a new collection or route cannot be missed |
| R-043 a suspended or demoted account never completes a protected action | an in-flight session is suspended, then its next request is refused; a role is removed mid-session, then the permission is gone on the next request (AC-027) | integration, API | cache the session's account status in a scratch copy: the test fails |
| R-044 no inventory URL returns 404 unless retire | the inventory and redirect checker (AC-016, AC-042, AC-049) | checker, E1 and E3 | delete one redirect row on staging data in E0: the checker reports it |
| R-045 no sensitive file in the public media library | a file reference with sensitivity other than public is refused in zone public-media, at the service and by the database check (migration-plan.md MG-009) | integration, database | drop the service check in a scratch copy: the database check still refuses; drop both: the test fails |
| R-046 content never public without the reviews in force | every path that can set published state is tried without the required approvals: the workflow service, the Payload REST, GraphQL and local API with a direct status write, a scheduled job whose definition changed (D-038), bulk operations, the import (it creates drafts only, and a re-run over a published item creates a draft version, never a published change: D-050), versions restore. Only the workflow service succeeds, and only when the rules pass (AC-032, AC-028, AC-035) | integration, API | allow a direct `_status` write in a scratch copy: the test fails |
| R-047 a student image never published unless consent is cleared (once U-083 blocks) | publish a gallery with a not-cleared image: refused or excluded (AC-020); an imported student image without recorded consent lands in zone public-consent, unpublished (D-047); withdraw consent: the consent-checking route stops serving the image at once and the bytes are deleted (D-041, D-047), even with the purge job failing | integration | skip the consent check in a scratch copy: the test fails. Written now, marked with U-083; if U-083 decides flag-only, the owner's decision changes the oracle by a D- |
| R-048 no configuration or permission change without an audit event | every configuration and role mutation path writes one audit event in the same transaction; an audit insert forced to fail rolls the change back (AC-031, AC-037); the history R-048 rests on cannot be edited: the application role cannot UPDATE or DELETE `config_value`, `workflow_event` or the outbox tables (D-049); no audit event holds a personal value or an IP address (D-049) | integration, database | move the audit write out of the transaction in a scratch copy: the forced failure leaves the change applied, the test fails |
| R-306 no privileged action through a sign-in path that skipped the second factor | the framework's built-in login and forgot-password endpoints issue no session and send no email (AC-187); API keys and GraphQL are disabled for staff users; a privileged role without a verified second factor reaches no privileged action (AC-026) | API and security | re-enable the framework's local strategy in a scratch copy: the test fails |

Other critical items at T3 depth: the workflow engine (a property test over random definitions and transition sequences: no sequence reaches Published without the configured approvals); the configuration service (every key's schema rejects a wrong type, AC-030); the redirect table (no chain longer than one hop, no target outside the allow-list: the open-redirect abuse case, architecture section 9); the import (idempotence and sanitiser, AC-043, AC-044); security headers (a header scan of E0 and E1: HSTS, CSP (hash-based on public pages, which stay static; a per-request nonce only on the admin panel and sign-in, D-048, with the mechanism proved in slice S1 under A-044), X-Content-Type-Options, frame-ancestors none, Referrer-Policy, Permissions-Policy; R-027); the database roles (D-045: a grant test per role, and a test that fails when a column classed secret in migration-plan.md section 10 is readable by the read-only role).

## 6. Coverage map: the 56 Milestone 1 criteria

Columns: the level that proves it; the tool class; the environment; whether the test can be written and run before the feature exists (test-first: it fails until the feature is built). `real-system` and `inspection` criteria are proved by eng-verify; the test column then names what Test automates for them.

| AC | Level | Tool class | Environment | Before the feature exists | Notes and oracle |
| --- | --- | --- | --- | --- | --- |
| AC-001 | unit and integration | Node built-in test runner | E0, local CI on each PC (D-043) | already exists and passes (7 of 7, run 2026-09-23T10:08Z) | tools/project-map/build.test.mjs; oracle D-010; the D-042 hook tests and the map freshness check of section 11 join it |
| AC-002 | pipeline and policy | CI self-test: a throwaway pull request with a planted type error | the GitHub repository (E1-class, no production effect; holds no data, so D-044 does not apply) | no: needs F-002, and cannot pass before DS-4: GitHub refused branch protection on this repository (D-043), so no merge can be blocked; the local pre-push CI blocks a failing push, which is not the same guarantee | real-system; eng-verify with eng-devsecops; gap in section 12 |
| AC-003 | real-system rehearsal, with an automated post-rollback smoke check | end-to-end smoke plus a record-count comparison | E1 (E1 per D-044: public content only, synthetic for the rest) | no: needs F-003 | eng-verify; the smoke check is Test's |
| AC-004 | security | secret scanner in CI | E0, CI | yes: can run on the repository now | falsified by a planted fake credential in a scratch copy |
| AC-005 | real-system rehearsal, with an automated reconciliation | restore script plus counts, per-table checksums, media reference check, sign-in on the restored copy and published-page comparison (migration-plan.md section 12) | the separate restore target of D-044, never E1 (AC-005's text says "a clean staging database"; D-044 moves the rehearsal off staging, routed to eng-scope as a wording fix) | no: needs F-004 | eng-verify; RTO comparison waits for U-011; a restore where sign-in fails is a failed restore |
| AC-006 | data-validation | script over engineering/migration/*.csv | E0, CI | yes: runs now and fails, because 0 of 115 inventory rows carry a disposition (migration-plan.md R-SC-1) | oracle: audit totals 72, 28, 5, 7, 1, 863 |
| AC-007 | inspection | document check that the D- record names cache behaviour, image sizes and monthly cost | E0 | yes: fails until the D- exists | eng-verify reads it; low value to automate beyond presence |
| AC-008 | contract, against the gateway sandbox | integration runner with the sandbox | vendor sandbox (E1-class; synthetic data only, D-044 does not apply) | no: needs the F-007 proof of concept | Milestone 0 work serving Milestone 2 |
| AC-009 | static lint plus component render; owner inspection for brand recognition | lint rule forbidding raw colour, size and spacing values outside tokens; component runner | E0, CI | partly: the lint rule can exist before components | the owner's confirmation is inspection by eng-verify |
| AC-010 | component and end-to-end | DOM assertions per template | E0 and E1 (E1 per D-044: public content only, synthetic for the rest) | yes | exactly one h1; no empty or "Image" alt unless decorative |
| AC-011 | accessibility | scanner in the browser runner | E0 in CI, E1 before release (E1 per D-044: public content only, synthetic for the rest) | yes | zero serious or critical; contrast AA |
| AC-012 | end-to-end | browser runner: admin edit, then public read | E0, E1 (E1 per D-044: public content only, synthetic for the rest) | yes | the cache time comes from D-028 revalidation on publish |
| AC-013 | end-to-end content check | browser runner or HTML fetch | E0, E1 (E1 per D-044: public content only, synthetic for the rest) | yes | oracle: the placeholder strings of audit section 5.4; the address and phone values are read from the site settings, not written into the test |
| AC-014 | unit over the collection configuration, plus component | runner introspecting the Payload config | E0 | yes | no field of type raw HTML, code or style; block list equals the approved list |
| AC-015 | end-to-end on synthetic programmes (E0); real-system on migrated records (E1) | browser runner | E0, E1 (E1 per D-044: public content only, synthetic for the rest) | yes (synthetic) | real-system part by eng-verify |
| AC-016 | inventory checker | HTTP checker over the 28 post and 5 category URLs | E1 (E1 per D-044: public content only, synthetic for the rest) | yes: the checker can be written now and fails until the site exists | N of 33 reported |
| AC-017 | unit (listing query with an injected clock) and integration | runner, real PostgreSQL | E0 | yes | the architecture's time seam |
| AC-018 | API sweep and integration | runner | E0 | yes | part of the R-042 sweep: pages, listings, search, sitemap |
| AC-019 | integration | runner | E0 | yes, but its oracle is UNKNOWN until U-095 | written with U-095 in its name; it asserts refusal only once U-095 decides to block (a D- sets the oracle) |
| AC-020 | integration and end-to-end (admin view) | runner, browser runner | E0, E1 (E1 per D-044: public content only, synthetic for the rest) | yes | exclusion part depends on U-083 (R-047) |
| AC-021 | component | component runner | E0 | yes | no purchase or download control in Milestone 1 |
| AC-022 | integration and API | runner | E0 | yes | previous version kept and listed; the public link stable |
| AC-023 | component and end-to-end | DOM assertions | E0 | yes | lang="ar", dir="rtl", the Arabic font token; English keeps lang="en" |
| AC-024 | integration | runner | E0 | yes | as amended by D-089: the content publishes and the image is refused to the public until it has alt text (tests/int/media.int.test.ts) |
| AC-025 | integration of `can()`; end-to-end with the test identity strategy | runner, browser runner | E0, E1 (E1 per D-044: public content only, synthetic for the rest) | yes | real-system part by eng-verify |
| AC-026 | API and security | runner | E0 | yes | privileged roles per A-006 |
| AC-027 | integration and API | runner | E0 | yes | R-043 test |
| AC-028 | unit (policy) and integration (workflow service) | runner | E0 | yes | separation-of-duty rule on |
| AC-029 | API sweep | runner | E0 | yes | Milestone 1 has no admissions, fundraising or shop collections; the test covers audit and every compartment-tagged collection, and the enumeration catches any added later |
| AC-030 | unit (schema) and integration | runner | E0 | yes | old value stays in force |
| AC-031 | integration | runner | E0 | yes | both actions audited |
| AC-032 | unit and property (workflow engine), integration | runner | E0 | yes | two reviews required |
| AC-033 | integration; end-to-end in E1 | runner, browser runner | E0, E1 (E1 per D-044: public content only, synthetic for the rest) | yes | real-system part by eng-verify |
| AC-034 | integration | runner | E0 | yes | no deployment; items in a removed state listed |
| AC-035 | integration with an injected clock and the real jobs queue (worker in-process) | runner, real PostgreSQL | E0 | yes | D-038 path; each change audited |
| AC-036 | integration with the email double, plus the adapter's contract test | runner | E0 | yes | current template version used |
| AC-037 | database (grants, as the application role) and API | runner against a disposable database | E0 | yes: runs as soon as MG-005 exists | D-045; the refusal is itself logged: an `audit.edit_refused` audit event (migration-plan.md MG-005) and TS-021 (telemetry.md), each asserted; TS-020 covers a failed audit write, not a refusal |
| AC-038 | integration (E0, email double); end-to-end to a test mailbox (E1) | runner, browser runner | E0, E1 (E1 per D-044: public content only, synthetic for the rest) | yes | real-system part by eng-verify (U-007 mailbox) |
| AC-039 | API | runner, per-source requests | E0 | yes | other sources unaffected |
| AC-040 | integration | runner | E0 | yes | applies only if F-029 is in Version 1 (U-022); otherwise N/A with that reason |
| AC-041 | end-to-end crawl and sitemap integration | browser runner or HTML crawler | E0, E1 (E1 per D-044: public content only, synthetic for the rest) | yes | sitemap lists published public URLs only |
| AC-042 | inventory and redirect checker | HTTP checker | E1 (E1 per D-044: public content only, synthetic for the rest) | yes: fails until built | every keep 200; every redirect or merge 301 to a 200; N of M; no 404 |
| AC-043 | integration of the import on a synthetic export | runner, real PostgreSQL | E0; rehearsal on E1 with the public-content subset of the export (D-044) | yes (synthetic export) | second run creates 0 rows; split rows get distinct sub-keys; a re-run over a published item creates a draft version only (D-050); counts N of M |
| AC-044 | unit (sanitiser, with planted markup and a property test) and a scan of stored fields after import | runner | E0 | yes | 0 shortcodes, 0 builder classes, 0 inline styles |
| AC-045 | integration and end-to-end | runner | E0, E1 (E1 per D-044: public content only, synthetic for the rest) | yes | no deployment |
| AC-046 | unit and contract over the analytics event schemas, plus a canary run | runner | E0 | yes: can run now against analytics.md | fails on any name, email, phone, free text or admissions field |
| AC-047 | end-to-end crawl plus inspection | crawler | E1 (E1 per D-044: public content only, synthetic for the rest) | yes | every public form links the published privacy policy with its version |
| AC-048 | inspection, with an aggregation script over the cutover checklist | script | E1 (E1 per D-044: public content only, synthetic for the rest) | no: needs F-036 | eng-verify; rollback rehearsal is AC-003's |
| AC-049 | inventory checker in read-only mode | HTTP checker | E3, read-only GETs, within one hour of cutover | the checker yes; the run no | run by eng-verify with the owner's approval; the same checker as AC-042 |
| AC-050 | end-to-end with the Trust host header, FL-001 ON in E0 or E1 | browser runner | E0, E1 (E1 per D-044: public content only, synthetic for the rest) | yes | the same path on iman.academy does not serve it |
| AC-051 | API sweep | runner | E0 | yes | Trust-only editor refused on the Academy site tree |
| AC-183 | integration | runner | E0 | partly: its oracle is UNKNOWN until U-013 (R-302 UNKNOWN) | anonymisation of the submission's personal fields; the audit event holds no personal value |
| AC-186 | integration | runner | E0 | yes | the reset takes effect only after a second administrator approves; both audited (TS-013) |
| AC-187 | API and security | runner against a running application | E0 and E1 (E1 per D-044: public content only, synthetic for the rest) | yes | R-306; no session, no reset email |
| AC-188 | real-system rehearsal | none automated beyond reusing AC-027's revocation test | E1 (E1 per D-044: public content only, synthetic for the rest) | no: needs the incident procedure (R-299) | eng-verify and eng-devsecops |
| AC-189 | visual comparison | browser runner screenshots against engineering/ux/baseline/ | E0 in CI, E1 before cutover (E1 per D-044: public content only, synthetic for the rest) | yes: the capture harness can be built now | see section 8 |

Count: 56 of 56 criteria mapped. Can be written before the feature exists: 46 yes (AC-019 among them, with its oracle waiting for U-095); 3 partly (AC-009, AC-183, and AC-049, whose checker can be written but whose run needs the cutover); 6 no (AC-002, AC-003, AC-005, AC-008, AC-048, AC-188); and AC-001, which already exists and passes.

## 7. Tests the delivery contracts add

| Gate | Contract | Tests |
| --- | --- | --- |
| DATA | migration-plan.md MG-001 to MG-019 | each migration applies on an empty disposable database and a second apply changes nothing; old code on the new schema and new code on the old for every change after the baseline; the four-role grant tests of migration-plan.md section 13 (D-045: application role INSERT and SELECT only on `audit_event`, `config_value`, `workflow_event`, `outbox_message`, `outbox_attempt`, SELECT only on the migration ledger; read-only role denied every secret column, checked against the one secret-column registry so a new secret column without its revoke fails; backup role SELECT on everything and no write; default privileges give a new table the same split); constraint tests (unique slug per site, unique redirect source per site, redirect status 301 or 410 only, sensitivity against zone, a student image refused in public-media, unique inventory key with sub-key); the import's idempotence, split-row sub-keys, forced mid-batch failure, drafts only, and reconciliation with forms (AC-043); the backup verification of migration-plan.md section 12 on a synthetic database, including sign-in on the restored copy |
| OBSERVABILITY | telemetry.md TS-001 to TS-024 | each emission asserted on the real log or metric in E0, never a mock: the log line carries request_id and none of the redacted fields (a canary search with synthetic personal values across logs, metrics and alert text); every label key is in the allow-list of telemetry.md section 1 (a test over the metric registry); each alert fired once on a synthetic failure into a test sink (TS-004, TS-006, TS-008, TS-009, TS-010, TS-014, TS-015, TS-020, TS-021, TS-022); TS-015 fires for a keep URL and not for a retired one, read from MG-019; the request id reaches the audit event, the outbox rows and the job's log line |
| ROLLOUT | flags.md FL-001 to FL-004 | ON, OFF and evaluation failure for each flag, the failure asserting the declared safe state and never a cached or last-read value (flags.md rule 4: a failed read of FL-001 keeps the Trust site dark; a failed read of FL-003 closes Google sign-in); AC-046's schema test for analytics events |
| DEPENDENCY | the DP- records to come | the baseline suite on the old and the new dependency graph for each upgrade |
| DELIVERY | the local CI now (section 11a); eng-devsecops's hosted pipeline after DS-4 | now: a planted failing stage makes `tools/ci/local-ci.mjs` exit non-zero and the pre-push hook refuses the push; later: the pipeline definition validates and a planted failing check blocks the merge (AC-002). Test edits no CI or hook file; each stage is the orchestrator's or eng-devsecops's to wire |

## 8. Accessibility, visual comparison and performance in CI

These three run against a local production build seeded with synthetic content: in the local CI once the application exists (section 11a), later on every pull request in a hosted CI, and again on staging before a release once a staging host exists (D-043). The CI jobs are eng-devsecops's to wire (routed as R-DS-X1 in the Result block).

**Accessibility (R-023, AC-011).** The scanner runs on every public template: home, page, programme, story, story listing, event, event listing, people listing, testimonials, gallery, publication, document, contact with the enquiry form, 404, and an Arabic block page, in English and with the Trust site ON. Pass: zero serious or critical violations and every text and control colour pair at AA contrast. The scanner is not the whole of R-023: eng-verify runs the manual keyboard and screen-reader pass of each critical journey.

**Visual comparison (R-300, AC-189).** The baseline is the 22 screenshots in engineering/ux/baseline/ (7 templates at 1440, 768 and 390 pixels, plus the mobile navigation open). The rebuilt site is meant to resemble the current one closely and improve on it (D-009), so a pixel match is neither expected nor the pass condition. The check records, for each template and width, the difference against the baseline and a side-by-side image; a person accepts or rejects each (eng-uiux or the owner), and the result is recorded before cutover. Once accepted, the new site's own screenshots become the regression baseline, and from then on any difference fails CI until it is approved. A baseline changes only with recorded approval from eng-uiux or the owner; no automatic update flag is used.

**Performance (R-022).** A lab runner measures the four templates R-022 names (home, programme, news post, contact) on staging, three runs each, reporting the median. Pass: LCP 2.5 s or less and CLS 0.1 or less (the published "good" thresholds R-022 cites); TTFB and uncompressed HTML bytes below the audit baseline for the same page (home 0.921 s and 233,592 bytes; early-years programme 1.414 s and 203,443 bytes; contact 0.891 s and 190,237 bytes; most recent post 0.984 s and 202,453 bytes, audit section 8), measured the same way (one cold request, no compression requested). INP cannot be measured in a lab; it is proved by field data after cutover (telemetry.md TS-016), and stays UNKNOWN if analytics is not enabled (U-022). In CI on the local build, the same runner reports the numbers as a trend without failing the build, because the CI machine is not the staging host; staging is where the pass is decided.

## 9. Test data rule

- **Synthetic only.** Every fixture, seed and screenshot comes from the one synthetic generator (migration-plan.md section 9), with a fixed seed recorded in each run. Names, emails and phone numbers are drawn from reserved, obviously fictional ranges.
- **The WordPress export is never a fixture.** The import is tested on a synthetic export built to reproduce the observed structures: builder canvases, shortcodes, Cornerstone classes, inline styles, Arabic quotation blocks, `_wp_old_slug` entries, empty tags, HEIC images, a hidden keyword-link block, the demo text strings, and 20 attachments whose parent is private. Text in it is synthetic.
- **Migrated content on staging** follows D-044: the public-content subset of the export only (published, publicly reachable items, their public media, taxonomy, redirects and form definitions); nothing else real. Until a staging host exists (D-043), no real content is loaded anywhere except, for the restore rehearsal, the restore target.
- **Every writing suite has a target guard** (section 3). A test proves the guard refuses a non-test host.
- **No secret in a test or fixture.** Test credentials are generated per run or named by where they live.
- **The live-site baseline exception (review RF-B31).** Two inputs were taken from the live WordPress site, not from synthetic data: the 22 screenshots in engineering/ux/baseline/ (AC-189's baseline) and the audit's TTFB and HTML byte figures for four pages (R-022's baseline, audit section 8). They are an exception to "synthetic only" and to "E0 or E1 targets only", stated here so it is not mistaken for a precedent. Why it is allowed: the pages are public, the captures were read-only GET requests made once by the audit, and the rule the tests serve (compare against the site as it is) cannot be met otherwise. Its limits: no test re-captures or re-measures the live site before cutover; the baseline is never refreshed from it; and after cutover only AC-049's read-only check touches production. One open point: the screenshots are public-page captures and show identifiable children (2 of 22 confirmed by the re-review); the owner decided to keep these 22 as an accepted risk (D-051); no new capture may hold a child's image, and a new baseline is taken from staging with synthetic or consented content (question Q-TS1, section 12).

## 10. Migration QA counts

The import's reconciliation (migration-plan.md section 7.9) is also a test: after every import run, in E0 on the synthetic export and on staging and production on the real one, a check asserts that each measure's counted outcomes sum to its denominator, and reports N of M.

| Measure | M | Pass |
| --- | --- | --- |
| pages | 72 | every page migrated, redirected, merged, archived or retired; failed = 0 |
| posts | 28 | as above |
| category archives | 5 | as above |
| tag archives | 7 | as above |
| author archive | 1 | as above |
| media | 863 (843 in the inventory plus 20 from the export) | as above, with the 20 listed by WordPress id |
| downloads | 1 | as above |
| forms | UNKNOWN until the export; at least 1 inferred (the Contact Form 7 form on `/contact/`, audit 5.1); downloads-and-forms.csv holds 0 form rows today (migration-plan.md R-SC-2) | every form rebuilt or retired, with its inventory row (MG-019 kind form) and disposition; no form entry imported |
| redirects | UNKNOWN until the export | every redirect row returns 301 and resolves in one hop to a 200 |
| inventory rows with a disposition and approval reference | every MG-019 row | N of M reported; cutover needs M of M (AC-006) |
| stored fields scanned for builder markup | every imported item | 0 findings (AC-044) |
| second run | every imported item | 0 rows created, 0 checksums changed (AC-043) |

## 11. The project map's own tests

- `tools/project-map/build.test.mjs` holds 8 tests (version 1 said 5, review RF-B5; the eighth came with the screen and workflow map, 2026-09-23T16:00Z): (1) glob matching handles double star, single star, braces and basenames; (1a) the screen inventory and page routes are parsed; (2) notes for screens, workflows, surfaces, files, links, imports, packages and history, with no spec-id notes; (3) two builds give identical output; (4) the map reads committed content, not the working tree; (5) a map-only commit does not change the map, so the update converges; (6) refusal to replace a map folder it did not write; (7) keeping the Obsidian settings a person has changed. They protect AC-001, R-060 and the D-042 convergence rule, use Node's built-in runner with no dependency, and build into temporary folders and throwaway git repositories under the system temp folder only.
- Run in this revision: `node --test tools/project-map/build.test.mjs`, working directory the project root, `tests 7, pass 7, fail 0, cancelled 0, skipped 0`, duration about 2.0 s, Node v24.13.1 (OBSERVED 2026-09-23T10:08Z).
- The hooks themselves (D-042) are tested in `tools/project-map/hooks.test.mjs` since the re-review: 6 tests, H1 to H5 below and the map freshness check, all passing and run by the local CI's first stage. H4 failed against update-map version 2, which skipped the rebuild after a rebase because git removes the rebase folder only after post-rewrite, and passes against version 3. What they cover: `.githooks/post-commit`, `post-merge` and `post-rewrite` delegate to `.githooks/update-map`, which rebuilds the map from the committed content and records a map-only commit through a temporary index, never blocks git, and skips mid-rebase. The D-042 proof was a manual scratch-repository run, not a repeatable test. Each runs in a throwaway repository under the system temp folder with the hooks installed by `tools/project-map/setup.mjs`, and each shown to fail when its protection is removed:
  - H1 post-commit: a content commit is followed by exactly one map-only commit whose map equals a fresh build; a second commit of nothing new adds no map commit (convergence). Fails if update-map commits through the real index.
  - H2 staged work untouched: a file staged but not committed before the hook runs is still staged, unchanged, afterwards (the D-042 proof's "staged file left untouched").
  - H3 post-merge: a merge of two branches that both changed the map ends with no conflict in `map/` (merge=ours from `.gitattributes`) and a rebuilt map equal to a fresh build.
  - H4 post-rewrite: after a rebase finishes, one map-only commit and a map equal to a fresh build; during the rebase, no map commit (the hook exits early while `rebase-merge` or `rebase-apply` exists).
  - H5 never blocks git: with the build forced to fail (a broken config in the scratch copy), the commit still succeeds, the hook prints one line and exits 0.
- The map freshness check (a local CI stage, section 11a): the map rebuilt from the commits being pushed equals the committed `map/`. Its test: in a scratch repository, commit a content change with the hooks disabled so the map is stale, and assert the check fails and names the difference; with the hooks enabled, assert it passes. The check itself is the orchestrator's (`tools/ci/local-ci.mjs`); this file only specifies what proves it.
- They run as their own stage, apart from the application suite, so a map failure never blocks on the application toolchain and the reverse.
- They stay dependency-free: the project map is a tool, not part of the application.
- The map's generated notes (`map/`) are not test fixtures and are never compared in the application suite.

## 11a. The local CI, and where each level runs (D-043)

Until the Organization plan (DS-4) and a central VPS exist, there is no hosted CI and no staging host. The orchestrator is building a local CI now; this section describes it and creates nothing.

- **How it runs.** `.githooks/pre-push` runs `node tools/ci/local-ci.mjs` on the developer's PC before every push, on both developers' PCs (Ahmed Azim and the owner), active wherever `tools/project-map/setup.mjs` has set `core.hooksPath` to `.githooks` (OBSERVED in setup.mjs), like the map hooks. Any failing stage makes the script exit non-zero and the hook refuses the push. A developer can bypass a client-side hook (`--no-verify`); the project rule is that nobody does, and the interim accepted risk of D-043 covers it until a server-side check exists.
- **Stages today:** (1) the project map tests (`node --test tools/project-map/build.test.mjs`, section 11); (2) the map freshness check (the rebuilt map equals the committed map, section 11); (3) a secret scan of the commits being pushed (the commits between the remote branch and the local one), which protects R-040 and AC-004 before anything leaves the PC. The scan reports the file and rule of a finding, never the matched value.
- **Stages that join in Milestone 0**, once the application exists: lint, type check, unit tests, and integration tests against the developer's local PostgreSQL on a disposable database behind the E0 guard of section 3.
- **Evidence.** Each run may write a local, git-ignored record of stage, outcome and duration (telemetry.md TS-024, optional). Nothing leaves the PC.

| Test level | Runs now (local CI on each PC) | Runs later (VPS local CI or GitHub-hosted CI, after DS-4) |
| --- | --- | --- |
| Project map tests and hook tests (H1 to H5) | yes, stage 1 | same stage, plus on every pull request |
| Map freshness check | yes, stage 2 | same, and on the server side so a bypassed hook is caught |
| Secret scan | yes, stage 3, over the commits being pushed | whole repository on every pull request and weekly (AC-004) |
| Data-validation (inventory CSVs, AC-006) | not yet; joins with Milestone 0 | every pull request |
| Lint and type check | from Milestone 0 | every pull request; a failing check blocks the merge (AC-002) |
| Unit and component | from Milestone 0 | every pull request |
| Integration, database and migration | from Milestone 0, against the developer's local PostgreSQL | an ephemeral database per job |
| Contract, API and security | from Milestone 0, against a locally running application | every pull request |
| End-to-end, accessibility, visual | on demand locally from Milestone 1; too slow for every push (proposal) | every pull request against a local build; then staging before a release (D-044 data) |
| Performance lab | trend only, locally | the pass is decided on staging |
| Inventory and redirect checker | against a local build | staging before cutover (AC-042, D-044); production after (AC-049) |
| Restore rehearsal (AC-005) | on the owner's local restore target (D-044, D-043) | on the separate restore target provisioned on the VPS |

## 12. Baseline, quarantine and known gaps

- Pre-existing failures: none (the only suite passes).
- Quarantined tests: none.
- Known gaps, each with its reason and risk:

| Gap | Reason | Risk | Closes by |
| --- | --- | --- | --- |
| AC-019 oracle | U-095 undecided | a testimonial published without consent | the owner's answer to U-095 |
| AC-020 exclusion and R-047 | U-083 undecided | a student image published without consent | the owner's answer to U-083 |
| AC-183 oracle | U-013 undecided (R-302 UNKNOWN) | a deletion request handled wrongly | the adviser's answer under U-013 |
| AC-040 | F-029 may not be in Version 1 (U-022) | none if search is not built | U-022 |
| INP (R-022) | field-only; analytics may not be enabled | an interaction delay nobody measures | U-022 and the collector of D-039 |
| Load and scale (R-025) | no target (U-014) | an unmeasured capacity limit | U-014 and a target from the owner |
| Import on real content before cutover | version 1's staging conflict is settled by D-044; what remains is that no staging host exists yet (D-043) | the real export's surprises found late | a staging host, and U-001 (the export) |
| The redirect map's legacy slugs | only the export shows them (U-001) | old menu URLs 404 at cutover | U-001, then F-005 |
| The D-042 hooks and the map freshness check (H1 to H5, section 11) | written and passing (6 tests), after the re-review | the map silently stops updating or diverges between the two PCs | eng-develop writes the tests; the orchestrator's local CI runs them |
| AC-002 (a failing check blocks the merge) | GitHub refused branch protection on this repository (D-043); a client-side pre-push hook can be bypassed | a failing change reaches main through a pull request | the Organization plan (DS-4); until then the pull-request rule is procedural (D-043's accepted risk) |
| AC-005's wording | it says "a clean staging database"; D-044 moves the rehearsal to a separate restore target | a rehearsal run on staging against D-044 | eng-scope amends the criterion's wording (routed R-SC-TS1) |
| Baseline screenshots that show students (Q-TS1; CLOSED by D-051: kept as an accepted risk, no new capture may hold a child's image) | the re-review opened 2 of the 22 captures, gallery-1440.png and home-1440.png, and both show identifiable children; the captures are committed and on every branch on GitHub. This is a live conflict with R-041 and the platform guardrail on screenshots, not a hypothetical | a child's image kept in the repository without recorded consent | the owner's answer under U-083 |

## 13. Standing limits

- Coverage target, runtime budget, flakiness limit: none set by the owner. Coverage percentage is not used as a measure of quality.
- Load, fuzz and security targets designated by the owner: none. The header scan and API security tests run only against E0 and the staging host.
- Command time limit: 10 minutes, until the project profile sets another.

## 14. Team runs

Not used: the plan has no Test instances.
