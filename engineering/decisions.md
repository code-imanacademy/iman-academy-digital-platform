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

### D-053 | decision | DECIDED | Website email is sent through the Academy's Google Workspace (answers U-009)
DECIDED | source: the owner, 2026-09-24: "U-009- our email provide is google (gmail)" | certainty: high | may be changed by: the owner | 2026-09-24
The platform's automated mail (set-password links, form notifications) is sent through the Academy's Google Workspace, not a transactional email service. This overrides U-009's recommendation. The sending mailbox and the method (the Workspace SMTP relay, or SMTP with an app password on a dedicated mailbox) are set in F-026. The mail uses the Payload SMTP adapter (DP-032, DP-033). Accepted limits: Workspace daily sending caps, and weaker bounce handling than a transactional service. Local development still captures mail in a local mail catcher and delivers nothing (environments.md section 1).
refs: U-009, F-026, DP-032, DP-033, U-007

### D-054 | decision | DECIDED | No VPS until the platform is ready for public production; staging runs on the two developer PCs over the office LAN (answers U-018 for now)
DECIDED | source: the owner, 2026-09-24: "U-018- I have not allocated a vPS for this purpose as yet. I did mention that we will stage and deploy locally on both developers PCs and run the deployment we will also maintain our individual DBs, but the DBs should be fully synced similar to the code. We are both operating on the same Wireless LAN, dev-Ahmeds PC has a static private IP, I can also issue a static Private IP for my PC on this LAN. we will get a VPS when we are confident the development is worthy of production deployment in the public, this matter is settled, so do not probe this again and again." and "why I mentioned about the LAn setup is to sync DBs in the LAN itself, not having to gothrough the internet." | certainty: high | may be changed by: the owner | 2026-09-24
Settled: do not ask about the VPS again. No VPS is bought until the owner judges the platform ready for public production. Until then, staging and deployment rehearsal run on both developer PCs (Ahmed Azim's PC and the owner's PC), each with its own database, and the databases are kept in sync the way the code is. The sync runs over the shared office wireless LAN between the two PCs' static private addresses, never over the internet. The staging data rules of D-044 apply to any PC acting as staging. How the databases are synced is a design question for eng-devsecops and eng-data within this decision, not a reason to reopen it. Refines D-043.
refs: U-018, D-043, D-044, F-003, R-041

### D-055 | decision | DECIDED | The main staging database lives on Ahmed Azim's PC; the owner's PC copies it one way over the LAN (refines D-054)
DECIDED | source: the owner, 2026-09-24: "you can keep the main DB on Ahmed's PC and I can do one way read and update mine." Context from the same message: "VPS5, has small application of IMAN.ACDEMY running at apps.iman.academy, the original iman.academy is not on a VPS, it is a WordPress hosting, so we cant host our custom development on the WordPress hosting." | certainty: high | may be changed by: the owner | 2026-09-24
Ahmed Azim's PC, at its static private address, holds the one writable staging database. The owner's PC reads from it over the office LAN and refreshes its own database from it; nothing flows back. A refresh replaces the owner's copy, so work that must survive lives in code, migrations or seed scripts in git, never only in the owner's database. The schema travels through committed migrations, exactly as code does. The database is reachable only from the owner's PC address, through a read-only role. Media files referenced by the database are copied the same way. The existing VPS5 (apps.iman.academy) is not used for this project, and the WordPress hosting cannot host the new platform.
refs: D-054, D-043, D-044, R-041

### D-056 | decision | DECIDED | The WordPress import takes content and images only; SEO, slider and gallery plugin data and WordPress users are not imported
DECIDED | source: the owner, 2026-09-24: "we will not use this SEO, we will be building our own custom SEO, GEO AEO..., The sliders and NextGEN Gallery also we will develop our own custom implementation. you will only need the images, and if we need new images we will provide it." and "The user accounts already in WP users is just admin related users, this is applicable for Admin panel of the site" | certainty: high | may be changed by: the owner | 2026-09-24
Not imported: the Yoast and All in One SEO tables, the Revolution Slider and LayerSlider tables, the NextGEN Gallery tables, the Wordfence tables and the WordPress user accounts. The platform builds its own SEO, generative-engine optimisation (GEO) and answer-engine optimisation (AEO), its own slider and its own galleries; eng-scope turns GEO and AEO into requirements, since the current requirements cover SEO fields, the sitemap and canonical URLs only. Imported: pages, posts, categories and tags, and the images, including the ones the plugins keep outside the dated uploads folders (in the 2026-09-24 export: 95 in wp-content/gallery, 51 in wp-content/gallery-old, 325 in wp-content/uploads/revslider). Images in theme and plugin folders are interface assets, not content. The owner supplies any new images. Unchanged by this decision: every current URL still gets a disposition and the redirect map is still tested before cutover (wordpress-migration.md), because search ranking follows the URLs, not the plugin data. The image consent rules for students (U-083, migration-plan section 7.7) still apply. No WordPress password hash reaches the new platform; staff accounts are created fresh.
refs: U-001, F-032, F-005, U-083, migration-plan.md

### D-057 | decision | DECIDED (direction) | Website administrators are kept in a separate table from community accounts (amends D-017's single identity table)
DECIDED | source: the owner, 2026-09-24: "we should have different category of users, such as STAFF, PARENTS, STUDENT, ALUMNI, VOLUNTEERS, If we could maintain a different table for admin users it will be better, this will also include those maintaining the website like contributors, authorsand so on." | certainty: high for the direction; the design is open | may be changed by: the owner | 2026-09-24
Two kinds of account, in separate tables. Admin users are the people who run the website and its admin panel: administrators, editors, authors, contributors and the Trust's content managers. Community accounts are staff, parents, students, alumni and volunteers; a person may belong to more than one category (a teacher who is also a parent). A community account can never reach the admin panel. This amends the consequence of D-017 ("one identity table for staff now and applicants later"). eng-architect records how Better Auth and Payload carry two account tables, proved in the slice S1 spike (A-040). eng-scope records what each community category may do and in which milestone: today only applicant and guardian accounts are scoped (Milestone 3), student accounts depend on U-069, and alumni and volunteers appear only as public visitors (scope.md, stakeholder table). Student accounts hold children's data and fall under U-074 and platform-guardrails.md.
refs: D-017, D-034, A-040, F-021, F-056, F-080, U-069, U-074

### D-058 | decision | DECIDED | U-001 answered by the owner's export; Ahmed Azim's PC receives a cleaned import package, not access to the raw backup
DECIDED | source: the owner, 2026-09-24, provided the export (the site archive, the whole-account archive and the database dump) and said: "when he needs to import data from the website backup, he should be able to reach my pc and do it. if it is a overhead, I can copy and keep movve the data to his PC, whichever is better. you decide." The choice below is the orchestrator's, under that delegation. | certainty: high | may be changed by: the owner | 2026-09-24
U-001 is answered: the database export and the uploads came from the owner's download of 2026-09-24; administrator access to the live site is not needed. The raw export stays on the owner's PC in `D:\IMAN ACADEMY\WordPress export 2026-09-24\`, outside every repository. Ahmed Azim receives a cleaned import package, copied once to his PC and replaced at each refresh: the content tables only (posts, their builder and media data, categories, tags, menus, a few structural settings), with no user accounts, password hashes, form entries, mail settings, organiser contact details or plugin keys; and the images D-056 names. Reasons: the import is run many times while it is built, and a 4.4 GB archive read over Wi-Fi each time is slow; a share on the owner's PC would open a second inbound service and would work only while that PC is on; and D-044 lets staging hold public content only, so the raw dump must not reach the staging PC. The package is built through eng-data and checked for personal data before it leaves the owner's PC. At the content freeze, a fresh export produces a fresh package.
refs: U-001, D-044, D-055, D-056, R-041, F-032, reports/audit-wordpress-export-2026-09-24.md

### D-059 | decision | DECIDED | Community sections in sub-folders, every change approved by staff, built in Milestone 2 or 3
DECIDED | source: the owner, 2026-09-24: "be able to maintain their profiles, also they could maintain their section of the website, for example. Students could maintain a grade level section of the website. Alumni can maintain their section. We have MFA (Mothers for Iman Academy) and FFA (Fathers for Iman Academy). also those attached to Trust. all these will be different communities. we could build all these as a sub-domain or sub-folder, suggest your best recommendation." Then, answering the three questions put to them: "the communities can have subfolders, 1/ YES, 2/ let's build an approval flow, always there should one or more staff to approve. 3/ I owuld push this to Milestonne 2 or 3." | certainty: high; the milestone is M2 or M3, to be fixed when that milestone is scoped | may be changed by: the owner | 2026-09-24
Communities: each grade level (students), alumni, Mothers for Iman Academy (MFA), Fathers for Iman Academy (FFA), and the Trust's supporters. Each has its own section, which its own people help maintain, and each member maintains a profile. Builds on D-057.
- Addresses: sub-folders on the main site (for example `/community/alumni`, `/community/mfa`, `/community/ffa`, `/community/grade-6`); the Trust's community sits under trust.iman.academy, as the Trust already has its own site.
- Approval: nothing a community member or section editor writes is published until one or more staff approve it; there is no direct publishing, for adults or students. How many approvals a section needs is configuration, not code (platform-guardrails.md), and the approvers are staff roles, never named people. Profiles are edited by their owner; what a profile shows publicly also goes through this rule when it appears in a public section.
- Timing: not in Milestone 1. Built in Milestone 2 or 3; eng-scope proposes which when it scopes Milestone 2, noting that parent accounts arrive with admissions in Milestone 3.
Student contributions involve children's data and images and fall under U-074, U-083 and platform-guardrails.md.
refs: D-057, D-017, U-069, U-074, U-083, F-080
