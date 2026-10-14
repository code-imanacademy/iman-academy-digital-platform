schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T07:51Z
status: proposed
based-on: requirements/cross-cutting.md@1, requirements/m0-m1.md@1, reports/audit-2026-09-23.md
writer: eng-scope (INTENDED facet)

# Features: Milestone 1, staff platform, governance, migration and cutover (Version 1)

Continues `m1-site-and-content.md`. Several of these features are the foundation that Milestones 2 and 3 build on. Their structural lines name what Milestone 1 must not preclude. The full list of structural deferrals is in scope.md section 9.

```
F-021 | name: Staff accounts and sign-in | state: Verified (AC-025, AC-026, AC-027 PASS, reports/verification-2026-09-26.md; Google sign-in was off and is not yet verified; slice S1 part 1) | hold: none (U-073 answered by D-058)
class: MVP or Version 1 | critical: yes | journey step: J2.1
source: PRD 5.1, PRD 10.1; Clarification C1: "staff already have academy-managed Google Workspace accounts. But this should not be restricted to only those staff"; C7: "Yes." (MFA)
1 user: all staff; the system administrator | DECIDED (C1, C7)
2 problem: shared WordPress logins give no individual accountability | ASSUMED
3 value: each person signs in as themselves; privileged access needs a second factor; revocation is instant | ASSUMED
4 trigger: sign-in; an administrator suspends or changes an account | ASSUMED
5 workflow: Google sign-in for Workspace staff or platform account for others, MFA enrolment for privileged roles, session, suspension | ASSUMED
6 expected result: AC-025, AC-026, AC-027 | ASSUMED
7 dependencies: needs F-002 (blocking), U-073 (blocking for Google sign-in, open: Workspace API authorisation, GOV5), A-006 (which roles are privileged), F-027 (soft)
  domains touched: data: touched, staff identities | dependency: touched, an identity or MFA library (the MFA gap is recorded in architecture) | delivery: touched, OAuth client secrets | observability: touched, failed sign-in signal | rollout: none
8 business rules: R-081, R-043, R-027 | ASSUMED
9 acceptance criteria: AC-025, AC-026, AC-027
10 MVP status: Version 1, J2 needs it | ASSUMED
11 future status: structural: one identity model that later admits applicants, guardians and possibly students (F-056, F-080). Do not build applicant accounts; do not preclude them
12 risk: account takeover of a publisher or administrator (critical) | ASSUMED
13 uncertainty: U-073, A-006
refs: R-081, R-043, AC-025, AC-026, AC-027, U-073, A-006
built: src/modules/identity/auth.ts, src/modules/identity/policy.ts, src/modules/identity/payload-strategy.ts, src/modules/identity/accounts.ts, src/collections/Users.ts, the staff screens under src/app/(frontend)/staff/, tests/int/identity.int.test.ts (A-040 proved, A-043 partly). Security review 2026-09-24: findings RV-1 (Google linking into password accounts), RV-2 (open redirect), RV-3 (account management open to all staff, interim A-045), RV-4 (no step-up lockout), RV-5 (step-up loop), RV-6 (email sync order), RV-7 (SITE_URL_MAIN default) and RV-8 (email codes) fixed with tests. Not yet: account lockout after repeated wrong passwords (RV-10, beyond the rate limit; MFA still gates access), and one database transaction across the staff record and the identity user at creation (RV-9). Not yet: the second-administrator approval of a second-factor reset and its audit event (AC-186, slice S2 with F-027); the idle timeout and per-role session lengths as configuration (F-023); roles, so every staff account is treated as privileged until F-022 (A-006, the safe side); a live Google sign-in, which needs an OAuth client under the Academy Workspace.
```

```
F-022 | name: Roles, permissions and data compartments | state: Verified for S1 with named gaps (D-076; AC-028 PASS; AC-029 PASS for audit records, BLOCKED for admissions, fundraising and shop until those collections exist; reports/verification-2026-09-26.md; slice S1 part 2) | hold: none
class: MVP or Version 1 | critical: yes | journey step: J2.1 to J2.4
source: PRD 5, PRD 5.1, PRD 26.2; D-007; .claude/rules/platform-guardrails.md
1 user: the system administrator; every staff user | ASSUMED
2 problem: WordPress roles are coarse and person-bound | ASSUMED
3 value: least privilege that the Academy can reshape without a developer | DECIDED (D-007)
4 trigger: an administrator assigns roles or edits a bundle; every protected request | ASSUMED
5 workflow: define bundles, assign roles (several per user), enforce on the server | ASSUMED
6 expected result: AC-028, AC-029 | ASSUMED
7 dependencies: needs F-021 (blocking), F-023 (soft), F-027 (blocking: role changes are audited)
  domains touched: data: touched | delivery: none | dependency: none | observability: touched, denied-access signal | rollout: none
8 business rules: R-082, R-042, R-005 | ASSUMED
9 acceptance criteria: AC-028, AC-029
10 MVP status: Version 1 | ASSUMED
11 future status: structural: authorisation by role plus site plus record relationship plus information category, so Trust, shop, fundraising, admissions, medical, proof-of-income and guardian compartments can be added without redesign (do not preclude)
12 risk: a content role reading children's data later (critical) | ASSUMED
13 uncertainty: none open for Milestone 1
refs: R-082, R-042, AC-028, AC-029
built: the permission vocabulary src/modules/access/permissions.ts, can() in src/modules/access/policy.ts, src/collections/Roles.ts, src/collections/Sites.ts, role assignments on src/collections/Users.ts, defaults src/modules/access/defaults.ts (A-005 roles, D-023 sites), tests src/modules/access/policy.test.ts and tests/int/access.int.test.ts. The second factor now follows privileged roles (A-006). AC-029 holds for the data that exists (audit log, roles, other accounts); admissions, fundraising and shop codes do not exist, so no role can hold them. AC-028 (reviewer cannot publish the same draft) belongs to the workflow, F-024. Security review 2026-09-24: C1 (personal values in the audit log, now recorded only as changed, D-049), C2 (the last-administrator rule raced by bulk or concurrent updates, now a database constraint trigger checked inside the transaction, A-046), W1, W2, W4 and N1 fixed with tests; W3 recorded under A-046. Not yet: denied-access signal (eng-telemetry); the multi-tenant plugin (A-042, with F-010).
```

```
F-023 | name: Configuration service | state: Verified on staging 2026-09-27 (reports/verification-2026-09-27.md: AC-030, AC-031, AC-033 queue half, AC-035, AC-036 and the R-052 failure path pass on the running system; delivery of workflow email to a real inbox proved 2026-09-28 under D-081, 4 of 4 emails received in the no-reply@iman.academy inbox, reports/verification-2026-09-28.md section 5). Before: Implemented (2026-09-26, commit 0292aee, deployed to staging e7f11cd; independent review findings fixed with tests; AC-030 and AC-031 proved by integration tests, real-system verification pending) | hold: none
class: MVP or Version 1 | critical: yes | journey step: J2 (workflow settings), J1 (operations link, form routing)
source: PRD 25.2, PRD 25.3; D-007
1 user: authorised administrators | DECIDED (D-007)
2 problem: values that change (links, workflow settings, later fees and capacities) would otherwise need a developer | DECIDED
3 value: the owner's standing order "No rebuild and redeployment, just adjust the parameter" | DECIDED
4 trigger: an administrator changes a value | ASSUMED
5 workflow: edit, see the impact explanation, save, second approval where marked high impact, audit event | ASSUMED
6 expected result: AC-030, AC-031 | ASSUMED
7 dependencies: needs F-022 (blocking), F-027 (blocking)
  domains touched: data: touched, versioned configuration | delivery: none | dependency: none | observability: none | rollout: touched later, configuration is not a feature-flag system (eng-feedback owns flags)
8 business rules: R-083, R-004, R-048 | DECIDED for the principle, ASSUMED for the details
9 acceptance criteria: AC-030, AC-031
10 MVP status: Version 1 | ASSUMED
11 future status: structural: typed values with effective dates and scope dimensions (site, academic year, grade, class) for Milestones 2 and 3 (do not preclude)
12 risk: a wrong live value changes behaviour for everyone (critical) | ASSUMED
13 uncertainty: which values are high impact, decided per value as they are added
refs: R-083, AC-030, AC-031
```

```
F-024 | name: Editorial workflow | state: Verified for S1 with named gaps (D-076; AC-032, AC-034 PASS; AC-033 BLOCKED on the work queue of F-026; reports/verification-2026-09-26.md; slice S1 part 3) | hold: none
class: MVP or Version 1 | critical: yes | journey step: J2.2, J2.3
source: PRD 9.2; Clarification B3: "Let's build a review workflow ... A customizable process will sufficiently address any given scenario. Process and event driven algorithm, not individual driven."
1 user: contributors, reviewers, publishers | DECIDED (B3)
2 problem: content reaches the public today with no review | ASSUMED
3 value: governed publishing by role, with history | DECIDED
4 trigger: an author submits; a reviewer acts | ASSUMED
5 workflow: Draft, Review (one or more), Approved, Scheduled or Published, Archived; return with comments | ASSUMED (A-004)
6 expected result: AC-032, AC-033, AC-034 | ASSUMED
7 dependencies: needs F-022 (blocking), F-023 (blocking), F-026 (blocking: queues), F-027 (blocking)
  domains touched: data: touched, workflow state and history | delivery: none | dependency: none | observability: touched, stuck-item signal | rollout: none
8 business rules: R-084, R-046, R-026 | ASSUMED
9 acceptance criteria: AC-032, AC-033, AC-034
10 MVP status: Version 1, J2 | DECIDED
11 future status: structural: the same configurable workflow capability serves the money-content approval of Milestone 2 (GOV3) and the admissions stages of Milestone 3 (do not preclude)
12 risk: unapproved content published (critical, R-046) | ASSUMED
13 uncertainty: A-004 default states
refs: R-084, R-046, AC-032, AC-033, AC-034, A-004
built: engine src/modules/workflow/engine.ts (pure, tested), service src/modules/workflow/service.ts (the only code that publishes), definitions as data src/collections/Workflows.ts (default A-004), append-only history src/collections/WorkflowEvents.ts, the admin workflow panel in place of Publish, tests src/modules/workflow/engine.test.ts and tests/int/workflow.int.test.ts. AC-028, AC-032, AC-033 (history and comment; the author's queue arrives with F-026) and AC-034 (definitions change without a deployment; items in a removed state are flagged, a list screen for them arrives with F-026) tested. Security review 2026-09-24: the workflow history was readable across sites (now limited to the sites a person covers), steps and edits of one page could race (now serialised by a per-page lock), and a workflow could require zero reviews (now at least one); fixed with tests. Not yet: Scheduled (F-025), queues and notifications (F-026), version compare in the review screen.
```

```
F-025 | name: Scheduled publishing and unpublishing | state: Verified on staging 2026-09-27 (reports/verification-2026-09-27.md: AC-030, AC-031, AC-033 queue half, AC-035, AC-036 and the R-052 failure path pass on the running system; delivery of workflow email to a real inbox proved 2026-09-28 under D-081, 4 of 4 emails received in the no-reply@iman.academy inbox, reports/verification-2026-09-28.md section 5). Before: Implemented (2026-09-27 on dev-ahmed: publish-schedules collection, schedule set, cancel and dismiss in the workflow panel, the worker takes due steps through applyTransition as the person who set them, refused and failed runs emailed to publishers and listed in the work queue, D-078; AC-035 proved by integration tests; take-down of an edited published item fixed in the workflow service; independent review findings fixed: workflow status and schedules only for people whose content roles cover the site, one failing row no longer stops a round, dismiss takes the item lock, unpublish offered only where it can apply; the 404 or 403 answer of cancel and dismiss still tells whether a schedule id exists, accepted as very low risk; real-system verification pending) | hold: none
class: MVP or Version 1 | critical: no | journey step: J2.4
source: Clarification B4: "YES."; PRD 9.2
1 user: publishers | DECIDED
2 problem: notices and campaigns must appear and disappear on time | DECIDED
3 value: no one has to be online at 9 in the morning | ASSUMED
4 trigger: the scheduled time | DECIDED
5 workflow: set publish and unpublish times on approved content | DECIDED
6 expected result: AC-035 | ASSUMED
7 dependencies: needs F-024 (blocking), F-026 (soft: failure notice)
  domains touched: data: touched | delivery: touched, a scheduler must run in every environment | dependency: none | observability: touched, R-052 failed-schedule signal | rollout: none
8 business rules: R-085, R-052 | DECIDED
9 acceptance criteria: AC-035
10 MVP status: Version 1 | DECIDED
11 future status: not deferred
12 risk: a silently missed schedule | ASSUMED
13 uncertainty: none open
refs: R-085, R-052, AC-035, D-038, D-078
built: collection src/collections/PublishSchedules.ts, service src/modules/workflow/schedule.ts, worker round src/scripts/worker.ts, endpoints GET and POST /api/pages/:id/schedule and POST /api/publish-schedules/:id/cancel and /dismiss, panel src/modules/workflow/admin/WorkflowPanel.tsx, work queue src/modules/workflow/admin/WorkQueue.tsx, migration 20260927_033247_publish_schedules, tests src/modules/workflow/schedule.test.ts and tests/int/schedule.int.test.ts. SCR-051 (a publishing schedule screen) is served for now by the collection list at /admin/collections/publish-schedules. TS-009 is emitted as log events only (workflow.schedule.<outcome> with lateness); the metric and alert wait for the telemetry stack.
```

```
F-026 | name: Workflow notifications and work queues | state: Verified on staging 2026-09-27 (reports/verification-2026-09-27.md: AC-030, AC-031, AC-033 queue half, AC-035, AC-036 and the R-052 failure path pass on the running system; delivery of workflow email to a real inbox proved 2026-09-28 under D-081, 4 of 4 emails received in the no-reply@iman.academy inbox, reports/verification-2026-09-28.md section 5). Before: Implemented (2026-09-26 on dev-ahmed: email channel with the staging allowlist, outbox with retries and dead letters, worker, review-request, return and reminder mail, dashboard work queue; AC-036 and the queue half of AC-033 proved by integration tests; independent review findings fixed; real-system verification pending) | hold: none for staff notifications; U-007 still decides the mailboxes that receive enquiries (F-028)
class: MVP or Version 1 | critical: no | journey step: J2.2, J1.4
source: PRD 9.2, PRD 23
1 user: staff who must act | ASSUMED
2 problem: reviewers do not know something waits for them | ASSUMED
3 value: work reaches the right role on time | ASSUMED
4 trigger: a workflow event; a form submission | ASSUMED
5 workflow: event, queue item for the role, templated email, reminder after the configured time | ASSUMED
6 expected result: AC-036 | ASSUMED
7 dependencies: needs F-022 (blocking), F-023 (blocking), U-009 (answered, D-063 and D-072), U-007 (blocking for the receiving role mailboxes, open; the sender is settled by D-072)
  domains touched: dependency: touched, an email provider | delivery: touched, sender domain records | data: touched, templates and queue items | observability: touched, delivery-failure signal | rollout: none
8 business rules: R-086, R-050 | ASSUMED
9 acceptance criteria: AC-036
10 MVP status: Version 1: J2 and J1.4 need it | ASSUMED
11 future status: structural: versioned templates per module and per site, for applicants, donors and buyers later, and a provider seam for SMS or WhatsApp (F-079) (do not preclude)
12 risk: enquiry emails landing in spam | ASSUMED
13 uncertainty: U-007, U-009
refs: R-086, AC-036, U-007, U-009
```

```
F-027 | name: Audit log | state: Implemented for the actions that exist (2026-09-27: core 2026-09-24 with F-022, append-only events in the same transaction, database trigger against UPDATE and DELETE, read by audit.read only, refusals logged, AC-037 tested; role and account changes (F-022), configuration (F-023), workflow steps, publish and unpublish (F-024), schedules (F-025); sign-in and failed sign-in added 2026-09-27 by src/modules/identity/sign-in-audit.ts, attributed to the staff account without the typed address, password or IP address, failures at most once a minute per account; Google sign-in events tested by unit test only until Google sign-in is configured. Redirect changes and exports arrive with F-031 and the first export) | hold: none
class: MVP or Version 1 | critical: yes | journey step: required by R-030 and R-048
source: PRD 26.1, PRD 30
1 user: the owner; administrators; later auditors | ASSUMED
2 problem: no record of who changed what | ASSUMED
3 value: accountability for high-impact actions | ASSUMED
4 trigger: any audited action | ASSUMED
5 workflow: action, append-only entry, filtered reading by authorised roles | ASSUMED
6 expected result: AC-037 | ASSUMED
7 dependencies: needs F-021 (blocking)
  domains touched: data: touched, append-only audit events and their retention (UNKNOWN, U-013) | delivery: none | dependency: none | observability: touched | rollout: none
8 business rules: R-087, R-030, R-048 | ASSUMED
9 acceptance criteria: AC-037
10 MVP status: Version 1 | ASSUMED
11 future status: structural: event types for money, admissions decisions, waivers and guardian restrictions, and entries that survive retention deletion without holding sensitive values (do not preclude)
12 risk: a log that can be edited proves nothing (critical) | ASSUMED
13 uncertainty: audit retention period (U-013)
refs: R-087, AC-037
```

```
F-028 | name: Enquiry and contact forms | state: Slice 1 on staging (2026-10-05, d1c8cc4, reports/verification-2026-10-05.md section 2; D-092, A-050) | hold: Needs Decision for production (U-007, U-008, U-013)
class: MVP or Version 1 | critical: yes | journey step: J1.4
source: PRD 11.1 step 5 (enquiry), PRD 23, PRD 26.1; audit 5.1 (Contact Form 7 installed, fields not observable)
1 user: prospective parents and the public; the staff role that answers | ASSUMED
2 problem: an enquiry lost is a family lost | ASSUMED
3 value: every enquiry stored, routed and acknowledged | ASSUMED
4 trigger: a visitor submits | ASSUMED
5 workflow: fill the configured form, pass bot check, store, route to the role mailbox and queue, confirm to the visitor | ASSUMED
6 expected result: AC-038, AC-039 | ASSUMED
7 dependencies: needs F-026 (blocking), F-023 (blocking), F-035 (blocking: privacy notice), U-007 (blocking, open), U-015 (soft, open), U-013 (blocking before production: personal data)
  domains touched: data: touched, enquiry personal data (name, email, phone, message) | dependency: touched, bot protection | delivery: none | observability: touched, J1 is critical | rollout: none
8 business rules: R-088, R-054, R-051 | ASSUMED
9 acceptance criteria: AC-038, AC-039
10 MVP status: Version 1, the end of the primary journey | ASSUMED
11 future status: the Milestone 3 enquiry and orientation registration (F-073) extends it
12 risk: a lost or unanswered enquiry (critical); spam flooding the mailbox | ASSUMED
13 uncertainty: U-007, U-013, U-015; enquiry retention period (U-013)
refs: R-088, AC-038, AC-039, U-007, U-015
```

```
F-029 | name: Site search | state: Needs Decision | hold: Needs Decision (U-022)
class: Unknown or requires decision (recommended: after cutover; the owner decides) | critical: no | journey step: none
source: PRD 24.1; audit 5.5 (no search on the site today)
1 user: visitors | ASSUMED
2 problem: none today: the current site has no search | ASSUMED
3 value: faster finding as content grows | ASSUMED
4 trigger: a visitor searches | ASSUMED
5 workflow: query, results of published public content only | ASSUMED
6 expected result: AC-040 | ASSUMED
7 dependencies: needs F-010 (blocking), F-012 (blocking)
  domains touched: data: touched, a search index | delivery: none | dependency: none at first (PRD 24.1: PostgreSQL full-text) | observability: none | rollout: none
  deferral type: temporarily deferred | revisit trigger: the owner's answer to U-022, or after cutover | structural: no | instruction to eng-architect: do not build yet
8 business rules: R-089 | ASSUMED
9 acceptance criteria: AC-040
10 MVP status: not on the primary journey and not named in the Milestone 1 list of PRD 31 | ASSUMED
11 future status: Milestone 1 stretch or Milestone 4
12 risk: low | ASSUMED
13 uncertainty: U-022
refs: R-089, AC-040, U-022
```

```
F-030 | name: SEO: metadata, sitemap and structured data | state: Slice 1 verified on staging (2026-10-03, reports/verification-2026-10-03.md section 4 on dev-ahmed, A-049: every public page carries a canonical URL, a description with fallbacks, robots by environment and an Open Graph and Twitter preview; structured data for the organisation, website, breadcrumbs and articles; /sitemap.xml and /robots.txt per site; the old Yoast sitemaps redirect; AC-041 checked by `pnpm seo:check`, src/scripts/seo-check.ts. Slice 2 implemented 2026-10-04 on dev-ahmed, D-090: the import carries the search descriptions and titles staff wrote in Yoast into each item's own search fields (src/modules/migration/wordpress/yoast.ts); on the 2026-09-24 package 20 of 20 descriptions (15 pages, 5 stories; 9 cut to 160 characters) and 2 of 5 titles (3 were Yoast's default pattern); a re-run never overwrites a search field a person set; 6 new tests, the fingerprint test shown to fail with the rule broken; on staging 2026-10-04 at f802023, reports/verification-2026-10-04.md: the import updated 20 drafts and left 86 unchanged, AC-041 PASS; verified by a fresh-context verifier at cc317f8. Next: search-console monitoring at cutover) | hold: none
class: MVP or Version 1 | critical: yes | journey step: J1.1 (discovery by search), J3.3
source: PRD 24.2, PRD 31 (SEO named in Milestone 1); audit section 7 (93 of 114 pages lack a meta description)
1 user: prospective parents arriving from search | ASSUMED
2 problem: search ranking must survive the move; most pages lack descriptions | ASSUMED
3 value: the site stays found, and is described better | ASSUMED
4 trigger: publication; crawlers | ASSUMED
5 workflow: editors fill SEO fields; the site generates sitemap, robots and structured data; search console monitored after cutover | ASSUMED
6 expected result: AC-041 | ASSUMED
7 dependencies: needs F-010 (blocking), F-031 (blocking for J3)
  domains touched: data: none new | delivery: touched, search console verification | dependency: none | observability: touched, post-cutover crawl errors | rollout: none
8 business rules: R-090 | ASSUMED
9 acceptance criteria: AC-041
10 MVP status: Version 1 (named in PRD 31) | ASSUMED
11 future status: not deferred
12 risk: a ranking drop after cutover (critical for J1.1) | ASSUMED
13 uncertainty: the keyword-link block on today's home page (38 links to "/") is not carried over unless the owner decides so (U-005)
refs: R-090, AC-041, U-005
```

```
F-031 | name: Redirect management | state: Implemented, slice 1: the machinery (2026-09-30 on dev-ahmed, D-083: the redirect table per site (MG-015) kept by holders of cms.navigation.manage in the admin panel (SCR-055), audited, never deleted, one hop enforced on every save, platform addresses refused, targets limited to site paths and allowed hosts (configuration key redirects.allowed-hosts); served by src/proxy.ts as 301 in one hop or 410, within 30 seconds of a save; old addresses with a trailing slash served in place (200) instead of Next's 308; the not-found screen inside the site shell (SCR-025, finding A of reports/verification-2026-09-28.md); the checker pnpm redirects:check for AC-042; 16 rule tests, 10 checker tests and 16 integration tests; independent review 2026-09-30 (approve with findings), all five fixed: addresses checked again after decoding (an encoded backslash or line break, and . or .. segments, refused), saves on one site serialised by a transaction lock so two at once cannot store a chain (the test fails without the lock), an unreadable inventory row fails that row instead of the run; the review's question whether the proxy can load pg was settled by the production build. Not yet: the real redirect map, which needs the inventory with dispositions (F-005, U-005) and the export's legacy slugs (U-001, F-032); the link to the inventory table MG-019; the TS-015 404 counter. AC-042 cannot pass until then; verified on staging 2026-09-30 at 4b98d99, reports/verification-2026-09-30.md: staff redirects, refusals, 301 in one hop, 410, trailing-slash 200, the not-found screen with the shell, a change served 5 seconds after saving; the checker proved on a synthetic inventory (6 of 8, the 2 negative controls caught) and run on the real one as a baseline (0 of 114, all for want of a disposition); 161e2b3 answered 500 for every 301 on staging, fixed in 4b98d99) | hold: none (the map waits for F-005, which waits for U-005)
class: MVP or Version 1 | critical: yes | journey step: J3.3
source: PRD 28.2; .claude/rules/wordpress-migration.md; ux audit 2.6 (every current menu link redirects from a legacy slug)
1 user: every visitor with an old link; search engines | DECIDED (the rule)
2 problem: URLs that change without a redirect break links and rankings | DECIDED
3 value: no broken URL at cutover, and redirects staff can maintain later | DECIDED
4 trigger: a request for an old URL | DECIDED
5 workflow: map built from the inventory, tested on staging, kept as editable data | DECIDED
6 expected result: AC-042 | DECIDED
7 dependencies: needs F-005 (blocking), F-022 (soft)
  domains touched: data: touched, redirect records | delivery: none | dependency: none | observability: touched, 404 signal after cutover | rollout: none
8 business rules: R-091, R-044 | DECIDED
9 acceptance criteria: AC-042
10 MVP status: Version 1, J3 | DECIDED
11 future status: not deferred
12 risk: the legacy slugs that redirect today are missing from the inventory (finding, scope.md section 26) | ASSUMED
13 uncertainty: A-009 (keep the current canonical URLs)
refs: R-091, R-044, AC-042, A-009
```

```
F-032 | name: WordPress content migration | state: In progress (slice A, the reader and dry run, built 2026-09-26 on dev-ahmed, D-073; reports/dry-run-wordpress-2026-09-26.md. Slice B, the loader, built 2026-09-30: pnpm wp:import writes categories, tags, stories (28 posts and the 9 old events, D-070) and pages as drafts, keyed by their WordPress source (D-050; legacy key and a fingerprint, so a re-run never overwrites an item a person edited or one in review or published); bodies as one Text block with old-site links pointing at their new addresses; independent review approve with findings, all six fixed; on staging 69 pages and 37 stories as drafts, reports/verification-2026-09-30.md section 6. Images, 2026-10-01: 1,200 image files as media records, all not checked yet; 511 image references placed as Image and Gallery blocks, 36 stories with a featured image; 15 SVG and 42 non-image files not imported (reports/verification-2026-10-01.md). Not yet: the 10 pages of types not built yet stay draft pages (D-073), publishing through the workflow after content review (A-008), U-103 and U-104) | hold: none (U-001 answered by D-068)
class: MVP or Version 1 | critical: yes | journey step: J3.2
source: PRD 28.1; .claude/rules/wordpress-migration.md
1 user: developers; content staff who review the result | ASSUMED
2 problem: 72 pages, 28 posts and 863 media items must move without porting page-builder markup | ASSUMED
3 value: content arrives structured, and the import can be re-run at the freeze | ASSUMED
4 trigger: each migration run; the final run after the content freeze | ASSUMED
5 workflow: export, map each item to its content type by disposition, import, reconcile counts, review | ASSUMED
6 expected result: AC-043, AC-044 | ASSUMED
7 dependencies: needs U-001 (answered, D-068), F-005 (blocking), F-010 (blocking), F-011 (blocking), F-012 (blocking), F-013 (blocking), F-014 (blocking), F-015 (blocking), F-016 (blocking), F-017 (blocking), F-018 (blocking), F-020 (blocking) (the target content types), F-031 (soft)
  domains touched: data: touched, bulk import; the export holds personal data and stays outside the repository (rule) | delivery: none | dependency: touched, possibly an export or parsing library | observability: none | rollout: none
8 business rules: R-092, R-041 | ASSUMED
9 acceptance criteria: AC-043, AC-044
10 MVP status: Version 1, J3 | ASSUMED
11 future status: not deferred
12 risk: 44 pages are builder canvases; some will need manual restructuring, which is effort, not loss | ASSUMED
13 uncertainty: U-001, U-005
refs: R-092, AC-043, AC-044, U-001, U-005
```

```
F-033 | name: Operations application link | state: On staging (2026-10-06, cc2388c, A-051; AC-045 PASS except the click in a real browser) | hold: none
class: MVP or Version 1 | critical: no | journey step: named in PRD 31 Milestone 1
source: PRD 20, PRD 31; D-006
1 user: staff and, where the Academy decides, parents | ASSUMED
2 problem: users of the separate operations application need one door from the website | DECIDED (D-006)
3 value: one link, movable without a rebuild | DECIDED
4 trigger: a click | DECIDED
5 workflow: the link opens the configured target | DECIDED
6 expected result: AC-045 | DECIDED
7 dependencies: needs F-009 (blocking), F-023 (blocking), U-010 (soft: the URL and label)
  domains touched: none, searched R-093 and PRD 20 | rollout: none
8 business rules: R-093, R-007 | DECIDED
9 acceptance criteria: AC-045
10 MVP status: Version 1 (named in PRD 31) | DECIDED
11 future status: SSO or handoff is F-078, a separate approved scope
12 risk: drift: any request to show operations data here is out of scope (R-007) | DECIDED
13 uncertainty: U-010
refs: R-093, R-007, AC-045, U-010, A-051
```

```
F-034 | name: Privacy-conscious analytics | state: Needs Decision | hold: Needs Decision (U-022)
class: Unknown or requires decision (recommended: at cutover, so R-022 has field data; the owner decides) | critical: no | journey step: none
source: PRD 4.1, PRD 24.3, PRD 32; audit section 6 (no analytics on the site today)
1 user: the owner; content staff | ASSUMED
2 problem: nothing is measured today, so no conversion baseline exists before Milestone 2 | ASSUMED
3 value: evidence for later decisions, never a requirement on its own | ASSUMED
4 trigger: page views and conversion events | ASSUMED
5 workflow: privacy-conscious events, no personal fields, consent per the cookie policy | ASSUMED
6 expected result: AC-046 | ASSUMED
7 dependencies: needs F-035 (blocking: cookie policy), U-008 (blocking, open), U-022 (open)
  domains touched: rollout: touched, analytics events (eng-feedback) | dependency: touched, an analytics provider | data: touched, event data | delivery: none | observability: none
  deferral type: temporarily deferred | revisit trigger: U-022 | structural: no, but events must be defined without personal fields from the start (R-028) | instruction to eng-architect: do not build yet
8 business rules: R-094, R-028 | ASSUMED
9 acceptance criteria: AC-046
10 MVP status: not on the primary journey | ASSUMED
11 future status: Milestone 1 at cutover if the owner chooses, otherwise Milestone 2
12 risk: an analytics provider receiving personal data (critical through R-028) | ASSUMED
13 uncertainty: U-008, U-022
refs: R-094, R-028, AC-046, U-022
```

```
F-035 | name: Legal and policy pages | state: Proposed | hold: Needs Decision (U-008)
class: MVP or Version 1 | critical: yes | journey step: J1.4 (a form needs a privacy notice)
source: Open Questions GOV2; PRD 26
1 user: every visitor who submits data | ASSUMED
2 problem: no privacy policy, terms or cookie policy was observed on the sampled pages | ASSUMED (ux audit 2.7: no consent banner observed)
3 value: visitors know how their data is used | ASSUMED
4 trigger: before the first public form goes live | ASSUMED
5 workflow: migrate approved text or have it reviewed, publish, version | ASSUMED
6 expected result: AC-047 | ASSUMED
7 dependencies: needs U-008 (blocking, open), U-013 (blocking, open), F-018 (soft: versioned documents)
  domains touched: data: none | delivery: none | dependency: none | observability: none | rollout: none
8 business rules: R-095, R-010 | ASSUMED, UNKNOWN for R-010
9 acceptance criteria: AC-047
10 MVP status: Version 1, required by the critical constraint R-010 and by J1.4 | ASSUMED
11 future status: donation, shop and admissions terms in later milestones
12 risk: collecting personal data without a published notice (critical) | ASSUMED
13 uncertainty: U-008, U-013
refs: R-095, AC-047, U-008, U-013
```

```
F-036 | name: Cutover and WordPress retirement | state: Proposed | hold: Needs Decision (U-002, U-003, U-004)
class: MVP or Version 1 | critical: yes | journey step: J3.4, J3.5
source: PRD 28.1 steps 8 to 12; .claude/rules/wordpress-migration.md
1 user: the owner (who acts); every visitor | DECIDED (the rule)
2 problem: a switch without checks breaks the public face of the Academy | DECIDED
3 value: a switch the owner can trust and undo | DECIDED
4 trigger: every cutover check passes and the owner decides | DECIDED
5 workflow: staging acceptance, content freeze, final import, redirect test, owner switches DNS, production checks, archive WordPress, retire later | DECIDED
6 expected result: AC-048, AC-049 | ASSUMED
7 dependencies: needs every other Version 1 feature: F-002 (blocking), F-003 (blocking), F-004 (blocking), F-005 (blocking), F-006 (blocking), F-008 (blocking), F-009 (blocking), F-010 (blocking), F-011 (blocking), F-012 (blocking), F-013 (blocking), F-014 (blocking), F-015 (blocking), F-016 (blocking), F-017 (blocking), F-018 (blocking), F-019 (blocking), F-020 (blocking), F-021 (blocking), F-022 (blocking), F-023 (blocking), F-024 (blocking), F-025 (blocking), F-026 (blocking), F-027 (blocking), F-028 (blocking), F-030 (blocking), F-031 (blocking), F-032 (blocking), F-033 (blocking), F-035 (blocking); U-002 (blocking, open), U-003 (blocking, open), U-004 (soft, open), U-011 (blocking, open); F-029 (soft, per U-022), F-034 (soft, per U-022)
  domains touched: delivery: touched, DNS and TLS for production (owner's A3 actions) | data: touched, final import | observability: touched, post-cutover monitoring | dependency: none | rollout: touched, the cutover is the release (eng-feedback may stage it) 
8 business rules: R-096, R-044, R-013 | DECIDED
9 acceptance criteria: AC-048, AC-049
10 MVP status: Version 1, J3 | DECIDED
11 future status: WordPress retirement after the archive period (U-004)
12 risk: cutover during a peak admissions period (Clarification T4, unanswered) | ASSUMED
13 uncertainty: U-002, U-003, U-004, U-011; peak periods to avoid (U-021)
refs: R-096, AC-048, AC-049, U-002, U-003, U-004, U-011, U-021
```

```
F-037 | name: Trust site separation capability | state: Proposed | hold: Needs Decision (U-052 W6, U-051 GOV4)
class: Unknown or requires decision (recommended: Milestone 1 capability, Milestone 2 public launch) | critical: yes | journey step: none in Version 1
source: PRD 19; Clarification A5: "trust.iman.academy This kind of separation would be great as a separate function."; Open Questions W6, GOV4; audit 5.6 (the host does not resolve today; Trust pages live at /en/explore/iman-academy-trust/)
1 user: Trust staff; Trust visitors and donors | ASSUMED
2 problem: the Trust needs its own public identity and, later, its own funds, without a second system | ASSUMED
3 value: one platform, separate identity and permissions | ASSUMED
4 trigger: a request on the Trust hostname | ASSUMED
5 workflow: the hostname selects the Trust site tree, navigation and roles | ASSUMED
6 expected result: AC-050, AC-051 | ASSUMED
7 dependencies: needs F-009 (blocking), F-022 (blocking), U-052 (blocking, open), U-051 (blocking, open), U-032 FUN1 (soft for Milestone 1, blocking for F-044)
  domains touched: delivery: touched, a new hostname and certificate | data: touched, a site dimension on content | dependency: none | observability: none | rollout: touched, public launch timing
  deferral type: architecturally important future requirement | revisit trigger: the owner's answers to W6 and GOV4 | structural: yes | a later addition would change: the content, navigation, role and fund models (a site dimension) | instruction to eng-architect: do not preclude, whatever the answer
8 business rules: R-097 | ASSUMED
9 acceptance criteria: AC-050, AC-051
10 MVP status: not on a Version 1 journey; structural | ASSUMED
11 future status: F-044 publishes the Trust fundraising surface in Milestone 2
12 risk: commingling Academy and Trust money (critical, guardrail) | DECIDED (the rule)
13 uncertainty: U-051, U-052, U-032
refs: R-097, AC-050, AC-051, U-051, U-052, U-032
```
