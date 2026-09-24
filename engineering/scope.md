schema: 1
version: 2
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:15Z (no later than: first committed in 9e5d77f; the exact creation time was not recorded, corrected 2026-09-23)
status: approved (D-053, 2026-09-24; version 2 was corrected after the independent review, reports/review-2026-09-23.md)
project: IADP, Iman Academy Digital Platform
kind: web application (public website, staff CMS, later transactions and admissions), one modular monolith; greenfield
tier: T3, because it will hold children's personal and sensitive data (PRD 26), move money (PRD 17, 18, 22) and carries legal duties on retention and guardian access (PRD 14.4, 10.3)
mode: A new project | evidence: repository searched at 9699ebb, 0 source files of the new platform (the root held 5 specification .docx files and the harness); the live WordPress site was audited as the predecessor, D-011
run: attended
based-on: PRD v0.3 (9 August 2026), Open Questions v0.2, Clarification Questions v0.1, reports/audit-2026-09-23.md (anchor 2026-09-23T07:14Z), ux/current-site-audit.md, ux/charter.md, ux/tokens-proposed.md, reports/review-2026-09-23.md, reports/drafting-findings-2026-09-23.md

# Scope: Iman Academy Digital Platform

The status line reads `proposed`: the owner has not yet approved this version. The approval is a D- record naming this version and the F- and AC- ids it covers. Records live in `features/`, `requirements/`, `open-questions/` and `decisions.md`; `features.md` is the index and the dependency graph.

## Interview ledger

This run interviewed no one new; it rests on the owner's written answers and this session's instructions. The owner's earlier answers are the Clarification Questions v0.1 answers, quoted where used and recorded as D-001 to D-009.

| Row | Date | Question, short | The owner's words, verbatim | Status | Filed under |
| --- | --- | --- | --- | --- | --- |
| 1 | 2026-09-23 | The task | "We need to migrate thiss site to a custom development away from WordPress. I want to primarily use /eng-scope skill and /eng-architect skill to run through the PRD and the website once again and fully rescope the migration work. The PRDs may carry additional scope that what you may find in the production website." | DECIDED | product decisions, D-011 |
| 2 | 2026-09-23 | Greenfield | "This is as of now a greenfield development." | DECIDED | constraints, D-011 |
| 3 | 2026-09-23 | Project map | "from day one now, let us build a Obsidian style mind map or project map that tracks all the file connectiosn and changes, this is a core requirement." | DECIDED | functional, D-010, F-001 |
| 4 | 2026-09-23 | Attribution | "within our projects we do not give attribution to Ai Tools or inference, the attribution is always to the developer. The Ai tool can be mentioned as asissted by." | DECIDED | constraints, D-012 |
| 5 | 2026-09-23 | File headers | "All the files that are created upto now, can be edited to carry the attribution, always with a date and time and version." | DECIDED | constraints, D-013 |
| 6 | 2026-09-23 | A new PRD | "create a most updated PRD similar to the v0.03 in the root folder version 1.0 with your audit and review of the website using the engieering workflow." | DECIDED | product decisions, WF-001 |

## 1. Project purpose

Replace the WordPress website of Iman Academy with an institution-owned platform the Academy can run and change without WordPress: a fast, accessible public website and a governed staff CMS first, then online giving and a small shop, then digital admissions and enrolment.
INTENDED, ASSUMED (owner-documented) | source: PRD 2, PRD 3.1 | certainty: high | may be changed by: the owner | 2026-08-09

## 2. Target users

| User | Who | Needs | Reaches the product | Status |
| --- | --- | --- | --- | --- |
| Prospective parent | Families choosing a school | Programmes, admissions steps, a way to ask | Search, social links, word of mouth | ASSUMED (PRD 5) |
| Public visitor and community | Alumni, supporters, the public | News, events, stories, ways to support | Search, links | ASSUMED (PRD 5) |
| Content contributor, reviewer, publisher | Academy staff | Draft, review and publish safely | Staff sign-in | ASSUMED (PRD 5) |
| System administrator | Today the owner (Clarification A3) | Roles, configuration, releases | Staff sign-in with MFA | DECIDED (A3) |
| Trust staff | Iman Academy Trust | Their own site section and funds | Staff sign-in | ASSUMED (PRD 5, 19) |
| Donor, buyer (Milestone 2) | Supporters, parents | Give or buy with confidence | Public site | ASSUMED (PRD 17, 18) |
| Applicant parent and guardians (Milestone 3) | Families applying | Apply once for several children, track status | Applicant account | ASSUMED (PRD 5, 11, 12) |
| Admissions reviewer, assessor, approver (Milestone 3) | Admissions staff | Review, assess, decide | Staff sign-in | ASSUMED (PRD 5, 15) |
| Stakeholder: the owner | Azim, product owner | Decides policy and scope | This scope | DECIDED (D-001) |
| Stakeholder: developer | Ahmed Azim | Builds on branch dev-ahmed | Repository | DECIDED (sync-dev skill) |

## 3. User problems

| User | Problem | How they cope today | Evidence |
| --- | --- | --- | --- |
| Prospective parent | Admissions and programmes sit two clicks inside "Explore"; every menu link redirects once | Navigate the builder menu | OBSERVED, ux audit 2.6 |
| Prospective parent | Applying means a PDF form and office follow-up | Download Iman-Academy-App-Form.pdf | OBSERVED, audit 5.2; PRD 3.2 |
| Every visitor | Demo text from another school in the footer, 43 to 48 h1 headings per page, 204 of 216 images described as "Image" | Nothing | OBSERVED, audit 5.4, ux audit 5 and 6 |
| Staff | No review before publishing, no roles, builder pages hard to edit | Ad hoc edits | ASSUMED (PRD 9.2, Clarification B3) |
| Donor | A "Donate" button labelled "read more..." and no online payment | Bank or in-person giving | OBSERVED, ux audit 2.5; audit 5.5 |
| The Academy | Content governed by one person's WordPress access; no measurement | Manual | ASSUMED (PRD 3.2) |

## 4. Desired outcomes

The owner's success measures, PRD 32, each a measure and never a requirement on its own: migration completeness (every approved URL dispositioned, no material content lost); public pages materially faster than the WordPress baseline (R-022, baseline in audit section 8); staff publish routine updates without a developer; content follows configured workflows; later, digital multi-child applications with fewer repeated fields, fewer incomplete applications, queue clarity for admissions staff, confirmed online giving, shop orders paid and fulfilled without a separate platform; deployment, configuration and rollback documented for the designated administrator. Numeric targets other than R-022 are UNKNOWN; eng-feedback will not invent them.

## 5. Product boundaries

Inside: the public website on iman.academy and later trust.iman.academy; the staff CMS and configuration; staff, and later applicant and guardian, identity; fundraising, shop and admission-fee payments through one payment interface; admissions and enrolment up to the enrolment transition.
At the edge: Google Workspace (sign-in, Shared Drives for private files, Calendar), a public media store and CDN, an email provider, a payment gateway, search-console tooling, the WordPress site until cutover.
Outside: the separate operations application (R-007, D-006), reached by one link (F-033).

## 6. MVP definition

- Version 1 is Milestone 1 (D-005): the site on which WordPress can be retired.
- Primary journey: J1, a prospective parent discovers the Academy and sends an enquiry. Also on the Version 1 path: J2, staff publish through the workflow; J3, cutover with no lost URL.
- Thin slice chosen: M0 foundations, then one page type end to end (block page, workflow, publish, staging deploy), then the rest of Milestone 1 (section 24). Reason: the stack is new to the project and the riskiest unknowns (Payload workflow, MFA, deployment) are proved first.
- MVP features: 33, namely F-001 to F-006, F-008 to F-028, F-030 to F-033, F-035 and F-036 (features.md). Each traces to a step of J1, J2 or J3, or to a critical constraint (R-009 project map, R-010 data protection, R-027 security, R-044 no lost URL, R-046 governed publishing, R-047 image consent).
- MVP test result: F-029 search and F-034 analytics do not trace to a journey step; both wait for the owner (U-022), with analytics recommended at cutover so R-022 has field data. F-037 Trust capability is structural and waits for U-052 and U-051. F-007 gateway selection runs in Milestone 0 but serves Milestone 2.

## 7. Explicitly out of scope

| Item | Reason |
| --- | --- |
| School fee tracking, HR, payroll, receivables, expenses, banking, accounting, statutory accounting | D-006, PRD 4.2 |
| Broader student and parent operational portals of the operations application | D-006, PRD 4.2; F-080 asks only what this platform might expose |
| A learning-management system | PRD 4.2 |
| Replacing the operations application with website modules | PRD 4.2 |
| Public languages other than English and Arabic | D-008 |
| Porting page-builder markup or shortcodes | PRD 28.1, wordpress-migration rule |
| Any write to the live WordPress site | R-013 |

## 8. Post-MVP requirements

Required after MVP: Milestone 2, F-038 to F-041, F-044 to F-049, F-053 to F-055, F-086 and F-087 (features/m2.md); Milestone 3, F-056 to F-077, F-083 and F-085 (features/m3.md); and F-007. Each record carries its deferral type and revisit trigger.

## 9. Future possibilities and structural deferrals

Important future capability: F-078, F-079. Optional or speculative: F-050, F-051, F-052, F-081, F-082. Unknown or requires decision: F-029, F-034, F-037, F-042, F-043, F-080, F-084.

Structural deferrals ("do not build, do not preclude"): 31 features carry `structural: yes` (features.md), and architecture.md section 16 records how each is kept possible (31 of 31). eng-architect must keep each possible from Milestone 1. Grouped by what Milestone 1 must get right:

| Theme | What Milestone 1 must not preclude | Features that need it |
| --- | --- | --- |
| Identity | One identity model for staff, applicants, guardians and possibly students; standards-based sign-in that can federate later; child records within households | F-021, F-056, F-058, F-071, F-078, F-080 |
| Authorisation | Role plus site plus record relationship plus information category, with separation of duties; compartments for Trust, shop, fundraising, admissions, medical, proof of income, guardian restrictions | F-022, F-037, F-057, F-060 |
| Configuration | Typed values with effective dates and scope dimensions (site, academic year, grade, class, gender grouping) | F-023, F-059, F-063, F-068 (D-036) |
| Workflow | One configurable state and transition capability with N approvals and role-bound transitions, shared by editorial, money-content approval and admissions, with an external status mapping | F-024, F-064, F-067, F-069 |
| Audit | Append-only events for money, decisions, waivers and restrictions that survive retention deletion and hold no sensitive values | F-027, F-074 |
| Files | A file-reference model with versions, sensitivity, category, end date, storage zones (public media; a private money zone from Milestone 2; private admissions and Trust zones in Milestone 3) and server-authorised download | F-018, F-020, F-042, F-051, F-060, F-061 (D-035) |
| Money | Minor units with a currency code everywhere; a legal entity on every money record, template, receipt and sender, separate from the site; one payment interface with an append-only payment-event ledger serving donations, orders and admission fees | F-038, F-039, F-040, F-041, F-046, F-063, F-082, F-087 (D-037) |
| Site | A site dimension on content, navigation, roles, funds, templates, receipts and senders | F-009, F-037, F-044 |
| Notifications | Versioned templates per module and site, channels behind one interface | F-026, F-055, F-079 |
| Analytics | Events defined without personal fields | F-034, R-028 |
| Client | An authenticated shell that can become a PWA without caching personal data | F-075 |
| Consent | Gallery images linked to a versioned consent record | F-016, F-072 |
| Commerce | A publication record can link to a sellable product and a protected download | F-045, F-051 |
| Privacy | Every personal field classed so it can be found, exported or erased | F-084 |
| Commerce | A publication record can link to a sellable product and a protected download | F-045, F-051 |
| Privacy | Every personal field classed so it can be found, exported or erased | F-084 |

## 10. Functional requirements

R-060 to R-097 (requirements/m0-m1.md), and the functional records of requirements/m2-requirements.md and requirements/m3-requirements.md. Totals: 285 R- records across the files (276 before the review, plus R-298 to R-306).

## 11. Non-functional requirements

R-020 to R-030 and R-298 to R-300 (requirements/cross-cutting.md), plus 5 in Milestone 2 and 4 in Milestone 3: 23 in all. R-298 (account recovery), R-299 (incident response and emergency maintenance) and R-300 (visual acceptance) were added after the review. Owner levels still missing: RTO and RPO (U-011), the availability period (U-012), the current volume (U-014). Each is UNKNOWN until the owner answers, and each blocks only what its U- names.

## 12. Business rules

41 business-rule records: 10 in Milestone 2, 31 in Milestone 3 (most from the owner's Clarification answers, quoted). Version 1 has no business rule beyond the constraints and the workflow defaults, which are configuration (A-004, A-005).

## 12a. Never-events

42 never-events: 10 cross-cutting (R-040 to R-048 and R-306), 17 in Milestone 2, 15 in Milestone 3. Each is written so a test can detect it.

## 12b. Constraints

60 constraint records: 13 cross-cutting, 26 in Milestone 2, 21 in Milestone 3. The regulatory ones are UNKNOWN until the owner names the obligation (R-010, R-011; U-013, U-056, U-074). At T3 this keeps the SCOPE gate closed for any milestone that collects the affected data, unless the owner records a D- waiver. Milestone 1 collects enquiry and staff data, so U-013 must be answered before Milestone 1 goes to production, not before it is built.

## 12c. Failure expectations

15 records: 5 cross-cutting (R-050 to R-054), 4 in Milestone 2, 6 in Milestone 3.

## 13. User journeys

Critical tags feed the OBSERVABILITY gate.

J1, primary, critical: prospective parent discovers the Academy and enquires. J1.1 arrives from search or a link (F-030, F-009); J1.2 reads programmes and stories (F-011, F-012, F-010, F-019); J1.3 reads admissions steps and documents (F-018); J1.4 submits the enquiry and gets a confirmation, and staff receive it (F-028, F-026). Edge cases: bot flood (AC-039), mail provider down (R-054).
J2, critical: staff publish through the workflow. J2.1 sign in (F-021); J2.2 draft and submit (F-010, F-024); J2.3 review, return or approve (F-024, F-026); J2.4 publish now or on schedule (F-025). Edge case: reviewer and publisher separated (AC-028).
J3, critical: cutover. J3.1 inventory and dispositions (F-005); J3.2 import (F-032); J3.3 redirects (F-031); J3.4 acceptance and DNS switch by the owner (F-036); J3.5 post-cutover checks (AC-049).
J-DON, critical (Milestone 2): donor chooses a fund, pays, receives an acknowledgement (features/m2.md, F-040).
J-SHOP, critical (Milestone 2): buyer orders, pays, receives the order (F-046).
J-ADM and J-ADMSTAFF, critical (Milestone 3): the applicant journey of PRD 11.1 and the staff review journey (features/m3.md, section "Journeys used in the records").

## 14. Feature inventory

87 features, 87 classed, 0 unclassed (features.md). MVP or Version 1: 33. Required after MVP: 40. Unknown or requires decision: 7. Optional or speculative: 5. Important future capability: 2. Critical: 55. Structural: 31. F-083 to F-087 were added after the review (reports/drafting-findings-2026-09-23.md).

## 15. Feature dependencies

87 nodes, 87 placed in 14 layers, 0 cycles (features.md, Dependency graph). Layers 0 to 10 hold every Version 1 feature; cutover (F-036) sits in layer 10 after all of them. Cross-domain edges: the operations application, the payment provider and merchant account holder, Google Workspace, and the Academy and Trust boundary (features.md).

## 16. Decision dependencies

Blocking decisions by milestone gate, from open-questions/. Every Milestone 1 blocker is listed here, wherever its record lives.
- Before Milestone 1 build of a specific feature: U-001 (WordPress export, F-032), U-006 (menu, F-009), U-009 (email provider, F-026), U-018 (hosting, F-003), U-019 (font and icon licences, F-008 and F-019), U-025 (tokens, F-008), U-073 (Google API authorisation, Google sign-in in F-021; in open-questions/m3.md), U-083 (gallery consent rule, F-016; in open-questions/m3.md), U-095 (testimonial consent rule, F-015), U-051 and U-052 (Trust, F-037; in open-questions/m2.md).
- Before Milestone 1 production: U-002, U-003, U-005, U-007, U-008, U-011, U-013.
- Before the gateway decision and Milestone 2 build: U-026 (PAY1), U-027 (PAY2), U-032 (FUN1) and the others marked so in open-questions/m2.md.
- Before Milestone 3 build: the admissions rules ADM1 to ADM12 and the items marked so in open-questions/m3.md; the owner deferred these to Milestone 3 start (Open Questions v0.2 section 7).

## 17. Data dependencies

WordPress content, media and redirects from the export (U-001), owned by the Academy. The migration inventory (engineering/migration/, OBSERVED 2026-09-23). Brand values from the current site (ux/current-site-audit.md). Later: fund and entity definitions (U-032), product catalogue (U-039), admissions forms and policies (U-061 onwards).

## 18. External dependencies

Needs, not designs: a GitHub repository (exists); two VPS hosts and an Academy-owned hosting account (U-018); DNS access at cutover (U-002); Google Workspace API authorisation for staff sign-in and later Drive and Calendar (U-073); an email sending service (U-009); a public media store and CDN (F-006); a payment gateway and merchant account (F-007); search-console access (F-030).

## 19. Assumptions

A-001 to A-009 and A-040 to A-043 (decisions.md), A-010 to A-027 (open-questions/m2.md), A-028 to A-039 (open-questions/m3.md): 43, each reversible with a revisit trigger.

## 20. Risks

| Risk | Likelihood | Impact | Touches | Critical | Response |
| --- | --- | --- | --- | --- | --- |
| Personal data collected before the obligations are known | medium | high | R-010, F-028 | yes | decide: U-013 before production |
| One VPS cannot meet 99.9 percent without fast restore | medium | medium | R-020, F-003 | yes | decide: U-011, U-012; architecture records the risk |
| Payload has no built-in MFA or multi-stage workflow (verified against Payload 3.85 documentation this session) | certain | medium | F-021, F-024 | yes | reduce: architecture decisions |
| Late WordPress export access | medium | high | F-032, F-036 | yes | decide: U-001 now |
| Brand drift from token changes | low | medium | F-008 | no | decide: U-025 |
| Scope drift toward the operations application (fees, student records) | medium | high | R-007 | yes | reduce: review findings route to eng-scope |
| Cutover during a peak period | low | high | F-036 | yes | decide: U-021 |
| Milestone files above 400 lines slow reading | certain | low | features/m2.md, m3.md, requirements/m2-*, m3-* | no | accept for now; eng-sync splits by area when they next change |

## 21. Unknowns

100 U- items: 27 for Milestones 0 and 1 (12 blocking), 37 for Milestone 2, 36 for Milestone 3 (open-questions/). U-095 to U-100 were added after the review. Blocking first in each file.

## 22. Open decisions

Asked now, at most three, the ones that block Milestone 1 work soonest:
1. U-001: WordPress administrator access and a full export in Milestone 0. Recommendation: yes, stored outside the repository.
2. U-006: keep the four-section menu and add a visible Admissions call to action. Recommendation: yes.
3. U-013: name the adviser who will state the data-protection obligations for the whole platform. Recommendation: ask once, now.
The rest wait in open-questions/, each with its recommendation.

## 23. Acceptance criteria

190 criteria: AC-001 to AC-051 (requirements/m0-m1.md), AC-052 to AC-111 (requirements/m2-acceptance.md), AC-112 to AC-181 (requirements/m3-acceptance.md), and AC-182 to AC-190 added after the review (in the file of their milestone, and requirements/cross-cutting.md). Every one of the 87 features has at least one criterion except F-078 to F-082, which are deferred with no scope yet. Validity: the 51 Version 1 criteria were written in Given, When, Then form with an observable outcome; the 130 Milestone 2 and 3 criteria passed their drafting checks (every criterion names a defined requirement, every feature has one) and were checked by the independent review of this run (reports/review-2026-09-23.md), which found 40 of them wrongly marked DECIDED; they are now ASSUMED until the scope approval. A criterion that depends on an open U- says so in its record.

## 24. Recommended build strategy

Recommended: risk-first thin slice, then domain by domain within Milestone 1. Reason: the stack is fixed but unproven here, and three things could force a redesign if found late: Payload's workflow and access control for configurable multi-review publishing, MFA and Google sign-in on Payload, and the Hostinger deployment with scheduled jobs. A thin slice proves all three before content types multiply. Runner-up: integration-first on the WordPress export, better if U-001 is answered early and the import proves harder than the platform.

Milestone 2 release condition (drafting finding G-18): online donations (F-040) go live only together with acknowledgements and receipts (F-041).

Milestone 2 release condition (drafting finding G-18): online donations (F-040) go live only together with acknowledgements and receipts (F-041).

Ordered slices (each feature in exactly one slice):
- S0 foundations: F-001 (done), F-002, F-003, F-004, F-005, F-006; F-007 in parallel for Milestone 2. Shared: none.
- S1 thin slice: F-008 (tokens and a minimal component set), F-010, F-021, F-022, F-024 (one review), deployed to staging. Shared: the role model, the workflow capability.
- S2 governance: F-023, F-025, F-026, F-027, completing F-022 and F-024. Shared: the audit event model.
- S3 content types: F-011 to F-020 and F-009. Shared: the block library, the media model, the consent reference.
- S4 migration and public readiness: F-028, F-030, F-031, F-032, F-033, F-035; F-029 and F-034 if U-022 says so. Shared: the redirect map, the inventory.
- S5 cutover: F-036 (and F-037 if U-052 says so).
Then Milestone 2 and Milestone 3 by their own graphs. The owner chooses the strategy (U-023) and may reorder slices.

## 25. Current project status

Nothing of the platform is built except F-001, the project map (Implemented, awaiting verification). Mode A, evidence: the repository at 9699ebb held 0 application source files.

## 26. Intended versus as-built gap

Mode A: not applicable to the new platform. The predecessor site's findings that changed this scope, from the audits of 2026-09-23:
- The site already has a half-finished `/en/explore`, `/en/student-life`, `/en/news-and-stories`, `/en/support-us` structure beside 30 flat legacy pages, with duplicate pairs (U-005).
- Every menu link is a legacy slug that redirects to the `/en/` path. These redirects are not yet in the inventory; F-005 adds them from the WordPress export (U-001). Until then the redirect map is incomplete.
- Live quality defects not to carry over: theme demo text, 38 hidden keyword links, one h1 rule broken on every page, generic alt text, a mislabelled Donate control (U-005, R-068).
- PRD capabilities with no counterpart today, and so new scope: Arabic markup (16 of 115 pages carry Arabic text with no language markup), staff roles and workflow, search, analytics, online payments, shop, the Trust subdomain (does not resolve), logins, the operations link.
- Things the site has that the PRD did not name: the tabbed mobile menu (keep), the donation pop-up (U-016), a Quranic font (U-019), an old domain in WordPress history (U-017).
- C-005: the audit report's Arabic row contradicts its own inventory; the inventory is right.

## 27. Recommended next engineering action

The owner reviews this scope (version 2, corrected after the independent review) and answers U-001, U-006 and U-013. Then eng-architect's proposed architecture (architecture.md, drafted in this run at the owner's request, D-011) is reviewed with it, and on approval of both, Milestone 0 starts with eng-devsecops (F-002, F-003) and eng-develop (the thin slice).
