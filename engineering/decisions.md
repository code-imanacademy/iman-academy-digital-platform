schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T07:48Z
status: ledger (append-only; a change is a new entry that supersedes the old one)

# Decision log

The one decision log of this project: D- decisions, A- assumptions, U- open questions and C- conflicts. Entries are never edited. A later entry with the same id supersedes an earlier one, and the latest entry for an id is current.

The Open Questions document (v0.2, section 9) carries an empty decision-log table with rows D-001 to D-006. None of its rows was ever filled. From 23 September 2026 this file is the decision log, and those empty rows are not used (A-001). The question ids of that document (W1, PAY1, FUN1, SHOP1, GOV1, ADM1 and so on) are kept as external ids and cited beside the U- item that carries each.

Format of an entry: `ID | type | status | subject`, then the provenance line (status, source, certainty, who may change it, date), then the body, then `refs:`.

## Standing decisions adopted from the owner's own documents

These were decided by the owner before this log existed. Each cites where the owner wrote it. They are DECIDED and change only by a new owner decision.

### D-001 | decision | DECIDED | Product owner and decision authority
DECIDED | source: Clarification Questions v0.1 A2, the owner's answer "Azim"; PRD v0.3 section 1 | certainty: high | may be changed by: the owner | 2026-08-09
Azim is the product owner and approves workflow and policy decisions.
refs: PRD 1

### D-002 | decision | DECIDED | Technology stack
DECIDED | source: IADP/CLAUDE.md "Settled product decisions"; PRD v0.3 sections 1 and 6; Open Questions v0.2 section 1 | certainty: high | may be changed by: the owner | 2026-08-09
Next.js App Router, React and TypeScript on Node.js. shadcn/ui and Tailwind CSS with Academy design tokens. Payload CMS inside the Next.js application. PostgreSQL. React Hook Form and Zod, with validation repeated on the server.
refs: PRD 6, PRD 8

### D-003 | decision | DECIDED | One modular monolith
DECIDED | source: IADP/CLAUDE.md; PRD v0.3 sections 3.3 and 6 | certainty: high | may be changed by: the owner | 2026-08-09
One deployable application and one primary PostgreSQL database, with domain modules for identity, CMS, fundraising, commerce, admissions and system. No microservices.
refs: PRD 6

### D-004 | decision | DECIDED | Environments and source control
DECIDED | source: IADP/CLAUDE.md; PRD v0.3 section 27; Clarification A1, A3 | certainty: high | may be changed by: the owner | 2026-08-09
Local development, a private GitHub Education repository (code-imanacademy/iman-academy-digital-platform), staging on a VPS isolated from production, production on a Hostinger VPS. Dockerised deployment through Coolify or documented Docker Compose. CI on GitHub Actions. Protected branches and pull requests before any production deployment.
refs: PRD 27

### D-005 | decision | DECIDED | Milestone order
DECIDED | source: PRD v0.3 sections 1.1 and 31; Open Questions v0.2 section 1 | certainty: high | may be changed by: the owner | 2026-08-09
M0 discovery and setup; M1 website, CMS and WordPress migration; M2 payments, fundraising, Trust fundraising and shop; M3 admissions and enrolment; M4 optimisation. Each milestone is useful on its own. This supersedes the order in Clarification A1, where student enrolment was Milestone 2.
refs: PRD 31

### D-006 | decision | DECIDED | The operations application stays out
DECIDED | source: PRD v0.3 sections 4.2 and 20; Open Questions v0.2 section 8 | certainty: high | may be changed by: the owner | 2026-08-09
Fee tracking, HR, payroll, receivables, expenses, banking, accounting and the broader student and parent operational portals belong to the separate operations application. The website provides one configurable link to it and nothing more.
refs: PRD 4.2, PRD 20

### D-007 | decision | DECIDED | Configuration first, roles not people
DECIDED | source: the owner, Clarification D6: "All parameters and values should be customizable. Nothing hardcoded. Many of these figures keeps changing over time. No rebuild and redeployment, just adjust the parameter."; Clarification B3: "Process and event driven algorithm, not individual driven."; PRD v0.3 section 3.3 | certainty: high | may be changed by: the owner | 2026-08-09
Business values the PRD expects to change live in configuration, never in code. Permissions and approvals attach to roles and workflow states, never to a named person.
refs: PRD 3.3, PRD 25.2

### D-008 | decision | DECIDED | Languages
DECIDED | source: Clarification B6: "Arabic and English is sufficient at present."; PRD v0.3 sections 4.1 and 8 | certainty: high | may be changed by: the owner | 2026-08-09
English, with Arabic (right to left) where required. No other public language at present.
refs: PRD 4.1, PRD 8

### D-009 | decision | DECIDED | Design continuity
DECIDED | source: Clarification B1, the owner: "I would love as much close resemblance to the current theme of menu structure, but if we could improve on the visual appeal, layout and navigation, it is definitely welcome."; PRD v0.3 section 7.1 | certainty: high | may be changed by: the owner | 2026-08-09
The current site is the visual and navigation baseline. Improvements to layout, visual appeal and navigation are welcome while the brand stays recognisable.
refs: PRD 7.1, PRD 8

### D-010 | decision | DECIDED | Project map from day one
DECIDED | source: the owner, this session: "from day one now, let us build a Obsidian style mind map or project map that tracks all the file connectiosn and changes, this is a core requirement." | certainty: high | may be changed by: the owner | 2026-09-23
The repository keeps an Obsidian-style project map of every file, its connections and its change history from the first day.
refs: F-001, tools/project-map/README.md

### D-011 | decision | DECIDED | This run: rescope as greenfield, architecture in the same pass
DECIDED | source: the owner, this session: "I want to primarily use /eng-scope skill and /eng-architect skill to run through the PRD and the website once again and fully rescope the migration work. The PRDs may carry additional scope that what you may find in the production website. ... This is as of now a greenfield development." | certainty: high | may be changed by: the owner | 2026-09-23
Scope runs in Mode A (nothing of the new platform is built). The live WordPress site is audited as the predecessor, for migration and design continuity, not as the platform being extended. The owner asked for architecture in the same pass, so eng-architect drafts against the proposed scope. Its records stay proposed until the owner approves the scope and then the architecture. This departs from the default order (architecture only after scope approval) at the owner's request.
refs: WF-001

### D-012 | decision | DECIDED | Attribution belongs to the developer
DECIDED | source: the owner, this session: "record this as a standing order, within our projects we do not give attribution to Ai Tools or inference, the attribution is always to the developer. The Ai tool can be mentioned as asissted by. The reason for this is that Ai does the work, but the Origin of Idea, shaping the idea and bringing out the product is entirely human effort." | certainty: high | may be changed by: the owner | 2026-09-23
No commit, pull request, document, code header, changelog or release note credits an AI tool as author or co-author. The developer is the author. An AI tool may appear only as `Assisted-by: <tool name>`, as the last line of a commit message or pull request description. This applies to all of the owner's projects (user-level rule `~/.claude/rules/attribution.md`) and outranks any default attribution text a tool supplies.
refs: WF-001

### D-013 | decision | DECIDED | Every file carries an attribution header
DECIDED | source: the owner, this session: "All the files that are created upto now, can be edited to carry the attribution, always with a date and time and version." | certainty: high | may be changed by: the owner | 2026-09-23
Every file created in this project carries an attribution header: author (the developer), assisted-by (the tool), the UTC date and time created, and the version, in the file's own header or comment syntax. Formats that cannot carry one (CSV, JSONL, images) are listed in an `ATTRIBUTION.md` beside them. The 49 files created in WF-001 before this decision were stamped on 2026-09-23 (headers in 24 text files, and three ATTRIBUTION.md notes covering 4 CSV, 22 PNG and 1 JSONL file). Generated output such as `map/` is attributed in its generator. Form and placement: `~/.claude/rules/attribution.md`.
refs: D-012, WF-001

### D-033 | decision | DECIDED | The owner's written Clarification answers are standing decisions
DECIDED | source: the owner's own written answers in Clarification Questions v0.1 (9 August 2026), rows A1 to A6, B1 to B6, C1 to C7, D1 to D9 and E1 to E9, and the owner's standing instruction for rows F1 to G6 ("Refer to the answer F ... We will look into specifics before we start the exact task"); Open Questions v0.2 section 1 ("Decisions already resolved") and section 7 ("No answer is required now ... exact rules will be confirmed when Milestone 3 begins") | certainty: high | may be changed by: the owner | 2026-08-09, recorded 2026-09-23
Each answer the owner wrote in those rows is DECIDED as worded, cited by row, and a requirement that quotes one cites this record. Where an answer was later changed by PRD v0.3 (A1, milestone order), the later owner document wins (D-005). This record does not settle the tension between C4 and C5 on guardian access: that stays open as C-001 and U-079. The Milestone 3 admissions rules the owner deferred (ADM1 to ADM12) stay open until Milestone 3 starts, and the Milestone 3 features are deferred on that basis (Required after MVP, revisit at Milestone 3 start). Statements that rest only on PRD v0.3 text stay ASSUMED (owner-documented) until the scope approval.
refs: D-001 to D-009, C-001, U-079, WF-001 review finding RF-L1

## Assumptions

### A-001 | assumption | open | This file is the decision log
ASSUMED | source: design, WF-001 | accepted by: the orchestrator, reversible and non-material | revisit: when the owner reviews this log | 2026-09-23
The empty decision-log rows D-001 to D-006 in Open Questions v0.2 section 9 are not used. Decisions are recorded here only, and the question ids of that document stay as external ids.
refs: D-001

### A-002 | assumption | open | The project map is generated and not committed
ASSUMED | source: design, WF-001 (eng-develop, node n3) | accepted by: the orchestrator, reversible and non-material | revisit: if the owner wants the map visible on GitHub without running the build | 2026-09-23
Git history is the record of change. `map/` is rebuilt from the working tree and history by `tools/project-map/build.mjs`, and git hooks rebuild it after each commit, merge, checkout and rebase. Committing generated notes would make every commit stale by one and would cause merge conflicts between the two developer branches. Reversing this means removing `map/` from `.gitignore` and adding a check in CI.
refs: D-010, F-001

### A-003 | assumption | open | Migrate everything; retire only after review
ASSUMED | source: Open Questions W1 recommended default; PRD 7.3; PRD 34.1 | accepted by: the orchestrator as a reversible default, pending U-005 | revisit: the owner's dispositions under U-005 | 2026-09-23
Every current URL is migrated or redirected. Nothing is retired until the content review under F-005 records it and the owner approves.
refs: F-005, U-005

### A-004 | assumption | open | Default editorial workflow
ASSUMED | source: PRD 9.2 default pattern; PRD 34.1 | accepted by: the orchestrator, reversible (configuration) | revisit: when the owner or the content lead configures the first real workflow | 2026-09-23
States Draft, Review, Approved, Scheduled or Published, Archived. One review required before publication. Reviewer and publisher separated where a section's configuration asks for it.
refs: F-024

### A-005 | assumption | open | Default staff roles at launch
ASSUMED | source: PRD 5 (role list); Clarification B3 ("customizable process") | accepted by: the orchestrator, reversible (configuration) | revisit: when the owner assigns the first staff | 2026-09-23
Milestone 1 ships role bundles for content contributor, content reviewer, publisher, Trust content editor and system administrator. Admissions, fundraising and shop roles arrive with their milestones. Names and permissions are configuration.
refs: F-022

### A-006 | assumption | open | Which roles are privileged (MFA required)
ASSUMED | source: PRD 5 ("System administrator ... High privilege, with MFA"), PRD 5.1, Clarification C7 | accepted by: the orchestrator, reversible (configuration) | revisit: U-085 for admissions roles; the owner at M1 acceptance | 2026-09-23
MFA is required for the system administrator and for any role that can grant roles, change configuration or publish. Contributors and reviewers are not privileged by default.
refs: F-021, R-081, AC-026

### A-007 | assumption | open | WordPress archive retention
ASSUMED | source: Open Questions W5 recommended default ("retain a secured archive for 6 to 12 months, then reassess") | accepted by: the orchestrator, reversible, pending U-004 | revisit: U-004, or 6 months after cutover | 2026-09-23
A secured offline archive of WordPress is kept at least 6 months after cutover, then the owner reassesses.
refs: F-036, U-004

### A-008 | assumption | open | Content acceptance before the DNS switch
ASSUMED | source: Open Questions W4 recommended default | accepted by: the orchestrator, reversible, pending U-003 | revisit: U-003 | 2026-09-23
Page-by-page acceptance is given by the owner plus a content representative the owner nominates.
refs: F-036, U-003

### A-009 | assumption | open | Keep today's canonical URLs
ASSUMED | source: PRD 28.2 ("Preserve current URLs when there is no strong reason to change them"); audit section 3.2; ux audit 2.6 | accepted by: the orchestrator, reversible until cutover | revisit: U-006 (a new navigation may suggest new paths) | 2026-09-23
The current canonical paths (`/en/explore/...`, `/en/student-life/...`, `/en/news-and-stories/...`, `/en/support-us/...`, and the flat legacy pages) stay as they are, and the legacy slugs that redirect today keep redirecting to them.
refs: F-031, R-091

## Conflicts

### C-001 | conflict | open | Guardian access: parents decide, or both legal parents always see
claim A: Clarification C4, the owner: "Build a customizable information sharing. Whatever the parents decide will be accessible to the guardians." | claim B: Clarification C5, the owner: "A child is joint property in the eyes of the academy. The child may live with a specific parent doesn't mean only that parent is entitled to information about the child."; PRD 10.3
class: product | settled by an existing D- or the source ranking: no (both are the owner's words; PRD 10.3 reads them together but does not say whose choice governs an additional guardian) | owner input needed: yes, at Milestone 3 start | work that does not depend on it: all of Milestone 1 and 2
Carried as U-079 with a recommendation. Raised by the Milestone 3 drafting helper, WF-001.
refs: U-079, F-057

### C-002 | conflict | open | Bank-transfer donations against the payment-confirmation rule
claim A: .claude/rules/platform-guardrails.md: "A payment counts as confirmed only after server-to-server verification or a signed webhook." | claim B: PRD 17: "Support bank-transfer instructions and optional payment evidence upload if retained as a donation method."
class: product | settled by an existing D- or the source ranking: no | owner input needed: yes, before Milestone 2 build | work that does not depend on it: everything except F-042
A bank transfer can never meet claim A, and staff verification of a transfer sits close to the bank reconciliation that PRD 4.2 puts out of scope. Carried as U-053.
refs: U-053, F-042

### C-003 | conflict | open | Navigation: PRD 7.2 top-level menu against the current structure
claim A: PRD 7.2 recommends top-level Explore, Programmes, Student Life, Admissions, News and Stories, Support, Shop, Trust, Operations App | claim B: Clarification B1, the owner: "I would love as much close resemblance to the current theme of menu structure"; the current site has four top-level items with Programmes and Admissions inside Explore (ux/current-site-audit.md section 2.6)
class: product | settled by an existing D- or the source ranking: partly. D-009 says resemble and improve; it does not say whether Programmes and Admissions move to the top level | owner input needed: yes, before the navigation component is built | work that does not depend on it: everything but F-009's menu
Carried as U-006. The ux audit calls this GP-001.
refs: U-006, F-009, D-009

### C-004 | conflict | closed | Milestone order in Clarification A1 against PRD v0.3
claim A: Clarification A1 (9 August 2026): "Milestone-2: Student enrolment" | claim B: PRD v0.3 section 1.1: fundraising and the shop move to Milestone 2, admissions to Milestone 3
class: product | settled by an existing D- or the source ranking: yes, D-005 (the later owner document, v0.3, supersedes) | owner input needed: no
refs: D-005

### C-005 | conflict | open | Audit report says no Arabic content; its own inventory says 16 pages
claim A: reports/audit-2026-09-23.md section 11: "Arabic content: Not found ... has_arabic_text is 'no' for every row" | claim B: engineering/migration/url-inventory.csv: has_arabic_text is "yes" on 16 of 115 rows (a reused hadith block), and the audit agent's own return says so
class: evidence | settled by an existing D- or the source ranking: yes, the data file is the observation and the report table is stale text; the report is a snapshot and is not edited | owner input needed: no
Scope cites the CSV (F-019). The next audit snapshot corrects the table.
refs: F-019

### A-040 | assumption | open | The Better Auth to Payload bridge works for the admin panel
ASSUMED | source: design, eng-architect (D-017); both halves VERIFIED separately against Payload 3.85 and Better Auth 1.6 documentation, the bridge itself not | accepted by: the orchestrator, reversible until users exist | revisit: slice S1 spike, before any feature depends on sign-in | 2026-09-23
A Payload custom authentication strategy can accept a Better Auth session, including a completed second factor, for both the admin panel and the API, and suspension takes effect on the next request.
refs: D-017, F-021, AC-026, AC-027

### A-041 | assumption | open | Payload's form-builder plugin can hold form definitions
ASSUMED | source: design, eng-architect (D-030), not verified | accepted by: the orchestrator, reversible | revisit: slice S4 | 2026-09-23
If it cannot hold the routing role, the privacy notice version and the stored-first rule, forms become a small collection of their own.
refs: D-030, F-028

## Assumptions added after the independent review of 2026-09-23 (additions)

A-040 and A-041 above appear after the conflicts because they were appended later; they are assumptions.

### A-042 | assumption | open | The multi-tenant plugin works with one central policy function
ASSUMED | source: design, eng-architect (D-023, D-018); the plugin's own access rules are VERIFIED to exist, their interaction with can() is not | accepted by: the orchestrator, reversible | revisit: slice S1 spike | 2026-09-23
The multi-tenant plugin's tenant filtering can sit under the platform's own can() check without contradicting it; if not, sites are implemented as a site field and filter without the plugin.
refs: D-023, D-018

### A-043 | assumption | open | Better Auth supports backup codes and an administrator reset of a second factor
ASSUMED | source: design, eng-architect (D-034); not verified this session | accepted by: the orchestrator, reversible | revisit: slice S1 spike | 2026-09-23
If either is missing, recovery codes are generated by the platform and the reset is a small custom action, audited the same way.
refs: D-034, R-298

## Decisions added later (additions)

### D-042 | decision | DECIDED | The project map is committed and kept live on every branch (supersedes A-002)
DECIDED | source: the owner, this session: "the map and obsidian folders should be in the repo as well, I want it as a live and living map continuously updated as files are commited and pushed. this should be from any dveloper branch so all dev's should have it in their local drives as well." and "the tools folder as well." | certainty: high | may be changed by: the owner | 2026-09-23
map/, .obsidian/ (except per-person workspace state) and tools/ are committed. After every commit, merge and rebase on any branch, the hooks rebuild the map from the committed content and record it as a separate map-only commit, which the map leaves out of its own history so the update converges. Merges keep one side of map/ and the post-merge hook rebuilds it (merge=ours). Each clone runs tools/project-map/setup.mjs once; the sync-dev skill runs it for whoever syncs. Proved end to end in a scratch repository on 2026-09-23: commits on two branches, a merge with no conflict, a rebuilt map identical to the committed one, and a staged file left untouched. This supersedes A-002, which kept the map out of the repository.
refs: D-010, A-002, F-001, tools/project-map/README.md, .claude/skills/sync-dev/SKILL.md

### D-043 | decision | DECIDED | Until an Organization plan and a central VPS exist, developers work locally and CI runs locally
DECIDED | source: the owner, this session: "I am tryig to get an Organization plan, in the meantime for our other projects, we used alternatives to CI, which is to implement a local CI on the VPS. However in this project we still do not have a central VPS, dev-ahmed and dev-azim will work on their local PC with a local DB and test the development while keep pushing and syncing the code. The project map should be updates in near live mode." | certainty: high | may be changed by: the owner | 2026-09-23
The owner is obtaining a GitHub Organization plan (DS-4). Until it exists, GitHub branch protection, required reviews, CODEOWNERS enforcement and environment secrets are not available: GitHub refused branch protection on this repository on 2026-09-23. Until a central VPS exists, there is no staging or production host. Ahmed Azim and the owner develop on their own PCs, each with a local database, and keep pushing and syncing through the sync-dev skill. The checks a CI would run are run locally instead: a pre-push hook runs the project's local CI script and blocks a push that fails, on both developers' PCs. main is still reached only through a pull request (D-004), merged by the owner. When a central VPS exists, the local CI moves to it, as in the owner's other projects. The project map stays near live: it is rebuilt and committed after every commit, pull, merge and sync on either PC (D-042). The interim accepted risk: main is not technically protected, so the pull-request rule is procedural until the Organization plan arrives.
refs: D-004, D-042, DS-4 (infrastructure.md), review RF-A2, RF-A4

### D-044 | decision | DECIDED | Staging data: public content allowed; restore rehearsals on a separate locked-down target
DECIDED | source: the owner, this session: "2. proceed with your recommendations." (the recommendation: allow already-public WordPress content on staging; run restore rehearsals on a separate, locked-down restore target so personal data never reaches ordinary staging) | certainty: high | may be changed by: the owner | 2026-09-23
Staging (E1) may hold content that is already public on iman.academy (pages, posts, public media, redirects), imported from the WordPress export with every personal field of form entries and users left out. It never holds other personal data, which stays synthetic or masked (R-041). A restore rehearsal of a production backup runs only on a separate restore target: an isolated, access-restricted instance that only the owner (or the designated administrator) can reach, that is not reachable from the internet, that no developer staging access covers, and that is destroyed after each rehearsal with the destruction recorded. This answers Q-D1 of the migration plan, widened to the restore rehearsal (review RF-A7, RF-B2, RF-B7). Until a central VPS exists (D-043), both apply to the local environment the owner uses for the rehearsal.
refs: R-041, R-096, AC-005, AC-042, D-043, review RF-A7, RF-B2, RF-B7

### A-044 | assumption | open | A hash-based CSP keeps public pages static in the framework version in use
ASSUMED | source: design, eng-architect (D-048), not verified | accepted by: the orchestrator, reversible | revisit: slice S1 spike | 2026-09-23
If it does not, public pages keep a strict policy without inline scripts, and the owner decides between static pages and a nonce.
refs: D-048, R-022, R-027

### D-051 | decision | DECIDED | The live-site baseline screenshots stay in the repository, as an accepted risk
DECIDED | source: the owner, this session: "Decision 1: Keep them." (the choice offered: keep the 22 screenshots in engineering/ux/baseline/ and record an accepted risk, because the repository is private and the same images are public on iman.academy today) | certainty: high | may be changed by: the owner | 2026-09-23
The 22 captures of the live site in engineering/ux/baseline/ (AC-189's visual baseline) stay committed on every branch, and the history is not rewritten. At least 2 of the 22 (gallery-1440.png, home-1440.png) show identifiable children (re-review RB-1). Accepted risk: images of children sit in a private repository that the owner and Ahmed Azim can read, outside the consent handling the platform will build (F-016). The exception is these 22 existing captures only: no new capture, fixture, log or prompt may hold a child's image (R-041, platform-guardrails.md), and a new baseline is taken from staging with synthetic or consented content. Revisit when the repository gains a collaborator, becomes public or moves account (DS-4), or when U-083 (photo consent) is answered. It does not answer U-083.
refs: R-041, AC-189, U-083, Q-TS1 (test-strategy.md), DS-4, review reports/review-delivery-2026-09-23-2.md RB-1

### D-052 | decision | DECIDED | .obsidian/graph.json is ignored, not committed (refines D-042)
DECIDED | source: Ahmed Azim, this session, reporting an existing agreement: "it was agreed to put that under git ignore" | certainty: medium (the agreement was reported, not recorded before) | may be changed by: the owner | 2026-09-23
Obsidian rewrites .obsidian/graph.json (zoom, panel state) whenever the graph view is used, which left the tree dirty, blocked sync-dev and caused a merge conflict in the 2026-09-23 sync. The file is now in .gitignore and removed from the index; the update-map hook no longer stages it. Nothing shared is lost: build.mjs writes the default graph view (defaultGraphSettings) into any clone that lacks the file, and a change to the default is made there. app.json stays committed under D-042. An existing clone keeps its own graph.json; delete it to get the current default.
refs: D-042, .gitignore, .githooks/update-map, tools/project-map/build.mjs, tools/project-map/README.md

### D-053 | decision | DECIDED | PRD v1.0, scope version 2 and the architecture are approved; Milestone 0 starts with F-002
DECIDED | source: this session, answered through the Claude Code account azim@goodness.exchange on the dev-ahmed PC. The choice "Approve and start F-002 (Recommended)" was offered as: record a D- approving PRD v1.0, scope v2 and the architecture, point CLAUDE.md at v1.0, build the F-002 scaffold on dev-ahmed and stop for review before the thin slice, with open U- questions kept at their PRD defaults and recorded as defaults | certainty: high | may be changed by: the owner | 2026-09-24T06:31Z
Iman_Academy_Digital_Platform_PRD_v1.0.docx (23 September 2026) replaces v0.3 as the current PRD. engineering/scope.md version 2 and engineering/architecture.md are approved as the basis for Milestone 0 and Milestone 1. Their ASSUMED items become decided, as the PRD's own status words say. OPEN items stay open: each U- keeps the PRD's recommended default (PRD 4.1), recorded as a default and not as a decision. The first build is F-002 (repository, local development and CI). It stops for the owner's review before slice S1 (F-008, F-010, F-021, F-022, F-024).
refs: D-001, D-005, D-011, scope.md, architecture.md, F-002, PRD v1.0 sections 4.1, 6.3, 8.1

### D-054 | decision | DECIDED | The licence policy and the F-002 core packages are accepted
DECIDED | source: this session, same account as D-053, choice "Accept the core set (Recommended)" | certainty: high | may be changed by: the owner | 2026-09-24T06:31Z
DPX-1, the licence policy in dependencies.md, is accepted. The following are accepted, each pinned to the newest release that is at least 7 days old on 2026-09-24 and compatible with Payload's peer ranges: DP-001 next 16.3.5, DP-002 react 19.3.0, DP-003 react-dom 19.3.0, DP-004 typescript 5.9.3 (typescript-eslint supports <6.1, and Payload's own template uses 5.x), DP-005 payload 3.89.0, DP-006 @payloadcms/next 3.89.0, DP-007 @payloadcms/db-postgres 3.89.0, DP-008 @payloadcms/richtext-lexical 3.89.0, DP-011 graphql 16.14.2 (a required peer; GraphQL is turned off), DP-014 tailwindcss 4.3.3, DP-015 @tailwindcss/postcss 4.3.3, DP-022 zod 4.6.5, DP-024 vitest 5.0.1, DP-028 eslint 10.10.0, DP-030 prettier 3.9.8 and DP-031 pnpm 10.30.3.
Two gaps were found while pinning and are closed within the same toolchains: the type packages DP-072 (@types/node 24.13.5, @types/react 19.3.0, @types/react-dom 19.3.0, MIT), without which DP-004 cannot check React or Node code, and DP-073 typescript-eslint 8.70.0 (MIT), without which DP-028 cannot parse TypeScript. pnpm is pinned to 10.30.3 instead of DP-031's proposed 12.5.1, because Payload's template declares pnpm ^9, ^10 or ^11, and 10.30.3 is the version installed on this PC. Accepting these packages also accepts, for them only, the provenance shortfall of the unattested ones (DPX-2 in part). Not accepted by this decision: sharp (DPX-7), Better Auth, shadcn and the other slice S1 packages (DPX-4), and the remaining DPX items.
refs: DPX-1, DPX-2, DPX-4, DP-001 to DP-008, DP-011, DP-014, DP-015, DP-022, DP-024, DP-028, DP-030, DP-031, DP-072, DP-073, dependencies.md

### D-055 | decision | DECIDED | Local development uses PostgreSQL 17 in Docker
DECIDED | source: this session, same account as D-053, choice "Docker postgres:17 (Recommended)" | certainty: high | may be changed by: the owner | 2026-09-24T06:31Z
Each developer PC runs the local database from docker-compose.yml: the official postgres:17 image pinned by digest (sha256:f4c66b820c6f974249089d3d16d86a3698eae11e8746eb6644b2271031e91232, pulled 2026-09-24), published on 127.0.0.1 only, with a local-only password. A native PostgreSQL installation (version 18 on the dev-ahmed PC) is not used by the project. This accepts DP-053 for local development only. Its use on staging and production still goes through DPX-5.
refs: DP-053, DPX-5, D-043, environments.md (E0)

### D-056 | decision | DECIDED | The proposed colours and type are approved (answers U-025)
DECIDED | source: this session, the owner's account azim@goodness.exchange: "go with the recommendation", answering the recommendation "approve engineering/ux/tokens-proposed.md; only the accent green and two greys change" | certainty: high | may be changed by: the owner | 2026-09-24T07:30Z
engineering/ux/tokens-proposed.md is the Academy token set for F-008. The purple and violet stay exactly as today. The darker accent green and the two greys replace the current values where those fail the contrast target (R-023).
refs: U-025, F-008, R-023, D-009, ux/tokens-proposed.md

### D-057 | decision | DECIDED | The menu keeps the four sections and adds a visible Admissions call to action (answers U-006, closes C-003)
DECIDED | source: this session, same account, "go with the recommendation" | certainty: high | may be changed by: the owner | 2026-09-24T07:30Z
The main menu keeps today's four sections (Explore, Student Life, News and Stories, Support Us) and their tabbed mobile menu, with one visible top-level "Admissions" call to action beside the menu. The nine-item menu of PRD 7.2 is not adopted. This settles conflict C-003 in favour of the current structure.
refs: U-006, C-003, F-009, D-009

### D-058 | decision | DECIDED | The platform may use Google APIs under the Academy Workspace for staff sign-in (answers U-073 for Milestone 1)
DECIDED | source: this session, same account, "go with the recommendation" (PRD v1.0 4.1: "Yes, for staff Google sign-in now") | certainty: high | may be changed by: the owner | 2026-09-24T07:30Z
Staff with Academy Google Workspace accounts sign in with Google (F-021, D-017, D-034), limited to the Academy's hosted domain. Only sign-in scopes are requested. Other Google uses that U-073 covers (Shared Drives for F-061, Calendar for F-065, applicant Google sign-in for F-056) stay open until their milestone.
refs: U-073, F-021, D-017, D-034

### D-059 | decision | DECIDED | Icons are Lucide, Font Awesome Pro is replaced, the open Qur'anic face stands in (answers U-019 in part, DPX-3)
DECIDED | source: this session, same account, "go with the recommendation" (DPX-3's recommendation) | certainty: high | may be changed by: the owner | 2026-09-24T07:30Z
Font Awesome Pro (DP-048) is not used. Lucide (DP-049, ISC) replaces it. The "Hughs" display font (DP-043) is not shipped unless a licence is shown. Until the owner confirms the Uthmani font's licence (DP-044), the open Amiri Quran face (DP-045, OFL-1.1) is used for verbatim Qur'anic text, and a qualified reviewer checks its fidelity before F-019 is published. Still open in U-019: whether the Academy holds the Uthmani and Hughs licences.
refs: U-019, DPX-3, DP-043, DP-044, DP-045, DP-048, DP-049, F-008, F-019

### D-060 | decision | DECIDED | The Milestone 1 runtime packages and the provenance shortfall are accepted (DPX-4, DPX-2)
DECIDED | source: this session, same account, "go with the recommendation" | certainty: high | may be changed by: the owner | 2026-09-24T07:30Z
DPX-2 is accepted for Milestone 1, with a review before Milestone 2: unattested packages are relied on through exact pins, integrity hashes, the 7-day cooldown and the publisher check. DPX-4 is accepted: DP-009, DP-010 (conditional on A-041), DP-013, DP-016, DP-017, DP-018, DP-020, DP-021, DP-023, DP-041, DP-046, DP-047 and DP-049, each pinned at add time to the newest release at least 7 days old. DP-045 is accepted under D-059. Not accepted here: DP-012 sharp (DPX-7), DP-019 clsx (over the unmaintained limit; a few lines of project code replace it), the images and binaries (DPX-5, DPX-6, DPX-8) and the test packages DP-025 to DP-027.
refs: DPX-2, DPX-4, D-054, dependencies.md

### A-040 | assumption | closed (proved) | The Better Auth to Payload bridge works for the admin panel
PROVED | source: tests/int/identity.int.test.ts (17 tests, service level) and an HTTP run against the production build on 2026-09-24 (24 steps: set-password link, sign-in, enrolment, challenge, sign-out, refusals) | certainty: high for password sign-in; Google sign-in not yet run live, because no OAuth client exists | 2026-09-24T09:10Z
A Payload custom strategy (src/modules/identity/payload-strategy.ts) accepts a Better Auth session for the admin panel and the REST API, refuses it until the second factor is enrolled and passed on that session, and refuses it on the request after suspension. Payload's local strategy is disabled, and its login and forgot-password endpoints answer 403. Finding: Better Auth 1.7.5 asks for the second factor only on password, username and phone sign-in (plugins/two-factor/index.mjs), so the bridge requires a `secondFactorAt` mark on the session instead, set only after a correct authenticator or backup code. That makes Google sign-in step up, and fails closed on any path that skips the challenge. Finding: when an authenticator is confirmed at enrolment, Better Auth replaces the session but returns the old token; the mark is set on the new session.
refs: D-017, D-034, F-021, AC-026, AC-027, AC-187, R-306

### A-043 | assumption | partly proved | Better Auth supports backup codes and an administrator reset of a second factor
PARTLY PROVED | source: tests/int/identity.int.test.ts | certainty: high | 2026-09-24T09:10Z
Backup codes: supported (10 codes of 10 characters, each usable once, tested). Administrator reset: not offered by Better Auth, so it is a small platform action, resetSecondFactor in src/modules/identity/accounts.ts, which removes the second factor and ends the sessions (tested). Its second-administrator approval and audit event (AC-186) are built with the audit log in slice S2 (F-027). Self-service removal of a second factor and "trust this device" are refused (D-034).
refs: D-034, R-298, AC-186, F-021, F-027

### A-045 | assumption | open | Until roles exist, one "system administrator" flag guards staff account management
ASSUMED | source: design, the security review of F-021 on 2026-09-24 (finding RV-3: with Payload's default access, any signed-in staff member could create accounts, change another account's email or reverse a suspension) | accepted by: the orchestrator, reversible (replaced by F-022) | revisit: F-022 | 2026-09-24T11:00Z
The users collection carries a `systemAdministrator` checkbox. Only a flagged account creates, lists and changes staff accounts. Everyone else reads and edits only their own name. The first administrator is created with `pnpm staff:create <email> "<name>" password --admin`. The last active system administrator can be neither demoted nor suspended (re-review note, 2026-09-24). F-022 replaces the flag with the system administrator role and `can()` (D-018), and removes the field by migration.
refs: F-021, F-022, D-018, R-042, AC-025, AC-027

### D-061 | decision | DECIDED | The local secret scan is made precise, with a reviewed allow-list (option A)
DECIDED | source: this session, the owner's account azim@goodness.exchange: "go with A" (option A as offered: the built-in scan skips code expressions such as `z.string().min(1)` and `${...}` template placeholders, and honours a reviewed allow-list of line fingerprints, never values, for made-up test values) | certainty: high | may be changed by: the owner | 2026-09-24T13:20Z
Status of the work: DONE 2026-09-24T19:10Z, after the owner confirmed option A a second time ("go with option A"); the first attempt had been refused by the session's permission classifier and was not worked around. The two precision rules cleared 5 of the 8 findings (setting names in the validation schema, the connection-string template); the other 3, made-up test values, are listed by fingerprint in tools/ci/secret-allowlist.txt after each was matched to its line. The local CI then passed all four stages over 20 unpushed commits.
refs: D-043, R-040, AC-004, tools/ci/local-ci.mjs, DPX-8

### A-045 | assumption | closed (superseded) | Until roles exist, one "system administrator" flag guards staff account management
CLOSED | source: F-022, built 2026-09-24 | 2026-09-24T13:20Z
The flag is replaced by the system administrator role and can(). Migration 20260924_082217_roles_sites_audit gives every flagged account that role on every site, then drops the column (proved on a scratch database: 1 of 1 flagged account moved).
refs: F-022, D-018

### A-042 | assumption | open | The multi-tenant plugin works with one central policy function
OPEN, NARROWED | source: F-022, built 2026-09-24 | 2026-09-24T13:20Z
Sites are a collection and role assignments carry a site, checked by can() (tested). No content collection exists yet, so the multi-tenant plugin (DP-009) is not installed; its fit under can() is tried with the first site-scoped content collection (F-010, slice S1 part 4). If it does not fit, sites stay a field and filter, as this entry already allows.
refs: D-023, D-018, F-010, F-022

### A-046 | assumption | open | No application rule depends on an error raised at commit
ASSUMED | source: finding while fixing review C2 of F-022, 2026-09-24: the PostgreSQL adapter of Payload 3.89 (@payloadcms/drizzle, transactions/commitTransaction.js and beginTransaction.js) drops an error raised at COMMIT. The database rolls the transaction back, but the operation reports success | accepted by: the orchestrator, reversible | revisit: every Payload upgrade; eng-data before staging (F-003) | 2026-09-24T14:00Z
Any deferred constraint or commit-time check must also be run inside the operation (SET CONSTRAINTS ... IMMEDIATE), as src/modules/access/protection.ts does for the last-administrator rule, so a refusal is visible. Also open for eng-data before the first staging deployment: migration 20260924_082217_roles_sites_audit expands and contracts in one step (it drops users.system_administrator), against D-027's expand-then-contract rule (review W3). No environment runs an older image today, so nothing can break yet; later migrations split the two.
refs: D-027, D-021, F-022, F-003, review of F-022 (C2, W3)

### A-042 | assumption | closed (not needed) | The multi-tenant plugin works with one central policy function
CLOSED | source: F-010 and F-024, built 2026-09-24 | 2026-09-24T16:40Z
Sites are a field on each page and every access rule narrows by it through can() and sitesFor() (tested: a Trust content editor works on Trust pages only). The multi-tenant plugin (DP-009) is not installed: it would add a second access layer for no requirement the site field does not already meet, which is the outcome this assumption allowed.
refs: D-023, D-018, DP-009, F-010, F-022

### A-047 | assumption | open | Breakpoints follow today's site
ASSUMED | source: engineering/ux/tokens-proposed.md section 6 left the choice open; eng-develop chose continuity (D-009) | accepted by: the orchestrator, reversible (one CSS block) | revisit: the owner's review of the first templates | 2026-09-24T16:40Z
The Tailwind breakpoints are 480, 768, 980 and 1200px, as on iman.academy today, instead of Tailwind's 640, 768, 1024 and 1280, so layouts change at the same widths as now.
refs: F-008, D-009, D-056, src/app/(frontend)/globals.css

### D-062 | decision | DECIDED | Azim's PC may read the dev-ahmed PC's development database, read-only, without sign-in data
DECIDED | source: this session, the owner's account azim@goodness.exchange, choosing "Project DB, read-only, no sign-in data" after asking to open PostgreSQL to 192.168.1.199 | certainty: high | may be changed by: the owner | 2026-09-24T18:15Z
On the dev-ahmed PC (192.168.1.200) only, the Docker development database (D-055) is also published on the home-network address, through a per-machine docker-compose.override.yml that git ignores; the shared docker-compose.yml stays on 127.0.0.1. A role iadp_sync, read-only by default, may connect to the iadp database and read the public schema's tables (29 of 29 at creation, and new ones by default privileges), never the identity schema (password hashes, sessions, second-factor secrets). A Windows firewall rule on the Private profile limits the port to 192.168.1.199. This amends D-055 for that PC. The data is synthetic (R-041).
Status: role created (no password yet); override file written; NOT DONE: restarting the database container on the new address (refused by the session's permission classifier as exposing a local service), the password (the owner sets it interactively) and the firewall rule (needs an administrator).
refs: D-055, D-043, R-041, environments.md (E0)

### Note on ids | 2026-09-24T18:40Z | the owner's decisions renumbered D-063 to D-067
Both developer branches recorded decisions numbered D-053 to D-057 on 2026-09-24. On the owner's choice ("Renumber yours to D-063–D-067"), the entries made on the dev-ahmed branch keep D-053 to D-062, because code, records and published commit messages cite them, and the five entries made on the owner's PC are renumbered: D-053 to D-063 (email through Google Workspace), D-054 to D-064 (no VPS; staging on the developer PCs), D-055 to D-065 (main staging database on Ahmed Azim's PC), D-056 to D-066 (WordPress import scope), D-057 to D-067 (administrators in a separate table). Their text is unchanged apart from the ids they cite among themselves. Commit 6c654d5's message still names them D-053 to D-057.

### D-063 | decision | DECIDED | Website email is sent through the Academy's Google Workspace (answers U-009)
DECIDED | source: the owner, 2026-09-24: "U-009- our email provide is google (gmail)" | certainty: high | may be changed by: the owner | 2026-09-24
The platform's automated mail (set-password links, form notifications) is sent through the Academy's Google Workspace, not a transactional email service. This overrides U-009's recommendation. The sending mailbox and the method (the Workspace SMTP relay, or SMTP with an app password on a dedicated mailbox) are set in F-026. The mail uses the Payload SMTP adapter (DP-032, DP-033). Accepted limits: Workspace daily sending caps, and weaker bounce handling than a transactional service. Local development still captures mail in a local mail catcher and delivers nothing (environments.md section 1).
refs: U-009, F-026, DP-032, DP-033, U-007

### D-064 | decision | DECIDED | No VPS until the platform is ready for public production; staging runs on the two developer PCs over the office LAN (answers U-018 for now)
DECIDED | source: the owner, 2026-09-24: "U-018- I have not allocated a vPS for this purpose as yet. I did mention that we will stage and deploy locally on both developers PCs and run the deployment we will also maintain our individual DBs, but the DBs should be fully synced similar to the code. We are both operating on the same Wireless LAN, dev-Ahmeds PC has a static private IP, I can also issue a static Private IP for my PC on this LAN. we will get a VPS when we are confident the development is worthy of production deployment in the public, this matter is settled, so do not probe this again and again." and "why I mentioned about the LAn setup is to sync DBs in the LAN itself, not having to gothrough the internet." | certainty: high | may be changed by: the owner | 2026-09-24
Settled: do not ask about the VPS again. No VPS is bought until the owner judges the platform ready for public production. Until then, staging and deployment rehearsal run on both developer PCs (Ahmed Azim's PC and the owner's PC), each with its own database, and the databases are kept in sync the way the code is. The sync runs over the shared office wireless LAN between the two PCs' static private addresses, never over the internet. The staging data rules of D-044 apply to any PC acting as staging. How the databases are synced is a design question for eng-devsecops and eng-data within this decision, not a reason to reopen it. Refines D-043.
refs: U-018, D-043, D-044, F-003, R-041

### D-065 | decision | DECIDED | The main staging database lives on Ahmed Azim's PC; the owner's PC copies it one way over the LAN (refines D-064)
DECIDED | source: the owner, 2026-09-24: "you can keep the main DB on Ahmed's PC and I can do one way read and update mine." Context from the same message: "VPS5, has small application of IMAN.ACDEMY running at apps.iman.academy, the original iman.academy is not on a VPS, it is a WordPress hosting, so we cant host our custom development on the WordPress hosting." | certainty: high | may be changed by: the owner | 2026-09-24
Ahmed Azim's PC, at its static private address, holds the one writable staging database. The owner's PC reads from it over the office LAN and refreshes its own database from it; nothing flows back. A refresh replaces the owner's copy, so work that must survive lives in code, migrations or seed scripts in git, never only in the owner's database. The schema travels through committed migrations, exactly as code does. The database is reachable only from the owner's PC address, through a read-only role. Media files referenced by the database are copied the same way. The existing VPS5 (apps.iman.academy) is not used for this project, and the WordPress hosting cannot host the new platform.
refs: D-064, D-043, D-044, R-041

### D-066 | decision | DECIDED | The WordPress import takes content and images only; SEO, slider and gallery plugin data and WordPress users are not imported
DECIDED | source: the owner, 2026-09-24: "we will not use this SEO, we will be building our own custom SEO, GEO AEO..., The sliders and NextGEN Gallery also we will develop our own custom implementation. you will only need the images, and if we need new images we will provide it." and "The user accounts already in WP users is just admin related users, this is applicable for Admin panel of the site" | certainty: high | may be changed by: the owner | 2026-09-24
Not imported: the Yoast and All in One SEO tables, the Revolution Slider and LayerSlider tables, the NextGEN Gallery tables, the Wordfence tables and the WordPress user accounts. The platform builds its own SEO, generative-engine optimisation (GEO) and answer-engine optimisation (AEO), its own slider and its own galleries; eng-scope turns GEO and AEO into requirements, since the current requirements cover SEO fields, the sitemap and canonical URLs only. Imported: pages, posts, categories and tags, and the images, including the ones the plugins keep outside the dated uploads folders (in the 2026-09-24 export: 95 in wp-content/gallery, 51 in wp-content/gallery-old, 325 in wp-content/uploads/revslider). Images in theme and plugin folders are interface assets, not content. The owner supplies any new images. Unchanged by this decision: every current URL still gets a disposition and the redirect map is still tested before cutover (wordpress-migration.md), because search ranking follows the URLs, not the plugin data. The image consent rules for students (U-083, migration-plan section 7.7) still apply. No WordPress password hash reaches the new platform; staff accounts are created fresh.
refs: U-001, F-032, F-005, U-083, migration-plan.md

### D-067 | decision | DECIDED (direction) | Website administrators are kept in a separate table from community accounts (amends D-017's single identity table)
DECIDED | source: the owner, 2026-09-24: "we should have different category of users, such as STAFF, PARENTS, STUDENT, ALUMNI, VOLUNTEERS, If we could maintain a different table for admin users it will be better, this will also include those maintaining the website like contributors, authorsand so on." | certainty: high for the direction; the design is open | may be changed by: the owner | 2026-09-24
Two kinds of account, in separate tables. Admin users are the people who run the website and its admin panel: administrators, editors, authors, contributors and the Trust's content managers. Community accounts are staff, parents, students, alumni and volunteers; a person may belong to more than one category (a teacher who is also a parent). A community account can never reach the admin panel. This amends the consequence of D-017 ("one identity table for staff now and applicants later"). eng-architect records how Better Auth and Payload carry two account tables, proved in the slice S1 spike (A-040). eng-scope records what each community category may do and in which milestone: today only applicant and guardian accounts are scoped (Milestone 3), student accounts depend on U-069, and alumni and volunteers appear only as public visitors (scope.md, stakeholder table). Student accounts hold children's data and fall under U-074 and platform-guardrails.md.
refs: D-017, D-034, A-040, F-021, F-056, F-080, U-069, U-074

### D-068 | decision | DECIDED | U-001 answered by the owner's export; Ahmed Azim's PC receives a cleaned import package, not access to the raw backup
DECIDED | source: the owner, 2026-09-24, provided the export (the site archive, the whole-account archive and the database dump) and said: "when he needs to import data from the website backup, he should be able to reach my pc and do it. if it is a overhead, I can copy and keep movve the data to his PC, whichever is better. you decide." The choice below is the orchestrator's, under that delegation. | certainty: high | may be changed by: the owner | 2026-09-24
U-001 is answered: the database export and the uploads came from the owner's download of 2026-09-24; administrator access to the live site is not needed. The raw export stays on the owner's PC in `D:\IMAN ACADEMY\WordPress export 2026-09-24\`, outside every repository. Ahmed Azim receives a cleaned import package, copied once to his PC and replaced at each refresh: the content tables only (posts, their builder and media data, categories, tags, menus, a few structural settings), with no user accounts, password hashes, form entries, mail settings, organiser contact details or plugin keys; and the images D-066 names. Reasons: the import is run many times while it is built, and a 4.4 GB archive read over Wi-Fi each time is slow; a share on the owner's PC would open a second inbound service and would work only while that PC is on; and D-044 lets staging hold public content only, so the raw dump must not reach the staging PC. The package is built through eng-data and checked for personal data before it leaves the owner's PC. At the content freeze, a fresh export produces a fresh package.
Status: built 2026-09-24 on the owner's PC by `build-import-package.py` (version 3, beside the export), through eng-data. Package `iadp-import-package-2026-09-24.tar` (1,165,086,720 bytes, sha256 7154d0cc...1694): 7 content tables (wp_posts 1,160 of 3,635 rows, wp_postmeta 4,316 of 7,980, wp_options 22 of 974, terms in full), `content.json`, and 1,257 image files (862 of 863 attachment originals, 70 NextGEN, 325 slider). Left out: 75 of 82 tables, revisions, drafts, deleted items, organisers, the contact-form record, and 238 metadata rows by name. Personal-data scan: no user, comment or form-entry table; email addresses only on iman.academy (6) and a placeholder (1); 9 phone-shaped numbers, in public footer and page content; 0 key- or password-shaped values. A first build that still held the contact form's two Gmail recipients was set aside, not handed over. Delivered 2026-09-26T18:55 (local time) over the LAN: the complete file (1,165,086,720 bytes) was sent to 192.168.1.200 only, by a one-off server that served two named files, refused every other address, then stopped and removed its temporary firewall rule (log: %LOCALAPPDATA%\IADP\package-download.log on the owner's PC).
refs: U-001, D-044, D-065, D-066, R-041, F-032, reports/audit-wordpress-export-2026-09-24.md

### D-069 | decision | DECIDED | Community sections in sub-folders, every change approved by staff, built in Milestone 2 or 3
DECIDED | source: the owner, 2026-09-24: "be able to maintain their profiles, also they could maintain their section of the website, for example. Students could maintain a grade level section of the website. Alumni can maintain their section. We have MFA (Mothers for Iman Academy) and FFA (Fathers for Iman Academy). also those attached to Trust. all these will be different communities. we could build all these as a sub-domain or sub-folder, suggest your best recommendation." Then, answering the three questions put to them: "the communities can have subfolders, 1/ YES, 2/ let's build an approval flow, always there should one or more staff to approve. 3/ I owuld push this to Milestonne 2 or 3." | certainty: high; the milestone is M2 or M3, to be fixed when that milestone is scoped | may be changed by: the owner | 2026-09-24
Communities: each grade level (students), alumni, Mothers for Iman Academy (MFA), Fathers for Iman Academy (FFA), and the Trust's supporters. Each has its own section, which its own people help maintain, and each member maintains a profile. Builds on D-067.
- Addresses: sub-folders on the main site (for example `/community/alumni`, `/community/mfa`, `/community/ffa`, `/community/grade-6`); the Trust's community sits under trust.iman.academy, as the Trust already has its own site.
- Approval: nothing a community member or section editor writes is published until one or more staff approve it; there is no direct publishing, for adults or students. How many approvals a section needs is configuration, not code (platform-guardrails.md), and the approvers are staff roles, never named people. Profiles are edited by their owner; what a profile shows publicly also goes through this rule when it appears in a public section.
- Timing: not in Milestone 1. Built in Milestone 2 or 3; eng-scope proposes which when it scopes Milestone 2, noting that parent accounts arrive with admissions in Milestone 3.
Student contributions involve children's data and images and fall under U-074, U-083 and platform-guardrails.md.
refs: D-067, D-017, U-069, U-074, U-083, F-080

### C-006 | conflict | closed | The sync user was granted all data, against D-062, and sign-in data reached the owner's PC
OBSERVED | source: this session, 2026-09-24 | certainty: high | resolved by: the owner
D-062 limits iadp_sync to the public schema, never the identity schema. Without knowing D-062 (it was on dev-ahmed, not yet merged), this session told Ahmed Azim to `GRANT pg_read_all_data TO iadp_sync`, and he did. The copy tool then brought identity.user, identity.account and identity.twoFactor (synthetic development accounts, R-041) to the owner's local database: two manual runs and one scheduled run, 18:14 to 18:19 on 2026-09-24. Done: the scheduled copy is paused; tools/db/pull-staging.mjs now skips the identity schema (0 public tables refer to it). Open: Ahmed revokes pg_read_all_data and grants SELECT on the public tables and sequences only; the identity schema in the owner's local copy is removed (needs the owner's go-ahead: the session's permission classifier refused the drop); the scheduled copy is resumed after that.
Closed 2026-09-24: the owner approved removing the copied identity schema from the local copy ("you go ahead and run"), and it was dropped (5 tables); Ahmed Azim revoked pg_read_all_data and granted SELECT on the public tables and sequences, with default privileges for new ones. Checked from the owner's PC: identity schema usage false, identity tables readable 0 of 5, a direct read refused with "permission denied for schema identity", public tables readable 29 of 29, sequences 21 of 21; the copy passed with 29 of 29 tables and 284 rows. The 30-minute copy is resumed.
refs: D-062, D-065, R-041, tools/db/pull-staging.mjs

### D-070 | decision | DECIDED | The nine old events move across as dated news items in an archive category (answers U-101)
DECIDED | source: the owner, 2026-09-26: "Approved the two U-101 and U-102." (approving U-101's recommendation) | certainty: high | may be changed by: the owner | 2026-09-26
The nine events of 2019 to 2022 in the WordPress export (sports meets, performance days, graduation, awareness weeks) are imported as news items in an archive category, keeping their original dates. No events calendar is built for them. Each old event address gets a disposition of redirect to its news item in the migration inventory, and the redirect map carries them (wordpress-migration.md). Venue records come across only as text on the item; organiser records are not imported (D-068).
refs: U-101, D-066, D-068, F-005, F-032, reports/audit-wordpress-export-2026-09-24.md 12.1

### D-071 | decision | DECIDED | The import takes registered media, the gallery and slider images, and only those unregistered files a page uses (answers U-102)
DECIDED | source: the owner, 2026-09-26: "Approved the two U-101 and U-102." (approving U-102's recommendation) | certainty: high | may be changed by: the owner | 2026-09-26
Imported: the 863 registered media items (862 files present), the NextGEN gallery images and the slider images, as in the D-068 package. Of the 894 upload files no attachment registers, only those a page's content actually references are imported, found by reading the page content during the import. The rest stay in the owner's archive of the export and can be added later. Every imported image of a student follows the consent rule (U-083, migration-plan section 7.7).
refs: U-102, U-083, D-066, D-068, F-032, reports/audit-wordpress-export-2026-09-24.md 6 and 12.2

### D-072 | decision | DECIDED | The website sends from no-reply@iman.academy, a Google Workspace mailbox, in staging and production (refines D-063)
DECIDED | source: this session on the dev-ahmed PC, 2026-09-26: "no-reply@iman.academy this is the email" and "The email is for all the way until production, and is Gmail based" | certainty: high | may be changed by: the owner | 2026-09-26
The platform's automated mail is sent from `no-reply@iman.academy`, a mailbox on the Academy's Google Workspace (D-063). The same sender is used from staging through production. Staging still delivers only to the addresses in `EMAIL_ALLOWLIST`, and local development still captures mail and delivers nothing (environments.md section 1). The method stays open for F-026: the Workspace SMTP relay restricted to the server's address, or SMTP to smtp.gmail.com with an app password on this mailbox. Either credential is the secret `email_provider_credential`, kept in the password manager and the host's secrets directory, never in the repository. The domain's SPF record includes Google's, and DKIM signing is on for iman.academy, before the first real send. Enquiry routing mailboxes (the receiving side of U-007) are not settled by this entry.
refs: D-063, U-009, U-007, F-026, environments.md

### D-073 | decision | DECIDED | The WordPress import is built reader first; pages of content types not yet built import as draft pages (F-032 slicing)
DECIDED | source: this session on the dev-ahmed PC, 2026-09-26, choosing the recommended option of each question: "Reader + dry run first" and "Import as draft pages" | certainty: high | may be changed by: the owner | 2026-09-26
F-032 is built in slices. Slice A, first: a reader that takes the D-068 import package, turns the Cornerstone builder data and the Fusion shortcodes into neutral structured blocks through an allow-list, and writes a dry-run report of counts, WordPress ids and outcome codes (pages parsed N of 100, items needing restructuring, images referenced, and the unregistered upload files pages use, for D-071). Slice A writes nothing to any database. The target content model (media library, news, categories, redirects, the D-050 legacy columns) and the loader follow as later slices, each with its own gates. When the loader runs, a page whose target type is not built yet (programmes, educators, galleries, testimonials) is imported as a draft page marked for restructuring and moved by a later re-run once its type exists; nothing is dropped. Every imported item is a draft (D-050), and images of students stay unpublished until U-083 is answered.
refs: F-032, D-050, D-066, D-068, D-070, D-071, U-083, U-095, migration-plan.md section 7

### D-074 | decision | DECIDED | Staging runs the application in a Node 24 LTS slim container on Ahmed Azim's PC, reachable from the owner's PC only (accepts DP-052; F-003 under D-064)
DECIDED | source: this session on the dev-ahmed PC, 2026-09-26, choosing the recommended option of each question: "Node 24 LTS slim" and "Azim's PC only, for now" | certainty: high | may be changed by: the owner | 2026-09-26
The staging application is built as a container image on the official `node:24-bookworm-slim` image, pinned by digest (`sha256:0e0ff40c39bc087845bfb27465a0df4ea419520094bc35842ff83dd8cbe6f9b6`, Node 24.21.0 on Debian 12, published 2026-09-19, inside the 7-day cooldown rule on 2026-09-26). This accepts DP-052 for the image. It runs beside the staging database on Ahmed Azim's PC (D-065) and is published on that PC's office-network address only, with the Windows firewall admitting the owner's PC alone, the same rule as the database. It is widened, for staff content review, only by a later decision. Staging holds public content and synthetic accounts only (D-044, R-041).
refs: D-064, D-065, D-044, DP-052, F-003, infrastructure.md sections 3 and 4

### D-075 | decision | DECIDED | Staging has its own database, iadp_staging, built only by migrations; iadp stays Ahmed Azim's development database (refines D-065)
DECIDED | source: this session on the dev-ahmed PC, 2026-09-26, choosing the recommended option "New staging database" | certainty: high | may be changed by: the owner | 2026-09-26
Found: the database `iadp` on Ahmed Azim's PC, which D-065 names the main staging database, was built by Payload's development schema push (its `payload_migrations` table holds only the push marker "dev", batch -1; 0 of the 6 committed migrations recorded as run). Staging runs with push off (src/payload.config.ts), so it cannot use that database. Decided: a second database, `iadp_staging`, on the same PostgreSQL server, built only by the committed migrations (all 6 ran from an empty database on 2026-09-26, then the identity tables). The staging application uses it; `iadp` remains the development database. The read-only role `iadp_sync` has the same grants on `iadp_staging` as D-062 gives it on `iadp` (public schema only, 29 of 29 tables readable, none writable, no identity schema). The owner's PC copies `iadp_staging` from now on: `IADP_PULL_SOURCE_DB=iadp_staging` in the owner's git-ignored `.env` (tools/db/README.md), the owner's own change. Nothing was deleted.
refs: D-065, D-062, D-064, D-074, F-003, migration-plan.md section 2, tools/db/README.md

### D-076 | decision | DECIDED | Slice S1 closes on what exists: AC-029 and AC-033 accepted for their built parts and re-verified later; the brand check (AC-009) and the accessibility scan (AC-011) run after S3
DECIDED | source: this session on the dev-ahmed PC, 2026-09-26, choosing the recommended option of each question: "Pass what exists, re-check later" and "After S3 content types" | certainty: high | may be changed by: the owner | 2026-09-26
Accepted gaps of reports/verification-2026-09-26.md, each with its re-verification trigger. AC-029: refusal of audit records to content-only roles passed; the admissions, fundraising and shop halves are re-verified when F-038, F-045 and F-056 (Milestones 2 and 3) are built, as part of their own verification. AC-033: return to Draft with the comment and the history entry passed; "the author sees the comment in their queue" is re-verified with F-026. F-022 and F-024 count as Verified for slice S1 with these named gaps. AC-009 (the owner's brand confirmation against engineering/ux/baseline/) and AC-011 (the automated accessibility and contrast scan in a real browser, scenario V-012 of the report) run after slice S3, when staging holds real content types and imported content; F-008 stays In progress until then. This is not a waiver of either criterion: both still have to pass.
refs: reports/verification-2026-09-26.md, AC-009, AC-011, AC-029, AC-033, F-008, F-022, F-024, F-026, F-038, F-045, F-056

### D-077 | decision | DECIDED | Mail is sent by SMTP to smtp.gmail.com with an app password on no-reply@iman.academy, for now (refines D-063, D-072)
DECIDED | source: this session on the dev-ahmed PC, 2026-09-26, choosing the recommended option "App password (Recommended for now)" | certainty: high | may be changed by: the owner | 2026-09-26
The platform signs in to Google Workspace as `no-reply@iman.academy` with an app password (2-Step Verification on for that mailbox), over SMTP to `smtp.gmail.com` on port 465 with TLS, through the Payload SMTP adapter named in D-063 (DP-032, DP-033). The app password is the secret `email_provider_credential`: the owner or a Workspace administrator creates it, keeps it in the password manager, and writes it only into the git-ignored `.env` of the PC that sends (staging on Ahmed Azim's PC now), never into a chat, a command line, a commit or a log. Staging delivers only to `EMAIL_ALLOWLIST` (environments.md section 1); local development keeps capturing mail. Accepted limits: about 2,000 messages a day, and the credential depends on the mailbox's password settings. Revisit at the move to the VPS (D-064): the Workspace SMTP relay, restricted to the server's address, removes the mailbox password.
refs: D-063, D-072, D-064, U-009, F-026, DP-032, DP-033, environments.md

### D-079 | decision | DECIDED | Two real-address test staff accounts on staging for the S2 staging check only, suspended afterwards (a narrow exception to D-044)
DECIDED | source: this session on the dev-ahmed PC, 2026-09-27, choosing the recommended option "Two real test accounts (Recommended)" | certainty: high | may be changed by: the owner | 2026-09-27
Staging's data rule (D-044, environments.md section 2) allows synthetic accounts only. For the staging check of F-023, F-025 and F-026, and nothing else, staging may hold two staff accounts on the two allowlisted addresses of D-077's staging configuration: the owner's address as the author (content-contributor on the main site), and Ahmed Azim's `iman.academy` address as reviewer and publisher (content-reviewer and publisher on the main site). Each has only its email address and a role-descriptive name, and no password, so it cannot sign in. The check acts as them through the platform's own code inside the staging container, so the workflow emails reach the real inboxes. Both accounts are suspended when the check ends, and the verification report records that. Any other personal data on staging still needs its own decision.
refs: D-044, D-077, F-023, F-025, F-026, environments.md, R-041

### D-081 | decision | DECIDED | Staging's real-inbox mail check sends to no-reply@iman.academy, for now (replaces the two personal-address accounts of D-079)
DECIDED | source: this session on the dev-ahmed PC, 2026-09-28: "send mail to no-reply@iman.academy for testing purposes for now and continue with work" | certainty: high | may be changed by: the owner | 2026-09-28
The real-inbox halves of AC-036 and R-052 are proved against the Academy's own role mailbox, not a person's address, so staging holds no personal data for them and D-079's two personal-address accounts are not created. Two test staff accounts use Google Workspace plus-addressing on that mailbox: `no-reply+author@iman.academy` (content-contributor on the main site) and `no-reply+reviewer@iman.academy` (content-reviewer and publisher on the main site), both with the Google sign-in method, so no set-password email is sent and neither can sign in. Staging's `EMAIL_ALLOWLIST` must hold both addresses; the owner or Ahmed Azim adds them to the git-ignored `.env` by hand. Mail to them arrives in the `no-reply@iman.academy` inbox, where a person with access to that mailbox confirms arrival. Both accounts are suspended when the check ends. "For now": the owner may later name other test recipients.
refs: D-079, D-077, D-072, D-044, F-023, F-025, F-026, AC-036, R-052, environments.md

### D-084 | decision | DECIDED | U-005 answered: migrate everything, with the five proposed dispositions approved
DECIDED | source: this session on the dev-ahmed PC, 2026-09-30, answering U-005 as put in engineering/open-questions/m0-m1.md: "approve all 5" | certainty: high | may be changed by: the owner | 2026-09-30
U-005 is answered with its recommendation. Every current address is migrated (A-003 becomes the rule, not a default), except as follows:
  1. Retired: the theme's demo text, the "Short and Sweet Headlines are Best!" headings and the GDST footer text (audit 5.4). This is content, not an address: no page is removed for it.
  2. Not carried over: the 38 hidden keyword links to "/" on the home page (audit section 12).
  3. Merged, each with a 301 redirect: /admissions/ into /en/explore/admissions-page/; /extra-curricular-activities-2/ into /extra-curricular-activities/; /our-curriculum-2/ into /en/explore/our-curriculum/.
  4. The four empty tags are not created on the new site; their addresses redirect (301) to the news listing.
  5. The PDF application form (Iman-Academy-App-Form.pdf) is kept as a versioned document until Milestone 3 replaces it.
No page was named as one that should not move. F-005 now records a disposition for every inventory row on this basis: keep, except the three merges and four tag redirects above; it records the approval reference D-084 on each row (MG-019). A later change to one row's disposition needs the owner's approval again.
refs: U-005, A-003, F-005, F-030, F-031, F-032, F-036, AC-006, AC-042, R-044, R-091, MG-019

### D-085 | decision | DECIDED | News moves to /en/news-and-stories/; the old post, category, tag and author addresses redirect there in one step
DECIDED | source: this session on the dev-ahmed PC, 2026-09-30. Asked whether to approve the moves of 28 posts to /en/news-and-stories/stories/[slug], 5 categories to /en/news-and-stories/category/[slug], 3 tags with posts to /en/news-and-stories/tag/[slug] and the author archive to /en/news-and-stories, each old address redirecting with one 301, the answer was "Approve the moves". Asked in the same session whether the four empty tags of D-084 item 4 should redirect or answer 410, the answer was "Redirect to news". | certainty: high | may be changed by: the owner | 2026-09-30
This confirms the addresses of D-082 (stories, category and tag listings). The inventory records these rows as redirect, with their new address as the target and D-085 as the approval. Everything else keeps its current address (A-009): the home page, the 72 pages except the three merges of D-084, and the Trust site. Media files are kept (D-084); their new addresses are F-020's to decide, and redirects from the old `/wp-content/uploads/` addresses are added when F-020 fixes them.
refs: D-082, D-084, U-005, A-009, F-005, F-012, F-020, F-031, F-032, AC-006, AC-016, AC-042, SCR-009, SCR-011

### A-048 | assumption | open | An old post address two posts share goes to the older post, as the live site does
ASSUMED | source: the three ambiguous old slugs of reports/verification-2026-09-30.md section 6; this session on the dev-ahmed PC, 2026-10-01, the owner's "do what you recommend". The recommendation made on 2026-09-30 ("the newer post, as WordPress does") was wrong: three read-only requests to iman.academy on 2026-10-01 showed `/14-year-old-imanian-enters-a-motorsport-2025-2-2/` answering 301 to post 5149 and `/leading-with-purposemy-leaderrise-2025-experience-2/` answering 301 to post 5247, the older post of each pair; `/1078-2/` answers 301 to `?p=2100`, which is an attachment's id and answers 404 | accepted by: the orchestrator, reversible (three inventory rows) | revisit: the owner's review of the redirect map before cutover | 2026-10-01
Each of the three goes to the older post of its pair: `/1078-2/` to post 1078, `/14-year-old-imanian-enters-a-motorsport-2025-2-2/` to post 5149, `/leading-with-purposemy-leaderrise-2025-experience-2/` to post 5247. Two match today's live behaviour; the third replaces today's 404 with the older post, so no address that works today stops working (D-084). The rule is in src/modules/migration/legacy-addresses.ts and the rows in engineering/migration/url-inventory.csv carry A-048 as their approval.
refs: D-084, D-085, F-005, F-031, AC-006, AC-042, reports/verification-2026-09-30.md

### A-049 | assumption | open | Search engines: only production is indexed, and a page without its own description uses its introduction
ASSUMED | source: PRD 24.2 and 34.1 (reversible best-practice defaults), audit-2026-09-23.md section 7 (93 of 114 pages have no meta description); this session on the dev-ahmed PC, 2026-10-03, building F-030 on the owner's "start" | certainty: medium | may be changed by: the owner | 2026-10-03
Every environment except production answers `Disallow: /` in robots.txt and marks each page noindex, so staging is never indexed, whatever its address. Production allows everything except /admin, /api (images under /api/media/file stay allowed) and /staff, and names the sitemap. A page's description is its own search description, otherwise its introduction (a story's summary), otherwise the site's default description, cut at a word under 160 characters. The canonical address is the site's own address (SITE_URL_MAIN for the main site, the site's domain for any other) plus the path, with the page number for listing pages after the first. The old Yoast sitemap addresses (/sitemap_index.xml and its sub-sitemaps) answer 301 to /sitemap.xml, so a sitemap already registered with search engines keeps working after cutover.
refs: F-030, R-090, AC-041, U-005, D-023, D-083

### D-087 | decision | DECIDED | sharp is accepted with its LGPL native library, libvips (DPX-7, DP-012)
DECIDED | source: the owner, this session on the dev-ahmed PC, 2026-10-01, asked "May the site use the image library sharp (Apache-2.0, with an LGPL-3.0 image engine, libvips) to make smaller copies of every uploaded image? This is DPX-7." and answered "Accept (Recommended)" (the recommendation: use the prebuilt engine unmodified, keep its licence text and source offer with the app image) | certainty: high | may be changed by: the owner | 2026-10-01
DP-012 sharp is accepted, pinned at 0.35.4 (released 2026-08-26, older than the 7-day cooldown; the version already in the lockfile through Next.js), as a direct dependency for the media library's image sizes (F-020, D-086, R-080). libvips is used unmodified as the prebuilt `@img/sharp-libvips-linux-x64` 1.3.3. The application image carries its licence text, its versions file and a source notice in `/app/third-party/` (third-party/libvips-NOTICE.md, Dockerfile). Revisit if the licence policy (DPX-1) or the adviser (U-013) says otherwise.
refs: DPX-7, DP-012, DPX-1, F-020, F-006, D-086, R-080, engineering/dependencies.md

### D-088 | decision | DECIDED | The media CDN and storage provider (F-006) wait until later; images stay on the server's own disk meanwhile
DECIDED | source: the owner, this session on the dev-ahmed PC, 2026-10-01: "can we skip the images part for now because it will cost during dev. we can come back to introducing the images later I believe" (asked after reports/media-cdn-options-2026-10-01.md recommended option A, Bunny CDN in front of the server) | certainty: high | may be changed by: the owner | 2026-10-01
Nothing is bought, and no provider account is opened, during development. The media library (F-020) and its WebP copies (D-087) cost nothing and stay as built: files on the server's disk, served by the application (D-086). F-006 is deferred, not dropped: R-080's CDN delivery and AC-007's trial are still required, and F-006 is a prerequisite of the cutover (F-036), so it is picked up before cutover, from the options report, when the staging server has a public address (U-018). Until then the open items for it are the owner's: a monthly ceiling, an Academy-owned account, U-002 and U-013.
refs: F-006, F-020, F-036, R-065, R-080, AC-007, D-086, D-087, U-002, U-013, U-018, U-094, reports/media-cdn-options-2026-10-01.md

### D-089 | decision | DECIDED | Pages publish while their images wait; an image shows once ready; only publishers answer "shows a student" (amends D-086 and AC-024)
DECIDED | source: the owner, this session on the dev-ahmed PC, 2026-10-01: "can we not publish pages and then bring the images after review in later?", then, asked two questions, chose "Publish, hide unready (Recommended)" and "Publishers only (Recommended)" | certainty: high | may be changed by: the owner | 2026-10-01
A page or story publishes even when images it uses are not ready. An image not ready is left out of the public page, on the server (the public read never returns it), and appears by itself once ready, with no new publishing step. Ready means: alternative text, or marked decorative, and "shows a student" answered no, or yes with a consent reference. The workflow panel names the images of the item that will not show yet. Because answering "shows a student" now puts a photo on live pages at once, only a holder of `cms.content.publish` for the image's site may answer it, either way, or record a consent; contributors upload images and write alternative text. This replaces D-086's publish refusal (a default taken from U-083's recommendation) and amends AC-024: an image without alternative text is not refused at publishing but kept off the public site until it has some. The rest of U-083 (recording paper consents against the student, Milestone 3) is unchanged.
refs: D-086, U-083, AC-024, R-080, R-045, D-047, F-020, F-032, F-024

### D-090 | decision | DECIDED | The search titles and descriptions staff wrote in Yoast come across as each item's own starting text (narrows D-066)
DECIDED | source: the owner, this session on the dev-ahmed PC, 2026-10-04: asked whether F-030's next slice (carry the Yoast descriptions and titles) stood against D-066's "we will not use this SEO", chose "Bring the 21 over (Recommended)" | certainty: high | may be changed by: the owner | 2026-10-04
The WordPress import copies two Yoast values of each imported page, post and old event, the search description and the search title, into the item's own search fields (seo.metaDescription, seo.metaTitle), as starting text that the content review reads with the rest of the draft. They are text the Academy wrote, not plugin settings; keeping them keeps the snippets search engines show today. A description over 160 characters is cut at a word with an ellipsis, as the site cuts any description. A title is carried only when someone wrote one: Yoast's default pattern is what the site already shows. A value holding a Yoast variable the site cannot fill, or a title over 60 characters, is left out and counted. Everything else of Yoast (focus keywords, scores, reading times, primary categories, its tables) stays out, as D-066 says. A re-run never overwrites a search field a person has set (D-050). The 2026-09-24 package holds 20 descriptions (15 pages, 5 posts) and 5 titles; the crawl of 2026-09-23 counted 21 pages with a description, and the 21st is not in the package's content tables. Built in src/modules/migration/wordpress/yoast.ts.
refs: D-066, D-050, D-068, F-030, F-032, R-090, AC-041, U-020, A-049

### D-091 | decision | DECIDED | The project map is organised by screens and workflows, built from committed content, and AC-001 says so (refines D-010, D-042)
DECIDED | source: the owner, this session on the dev-ahmed PC, 2026-10-05: asked how to settle AC-001 against the map as built (reports/verification-2026-10-03.md section 2, check 6), chose "Reword to as-built (Recommended)" | certainty: high | may be changed by: the owner | 2026-10-05
The project map shows the platform's screens and workflows (from engineering/ux/screens.md) and, beneath them, one note per committed file with its links, imports and git history, monthly change logs and a hub note. It does not carry one note per spec id: that was replaced by screens and workflows at the owner's request on 2026-09-23 (tools/project-map/build.mjs version 3, until now recorded only in the header of .claude/rules/project-map.md). It reads committed content only (HEAD) and is rebuilt by the hooks after a commit, merge and rebase, never on checkout, as D-042 already decided. AC-001, R-060 and F-001 are reworded to match; no code changes.
refs: D-010, D-042, A-002, F-001, R-060, AC-001, tools/project-map/build.mjs, tools/project-map/build.test.mjs, .claude/rules/project-map.md, engineering/ux/screens.md

### A-050 | assumption | open | Enquiry forms start from today's fields, notify a role mailbox with no personal data, and stop bots without a third party
ASSUMED | source: PRD 34.1 (reversible best-practice defaults); reports/audit-wordpress-export-2026-09-24.md:56 (today's Contact Form 7 fields: name required, email required, subject, message); this session on the dev-ahmed PC, 2026-10-05, building F-028 on the owner's "ok do whats best" | certainty: medium | may be changed by: the owner | 2026-10-05
The first form carries today's four fields (U-015, answered from the export; its recipients are in mail settings that were not read and are not needed). Until U-007 is answered, the mailbox on staging is an allow-listed test address, and the recommended production value is a role address such as admissions@iman.academy, never a personal inbox. The notification says an enquiry arrived and links to it, without its contents; the owner may choose to include the message text. The visitor gets an on-screen confirmation, not an email. Bot protection is a hidden field and a minimum fill time, with a limit of 5 submissions an hour per source in configuration; a provider's challenge waits for U-094. On staging the privacy notice is a placeholder marked as one; production waits for U-008 and U-013, including how long enquiries are kept. The source address is read only from the header the environment names (IADP_CLIENT_IP_HEADER, D-092 as amended after review); staging trusts none until it has a proxy, so on staging every visitor shares one hourly allowance.
refs: D-092, F-028, R-088, AC-038, AC-039, U-007, U-008, U-013, U-015, U-094

### A-051 | assumption | open | The operations application link sits in the footer of every public page, with U-010's recommended words until the owner gives their own
ASSUMED | source: PRD 34.1 (reversible best-practice defaults); U-010's recommendation (engineering/open-questions/m0-m1.md:101); this session on the dev-ahmed PC, 2026-10-06, building F-033 on the owner's "do them" | certainty: medium | may be changed by: the owner | 2026-10-06
The one link to the separate operations application (R-093, D-006) is drawn on the last line of the footer of every public page (pages, stories, story listings, the not-found screen), not in the header: most public visitors do not need it (U-010). Its address and words are the existing configuration keys site.operations-link.url (high impact, a second administrator approves) and site.operations-link.label, per site or for every site. No address, or one that is not https, shows no link. An address with no words shows "Staff and parent portal". The link in the staff area that U-010 also recommends waits for a staff landing screen. Built in src/modules/cms/operations-link.ts.
refs: F-033, R-093, R-007, AC-045, U-010, D-006, F-023

### A-052 | assumption | open | A programme is a page of the kind "programme", carrying its facts as fields, and is not published without them
ASSUMED | source: PRD 34.1 (reversible best-practice defaults); R-071, AC-015; D-073 (the four programme pages import as draft pages until their type exists); the Early Years draft on staging states its ages in its text ("(Ages 2-5)"); this session on the dev-ahmed PC, 2026-10-06, building F-011 on the owner's "go ahead with what you can do" | certainty: medium | may be changed by: the owner | 2026-10-06
A programme is a page with kind "programme", not a separate collection: it keeps the page's address (/en/explore/early-years and the others, SCR-004), workflow, search fields, sitemap entry and redirects, and gains a "Programme facts" group: age range, year range, curriculum summary, up to 8 outcomes, a card image of its own site, its place in the order, and a call to action that starts as "Apply for admission" to /en/explore/admissions-page and staff may change per programme. The workflow refuses to publish a programme without a range (ages or years), a curriculum summary and a call to action with a safe link (AC-015); a draft may be incomplete. The block "Programme list" shows the site's published programmes as cards, in their order. The import marks the four pages D-073 names (WordPress 3705, 3731, 3735, 3746) as programmes and leaves their facts empty for the content review, never guessed from the text; facts a person fills in mark the page as edited, so a re-run leaves it. Media, related stories and other content stay ordinary page blocks. A separate collection remains possible later; the facts move with a data migration. The call to action's starting value is in code, not configuration (review of 2026-10-06, finding 2, accepted): it only fills a new programme's field, which staff edit per programme.
refs: F-011, R-071, AC-015, SCR-004, D-073, D-050, D-023, F-010, F-024, F-032

### A-053 | assumption | open | People profiles are their own records, hidden until someone turns them on, and shown in people lists on pages; no profile pages yet
ASSUMED | source: PRD 34.1 (reversible best-practice defaults); R-074, AC-018; F-014's risk "publishing a staff member who asked not to be shown"; U-013 still open; SCR-020 (the profile page) is only proposed; this session on the dev-ahmed PC, 2026-10-06, building F-014 on the owner's "go ahead with what you can do" | certainty: medium | may be changed by: the owner | 2026-10-06
Each educator, leader, board member or trustee is one People record of a site: name, role, department, a plain-text biography of at most 1,200 characters, an image of the same site, the lists it appears in (Educators, Leadership, Board of directors, Trustees) and its place in the order. It moves through the editorial workflow like a page. "Show on the public site" starts off: a profile is public only while it is published and shown, and the database query itself carries that condition, so a hidden profile is never read for a page, a list, the sitemap or a later search (AC-018). A page shows profiles through the block "People list", which names one list; the cards carry the whole entry, so there is no page per person yet (SCR-020 stays proposed). The Our Educators and Board of Directors pages are rebuilt by hand from the imported drafts: their profiles are not split out by the import, because the builder text does not say reliably where one person ends, and whether each person agrees to be shown is a fact only the Academy holds. The four list names are code; changing them is a small release.
refs: F-014, R-074, AC-018, SCR-019, SCR-020, U-013, D-023, F-024, F-032, A-052

### A-054 | assumption | open | A document has one stable address that serves its current version; every uploaded file is kept; PDFs only for now
ASSUMED | source: PRD 34.1 (reversible best-practice defaults); R-078, AC-022; PRD 3.3 (no silent overwrite); F-018's structural note (versions and storage zones for the private admissions documents of Milestone 3); SCR-021 (/en/documents, proposed); this session on the dev-ahmed PC, 2026-10-06, building F-018 on the owner's "go ahead with what you can do" | certainty: medium | may be changed by: the owner | 2026-10-06
A document (policy, form or other download) is a record of a site with a title, an address /en/documents/<slug>, a category (Admissions, Policies, Forms, Other), a visibility (listed in document lists, or reachable only at its address), an effective date, a summary and its current file. Each uploaded file is a separate version record of that document and site: it is never replaced, moved to another document or deleted, and staff see every version on the document. The document moves through the editorial workflow; it is not published without a current file, and a new version reaches the public only when the document is published again. The address serves the current file of the published document and answers 404 for anything else; the public cannot read the versions through the API at all (refused, not an empty list). Files sit beside the media library on the same volume, in a documents folder, until F-006 chooses a store. PDF only: an accessible, printable format every family can open; other types are a small change. The page /en/documents stays an ordinary page holding a "Document list" block; addresses below it belong to documents. The PDF application form in the import package (D-068) is not imported automatically: staff upload it as the first version of its document once U-005 says whether it stays in use.
refs: F-018, R-078, AC-022, SCR-021, SCR-003, U-005, F-006, D-022, D-023, F-024, F-035

### A-055 | assumption | open | Events are their own records, upcoming until they end, at /en/news-and-stories/events/<slug>; no registration is taken here
ASSUMED | source: PRD 34.1 (reversible best-practice defaults); R-073, AC-017; SCR-012 (the events list, DECIDED) and SCR-013 (the event page, proposed); D-070 (the old events of 2019 to 2022 stay news items); F-013's future status (registration and payment are not in scope); this session on the dev-ahmed PC, 2026-10-06, building F-013 on the owner's "yes, carry on" | certainty: medium | may be changed by: the owner | 2026-10-06
An event is a record of a site with a title, an address below /en/news-and-stories/events/, a start and an end (with no end it ends when it starts; it never ends before it starts), a venue, an audience, a status (scheduled, postponed, cancelled), a registration state (none, open, closed, full) with a link offered only while registration is open and the event is neither past nor cancelled, an image of its own site, a summary and a body of the approved blocks. It moves through the editorial workflow and can be scheduled. An event counts as upcoming until its end, decided whenever a list is read, so it leaves the upcoming list on its own with no background job; it stays at its address, marked as having taken place, and in the sitemap. Dates and times read in Sri Lanka's time. The events list stays the imported page at /en/news-and-stories/events, which staff give an "Event list" block (upcoming or past, 3 to 24). Registration itself happens wherever the link leads (a form or an outside service); the platform takes no registrations or payments for events. An event whose end only followed its start keeps following it when the start moves. Times are entered in the admin panel in the editor's computer's time zone, as for every date field of the platform (review of 2026-10-06, noted, not changed): staff enter them on computers set to Sri Lanka time.
refs: F-013, R-073, AC-017, SCR-012, SCR-013, D-070, F-024, F-025, F-030, A-054

### A-056 | assumption | open | Publications are catalogue records at /en/news-and-stories/publications/<slug>, with no sale or download in Milestone 1
ASSUMED | source: PRD 34.1 (reversible best-practice defaults); R-077, AC-021; SCR-015 (the catalogue, DECIDED) and SCR-016 (the publication page, proposed); F-017's structural note (a publication can later link to a product and a protected download); this session on the dev-ahmed PC, 2026-10-06, building F-017 on the owner's "yes, carry on" | certainty: medium | may be changed by: the owner | 2026-10-06
A publication is a record of a site with a title, an address below /en/news-and-stories/publications/, authors as printed, an edition, an ISBN (10 or 13 digits, checked by its check digit on every save and stored without hyphens), a year, a cover image of its own site, a summary and a body of the approved blocks. It moves through the editorial workflow. Its page shows the title, authors, edition, year and ISBN, with schema.org Book data, and no purchase or download control: R-077's sale and download states are not built as switches now, because Milestone 2's shop (F-045, F-051) will add a product that points at a publication, which needs no change to this record. The catalogue stays the imported page at /en/news-and-stories/publications, which staff give a "Publication list" block (newest year first).
refs: F-017, R-077, AC-021, SCR-015, SCR-016, F-045, F-051, D-023, F-024, F-030

### A-057 | assumption | open | Arabic is a block of its own beside English content; Qur'anic text is marked as such and shown in the open Qur'anic face
ASSUMED | source: PRD 34.1 (reversible best-practice defaults); R-079, AC-023; D-008 (no full Arabic pages or language switcher); D-059 and D-060 (the fonts); tokens-proposed.md (`font-arabic`); this session on the dev-ahmed PC, 2026-10-06, building F-019 on the owner's "yes, carry on" | certainty: medium | may be changed by: the owner | 2026-10-06
Arabic enters a page, story, event or publication through an "Arabic text" block: the Arabic itself (it must contain Arabic letters to be published), whether it is ordinary Arabic or verbatim Qur'anic text, and an optional English translation and reference. The Arabic is rendered with lang="ar" and dir="rtl" in the Arabic face (IBM Plex Sans Arabic, then Noto Naskh Arabic); Qur'anic text in the open Amiri Quran face only, never the ordinary Arabic face (D-059); the translation and reference are marked English and left to right; the page stays English. Arabic inside a rich-text paragraph is not supported: one direction per block keeps both scripts readable. Only the Arabic subsets of the fonts are loaded. Before Qur'anic text is published on production, a qualified reviewer checks the face's fidelity (D-059), and the owner may still supply the Uthmani licence (U-019). Review of 2026-10-06: only Qur'anic text is rendered as a quotation; ordinary Arabic is a paragraph. The text must hold an Arabic letter, not only marks. AC-023 names one Arabic font token; the Qur'anic face is a second token by D-059. The qualified reviewer's check is a human step of the content review, not a separate gate in the workflow.
refs: F-019, R-079, AC-023, D-008, D-059, D-060, U-019, DP-045, DP-046, DP-047, F-008, F-010

### A-058 | assumption | open | The migration inventory table is loaded from the files and read-only in the admin; a disposition changes only in the files, with the owner's approval
ASSUMED | source: PRD 34.1 (reversible best-practice defaults); MG-019 and MG-015 (migration-plan.md); D-050, D-084 ("a later change to one row's disposition needs the owner's approval again"); this session on the dev-ahmed PC, 2026-10-14, building F-005's table on the owner's "go ahead with what you can do" and the choice "Build the inventory table" | certainty: medium | may be changed by: the owner | 2026-10-14
F-005's inventory moves into the table `migration_inventory_item` (collection `migration-inventory`), filled by `pnpm inventory:load` from engineering/migration/, which stays the approved source. Defaults taken where MG-019 leaves room, each reversible: (1) nobody edits a row in the admin, not even a system administrator: a changed disposition needs the owner's approval again (D-084), so it is made in the files and re-loaded, and staff editing with an approval step waits for a request; holders of cms.navigation.manage read their own site's rows. (2) The sub-key is an empty string, never null, so the unique key (site, kind, source key, sub-key) is a plain unique index that schema push also builds; MG-019's NULLS NOT DISTINCT gives the same rule. (3) url-inventory.csv rows of type legacy-slug and old-slug, the addresses WordPress itself redirects today, are kind redirect; every other address row is kind url; a form is keyed by the page that holds it. (4) A redirect's link to its row stays the text inventory key, checked by `pnpm inventory:table-check` (every redirect or merge row on its own site has exactly one imported redirect, every imported redirect names a row), not yet a foreign key: that is a change to the redirect table with data on staging, for a later slice. (5) approved_at stays empty: the files carry the approval's id, not its date. (6) TS-015's use of the table at run time is not built here.
refs: F-005, MG-019, MG-015, D-050, D-084, R-064, AC-006, AC-042, TS-015, F-031

### D-093 | decision | DECIDED | Browser checks run in Playwright with axe-core, in the Chrome installed on the PC (accepts DP-025 and DP-026, MPL-2.0 for tests only)
DECIDED | source: this session on the dev-ahmed PC, 2026-10-14, the owner choosing "Browser check tooling", whose description read "Add Playwright and axe-core as dev dependencies to run the real-browser checks marked NOT RUN (AC-011 accessibility, AC-038, AC-045 click, the Arabic fonts). Adding packages is a dependency decision, which this approves." | certainty: high | may be changed by: the owner | 2026-10-14
@playwright/test 1.63.0 (DP-025, Apache-2.0) and @axe-core/playwright 4.13.0 with axe-core 4.13.0 (DP-026, MPL-2.0) are development dependencies, pinned exactly, each the newest release at least 7 days old. MPL-2.0 is accepted for these packages only because they run in tests and never ship in an application image or reach a visitor's browser; any shipped MPL component still needs its own decision. The checks (`pnpm test:browser`, playwright.config.ts, tests/browser/) drive the Chrome already on the PC, so no browser binary is downloaded and pnpm runs no install script. They run against a running site, staging by default, after a deploy; they are not part of `pnpm test` or the local CI until the hosted CI exists (DS-4).
refs: DP-025, DP-026, DPX-1, AC-011, AC-023, AC-038, AC-045, R-023, D-076, F-008, F-019
Addendum, 2026-10-14 (independent review of 187c244): (7) the redirect link check keys a row by site and source key only, because a redirect names its row by the inventory key alone; a row split into sub-rows (none exist today) is not told apart from its siblings by the check until the redirect link becomes a foreign key. (8) The NOT NULL sub-key and the redirect-needs-a-target check exist only in the migration, not in the schema that tests push; the collection's own rule enforces the second in every environment, and both are proved on a scratch database in the verification report.

### D-094 | decision | DECIDED | Testimonials are given by parents with consent; F-015 is built, and consent is recorded on each testimonial as it is entered (answers U-095)
DECIDED | source: the owner, this session on the dev-ahmed PC, 2026-10-15: "U-095: Testimonials are given by parents themselves with consent so they can be published and the feature can be built. We shall record concent for them as we go." | certainty: high on building the feature and on the existing testimonials being consented; medium on the reading below | may be changed by: the owner | 2026-10-15
F-015 is no longer waiting on a decision. Testimonials are given by parents themselves, with their consent, so the existing ones may move at cutover and be published, and none of their addresses redirects for want of consent (the effect U-095 warned of does not arise). Reading taken of "we shall record consent for them as we go": the consent state is a field of every testimonial, filled when the testimonial is entered or imported; a migrated testimonial carries the consent "given by the parent, per the owner, D-094" unless staff record otherwise; publication is refused only when a testimonial has no consent recorded (AC-019 applies), which on this reading never holds back a testimonial the owner says was consented. If the owner meant that publication is never refused for consent, AC-019 is dropped by a new entry, and the field stays as a record only. Withdrawing consent unpublishes the testimonial.
refs: U-095, R-075, AC-019, F-015, F-032, U-005

### D-095 | decision | DECIDED | Privacy, terms and cookie texts are drafted from the new platform as it is built, not migrated as they are (answers U-008 in part)
DECIDED | source: the owner, this session on the dev-ahmed PC, 2026-10-15: "U-008: Since the site is a revamp of the old one we would have to make changes to these texts so draft them up as we go according to the site plan and choices made along the build." | certainty: high | may be changed by: the owner | 2026-10-15
The privacy policy, terms of use and cookie policy are drafted for the new platform, starting from today's texts where they exist, and each is updated as a feature that collects or shares data is built (the enquiry form first, then analytics, then Milestone 2's donations and shop, whose terms are U-049). Each draft names the data actually collected, why, who receives it (including the providers already decided: Google Workspace mail, D-063) and how long it is kept. Not settled by this entry, and still open: who reviews the texts before they reach production, and the retention periods and the law they must meet (U-013). The recommendation stays that the Academy's adviser reviews them before the enquiry form goes live on production. Until then staging keeps its marked placeholder (F-028).
refs: U-008, U-013, U-049, F-035, F-028, F-034, D-063

### D-096 | decision | DECIDED | The 11 Instagram reels on 7 pages become "Watch on Instagram" link cards, not embedded players (answers U-103)
DECIDED | source: the owner, this session on the dev-ahmed PC, 2026-10-15: "U-103: go with the recommended" | certainty: high | may be changed by: the owner | 2026-10-15
Each embedded Instagram reel on the pages with WordPress ids 3898, 4186, 4423, 4731, 4735, 5241 and 5252 (11 in all) becomes a link card: the reel's thumbnail when the owner supplies one, and "Watch on Instagram" linking to the reel. No Meta script or cookie loads on a visitor's page, so the cookie policy (D-095) needs no consent for it. The import turns each reel into such a card, so those 7 items no longer need restructuring by hand; the new site still embeds YouTube and Vimeo only (migration-plan.md section 7.5). A thumbnail of a student follows the image consent rule (U-083, D-089).
refs: U-103, F-032, D-073, D-089, U-083, D-095, reports/dry-run-wordpress-2026-09-26.md, migration-plan.md 7.5

### D-097 | decision | DECIDED | The eight empty old pages redirect to their newer /en/ pages, and nothing is imported from them (answers U-104)
DECIDED | source: the owner, this session on the dev-ahmed PC, 2026-10-15: "U-104: go with the recommended" | certainty: high | may be changed by: the owner | 2026-10-15
The pages with WordPress ids 2440 (/learning/), 2444 (/admissions/), 2471 (/early-learning-centre/), 2473 (/dap-unit-lower-primary/), 2476 (/girls-section/), 2478 (/sdg-action/), 2480 (/extra-curricular-activities-2/) and 2490 (/boys-section/) are not imported; each address gets a 301 redirect to its newer page. 2444 and 2480 are already merges under D-084 with their targets, unchanged. The other six change from keep to redirect in the migration inventory, with approval D-097; their targets are recorded with the inventory change, and any target the owner did not name is confirmed with the owner before the inventory is re-loaded on staging (D-084, A-058).
refs: U-104, D-084, A-058, F-005, F-032, engineering/migration/url-inventory.csv, reports/dry-run-wordpress-2026-09-26.md
