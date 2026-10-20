schema: 1
version: 2
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:42Z
status: proposed
based-on: features/m0-foundations.md@1, features/m1-site-and-content.md@1, features/m1-platform-and-cutover.md@1, features/m2.md@1, features/m3.md@1, features/m4-later.md@1, features/cross-cutting.md@1
writer: eng-scope (INTENDED facet; the AS-BUILT facet is empty: nothing is built except F-001)

# Feature inventory and dependency graph

The index of every feature, and the ordered DEPENDENCY_GRAPH (feature to feature, never packages). Records live in the files under features/. This file is generated from them by the scope writer's index script, so edit the records, not this table. 87 features, 87 classed, 0 unclassed.

## Inventory

| F- | Name | Milestone | Class | State | Hold | Critical | Structural | Domains touched | Record |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| F-001 | Project map | M0 | MVP or Version 1 (platform) | Verified (2026-10-05, reports/verification-2026-10-05.md; AC-001 reworded to the map as built, D-091) | none | no | n/a | none | [m0-foundations.md](features/m0-foundations.md) |
| F-002 | Repository, local development and continuous integration | M0 | MVP or Version 1 (platform) | Verified (2026-10-03, reports/verification-2026-10-03.md; the GitHub Actions part of AC-002 waits for DS-4) | none | yes | n/a | data, delivery, dependency | [m0-foundations.md](features/m0-foundations.md) |
| F-003 | Staging and production environments, deployment and rollback | M0 | MVP or Version 1 (platform) | In progress (staging on the dev-ahmed PC, D-074, D-075) | none | yes | n/a | data, delivery, dependency, observability | [m0-foundations.md](features/m0-foundations.md) |
| F-004 | Backups and restore | M0 | MVP or Version 1 (platform) | Proposed | none | yes | n/a | data, delivery, observability | [m0-foundations.md](features/m0-foundations.md) |
| F-005 | Migration inventory and disposition register | M0 | MVP or Version 1 | Slices A and B built; AC-006 passes (2026-09-30: 1,044 of 1,044 rows; media 863 of 863); the inventory table MG-019 on staging (2026-10-14, 03bb040, A-058; reports/verification-2026-10-14.md section 1: 1,047 of 1,047 rows loaded, `pnpm inventory:table-check` PASS, 112 of 112 redirect rows linked) | none (U-005 answered by D-084) | yes | n/a | data | [m0-foundations.md](features/m0-foundations.md) |
| F-006 | Public media storage and CDN | M0 | MVP or Version 1 (platform) | Deferred to before cutover (D-088, 2026-10-01; options in reports/media-cdn-options-2026-10-01.md) | none | no | n/a | data, delivery, dependency | [m0-foundations.md](features/m0-foundations.md) |
| F-007 | Payment gateway selection | M0 | Required after MVP (Milestone 0 work that serves Milestone 2) | Proposed | Needs Decision (U-026, U-027) | yes | no | data, delivery, dependency | [m0-foundations.md](features/m0-foundations.md) |
| F-008 | Design system: tokens and Academy components | M1 | MVP or Version 1 | In progress (tokens and S1 components built 2026-09-24; AC-011 PASS on staging in Chrome at desktop and phone width, 2026-10-14, reports/verification-2026-10-14.md section 2, D-076; AC-009, the owner's brand check, still to run) | Needs Decision (U-006 for the navigation contract only) | no | n/a | dependency | [m1-site-and-content.md](features/m1-site-and-content.md) |
| F-009 | Site shell: navigation, footer, global settings and banners | M1 | MVP or Version 1 | Verified on staging (2026-09-28, reports/verification-2026-09-28.md; menu design changes deferred) | none (U-006 answered by D-057) | yes | n/a | data | [m1-site-and-content.md](features/m1-site-and-content.md) |
| F-010 | Pages built from structured blocks | M1 | MVP or Version 1 | Verified (2026-09-26) | none | no | n/a | data | [m1-site-and-content.md](features/m1-site-and-content.md) |
| F-011 | Programmes | M1 | MVP or Version 1 | On staging (2026-10-06, db2c081, A-052; reports/verification-2026-10-06.md section 3: AC-015 PASS on a synthetic programme; the four imported programme pages are programme drafts waiting for their facts in the content review) | none | no | n/a | data, observability | [m1-site-and-content.md](features/m1-site-and-content.md) |
| F-012 | News and stories | M1 | MVP or Version 1 | Verified on staging (2026-09-28; AC-016 waits for F-031 and F-032) | none | no | n/a | data | [m1-site-and-content.md](features/m1-site-and-content.md) |
| F-013 | Events | M1 | MVP or Version 1 | On staging (2026-10-06, 2ea3ccf, A-055; reports/verification-2026-10-06.md section 5: AC-017 PASS) | none | no | n/a | data | [m1-site-and-content.md](features/m1-site-and-content.md) |
| F-014 | People profiles | M1 | MVP or Version 1 | On staging (2026-10-06, db2c081, A-053; reports/verification-2026-10-06.md section 3: AC-018 PASS; no profile pages yet, SCR-020 proposed; profiles are entered by hand from the imported Our Educators and Board of Directors drafts) | none | no | n/a | data | [m1-site-and-content.md](features/m1-site-and-content.md) |
| F-015 | Testimonials with consent state | M1 | MVP or Version 1 | On staging (2026-10-15, d7155bc, A-059; reports/verification-2026-10-15.md section 2: AC-019 PASS on synthetic testimonials; the real ones are entered by staff from the imported draft) | none (U-095 answered by D-094) | yes | n/a | data | [m1-site-and-content.md](features/m1-site-and-content.md) |
| F-016 | Galleries with photo-consent metadata | M1 | MVP or Version 1 | On staging with assumed consent (2026-10-20, 5be54c9, A-062, A-066: the gallery block and the five imported albums exist as drafts; images count as ready on staging only; reports/verification-2026-10-20.md item 4) | Needs Decision for production (U-083) | yes | n/a | data | [m1-site-and-content.md](features/m1-site-and-content.md) |
| F-017 | Publications catalogue | M1 | MVP or Version 1 | On staging (2026-10-06, 53cdf41, A-056; reports/verification-2026-10-06.md section 6: AC-021 PASS) | none | no | n/a | data | [m1-site-and-content.md](features/m1-site-and-content.md) |
| F-018 | Documents and downloads library | M1 | MVP or Version 1 | On staging (2026-10-06, 7098613, A-054; reports/verification-2026-10-06.md section 4: AC-022 PASS; the PDF application form waits for U-005 before it is uploaded) | none | no | n/a | data | [m1-site-and-content.md](features/m1-site-and-content.md) |
| F-019 | Arabic and right-to-left content | M1 | MVP or Version 1 | On staging (2026-10-06, 8940c77, A-057; reports/verification-2026-10-06.md section 7: AC-023 PASS; Qur'anic text waits for a qualified reviewer before production, D-059; the browser half PASS in Chrome 2026-10-14, reports/verification-2026-10-14.md section 2) | none | no | n/a | dependency | [m1-site-and-content.md](features/m1-site-and-content.md) |
| F-020 | Media library | M1 | MVP or Version 1 | Verified on staging (2026-10-01, reports/verification-2026-10-01.md, D-086 proposed); WebP copies since 2026-10-01 (D-087); the CDN waits for F-006 (options: reports/media-cdn-options-2026-10-01.md) | none | yes | n/a | data, delivery, dependency | [m1-site-and-content.md](features/m1-site-and-content.md) |
| F-021 | Staff accounts and sign-in | M1 | MVP or Version 1 | Verified (2026-09-26; Google sign-in not yet exercised) | none (U-073 answered by D-058) | yes | n/a | data, delivery, dependency, observability | [m1-platform-and-cutover.md](features/m1-platform-and-cutover.md) |
| F-022 | Roles, permissions and data compartments | M1 | MVP or Version 1 | Verified for S1 with named gaps (2026-09-26, D-076) | none | yes | n/a | data, observability | [m1-platform-and-cutover.md](features/m1-platform-and-cutover.md) |
| F-023 | Configuration service | M1 | MVP or Version 1 | Verified on staging (2026-09-27, reports/verification-2026-09-27.md) | none | yes | n/a | data, rollout | [m1-platform-and-cutover.md](features/m1-platform-and-cutover.md) |
| F-024 | Editorial workflow | M1 | MVP or Version 1 | Verified for S1 with named gaps (2026-09-26, D-076); AC-033 queue half PASS by test (2026-10-20, reports/verification-2026-10-20.md item 5) | none | yes | n/a | data, observability | [m1-platform-and-cutover.md](features/m1-platform-and-cutover.md) |
| F-025 | Scheduled publishing and unpublishing | M1 | MVP or Version 1 | Verified on staging with one named gap (2026-09-27: delivery of the failure email to a real inbox pending) | none | no | n/a | data, delivery, observability | [m1-platform-and-cutover.md](features/m1-platform-and-cutover.md) |
| F-026 | Workflow notifications and work queues | M1 | MVP or Version 1 | Verified on staging with one named gap (2026-09-27: delivery of workflow email to a real inbox pending) | none for staff notifications (U-007 for enquiry mailboxes, F-028) | no | n/a | data, delivery, dependency, observability | [m1-platform-and-cutover.md](features/m1-platform-and-cutover.md) |
| F-027 | Audit log | M1 | MVP or Version 1 | Implemented for the actions that exist (2026-09-27; redirects and exports arrive with their features) | none | yes | n/a | data, observability | [m1-platform-and-cutover.md](features/m1-platform-and-cutover.md) |
| F-028 | Enquiry and contact forms | M1 | MVP or Version 1 | Slice 1 on staging (2026-10-05, d1c8cc4, reports/verification-2026-10-05.md section 2: AC-039 PASS; AC-038 PASS except real-mailbox delivery, NOT RUN (the browser check PASS in Chrome 2026-10-14, reports/verification-2026-10-14.md section 2); fresh verifier reproduced all but the database figures, which a later session reproduced on 2026-10-06, reports/verification-2026-10-06.md section 1); production held for U-007, U-008, U-013 and the proxy header (D-092) | Needs Decision for production (U-007, U-008, U-013); U-015 answered from the export (A-050) | yes | n/a | data, dependency, observability | [m1-platform-and-cutover.md](features/m1-platform-and-cutover.md) |
| F-029 | Site search | M1 | Unknown or requires decision (recommended: after cutover; the owner decides) | On staging (2026-10-20, 5be54c9, A-063: /en/search, PostgreSQL full-text, switch site.search.enabled; reports/verification-2026-10-20.md item 1: AC-040 PASS) | Needs Decision for cutover (U-022) | no | no | data | [m1-platform-and-cutover.md](features/m1-platform-and-cutover.md) |
| F-030 | SEO: metadata, sitemap and structured data | M1 | MVP or Version 1 | Slice 1 verified on staging (2026-10-03, reports/verification-2026-10-03.md section 4: canonical, social preview, structured data, sitemap, robots, A-049; AC-041 check `pnpm seo:check`); slice 2 implemented 2026-10-04 (D-090: the 20 Yoast descriptions and 2 written titles carried by the import), verified on staging 2026-10-04 at f802023 (reports/verification-2026-10-04.md) | none | yes | n/a | delivery, observability | [m1-platform-and-cutover.md](features/m1-platform-and-cutover.md) |
| F-031 | Redirect management | M1 | MVP or Version 1 | Slice 1 verified on staging (2026-09-30, reports/verification-2026-09-30.md, D-083); AC-042 waits for F-005 and F-032 | none | yes | n/a | data, observability | [m1-platform-and-cutover.md](features/m1-platform-and-cutover.md) |
| F-032 | WordPress content migration | M1 | MVP or Version 1 | In progress (slice A 2026-09-26; slice B, the loader into drafts, 2026-09-30: 69 pages and 37 stories on staging; images 2026-10-01: 1,200 media, not checked yet; 2026-10-06: the 4 programme pages re-imported as programmes, 65 pages and 37 stories unchanged) | none (U-001 answered by D-068) | yes | n/a | data, dependency | [m1-platform-and-cutover.md](features/m1-platform-and-cutover.md) |
| F-033 | Operations application link | M1 | MVP or Version 1 | On staging (2026-10-06, cc2388c, A-051: footer link from configuration; reports/verification-2026-10-06.md section 2: AC-045 PASS except the click in a real browser); the address and words wait for U-010 | none | no | n/a | none | [m1-platform-and-cutover.md](features/m1-platform-and-cutover.md) |
| F-034 | Privacy-conscious analytics | M1 | Unknown or requires decision (recommended: at cutover, so R-022 has field data; the owner decides) | Needs Decision | Needs Decision (U-022) | no | no | data, dependency, rollout | [m1-platform-and-cutover.md](features/m1-platform-and-cutover.md) |
| F-035 | Legal and policy pages | M1 | MVP or Version 1 | Drafts written (2026-10-15, engineering/content/policies/, D-095; not reviewed); entered as draft pages on staging (2026-10-20, 5be54c9, A-065; reports/verification-2026-10-20.md item 3) | Review and U-013 before production (U-008 answered in part by D-095) | yes | n/a | none | [m1-platform-and-cutover.md](features/m1-platform-and-cutover.md) |
| F-036 | Cutover and WordPress retirement | M1 | MVP or Version 1 | Proposed | Needs Decision (U-002, U-003, U-004) | yes | n/a | data, delivery, observability, rollout | [m1-platform-and-cutover.md](features/m1-platform-and-cutover.md) |
| F-037 | Trust site separation capability | M1 | Unknown or requires decision (recommended: Milestone 1 capability, Milestone 2 public launch) | Capability on staging (2026-10-20, 5be54c9, A-064: own menu, host trust.localhost; reports/verification-2026-10-20.md item 2: AC-050 PASS, AC-051 PASS by tests/int/trust-site.int.test.ts) | Needs Decision for launch (U-052 W6, U-051 GOV4) | yes | yes | data, delivery, rollout | [m1-platform-and-cutover.md](features/m1-platform-and-cutover.md) |
| F-038 | Payment service and gateway adapter | M2 | Required after MVP | On staging with the development gateway (2026-10-20, 83dfd03, D-098, D-099, A-067; reports/verification-2026-10-20-m2-recheck.md: AC-052, AC-053, AC-054, AC-058 PASS; no real gateway until U-026) | Needs Decision for production (U-026, U-027) | yes | yes | data, delivery, observability | [m2.md](features/m2.md) |
| F-039 | Funds and campaigns | M2 | Required after MVP | On staging (2026-10-20, 83dfd03, A-068, A-069: entity per site, campaign dates and confirmed-only progress; reports/verification-2026-10-20-m2-recheck.md: AC-066 PASS) | Needs Decision for production (U-032, U-033) | yes | yes | data, delivery, observability | [m2.md](features/m2.md) |
| F-040 | One-time online donations | M2 | Required after MVP | On staging (2026-10-20, 83dfd03, A-069; reports/verification-2026-10-20-m2-recheck.md: AC-068, AC-071 PASS) | Needs Decision for production (U-029, U-038, U-049) | yes | yes | data, observability, rollout | [m2.md](features/m2.md) |
| F-041 | Donation receipts and acknowledgements | M2 | Required after MVP | On staging (2026-10-20, 83dfd03, A-069; reports/verification-2026-10-20-m2-recheck.md: AC-072, AC-074 PASS; issuer wording [TO CONFIRM]) | Needs Decision for production (U-034, U-048) | yes | yes | data, observability | [m2.md](features/m2.md) |
| F-042 | Bank-transfer donations with payment evidence | M2 | Unknown or requires decision | Needs Decision | U-053 | yes | n/a | data, observability | [m2.md](features/m2.md) |
| F-043 | Recurring donations | M2 | Unknown or requires decision | Needs Decision | U-028 | yes | n/a | data, observability | [m2.md](features/m2.md) |
| F-044 | Trust fundraising surface (trust.iman.academy public experience) | M2 | Required after MVP | Deferred | none | yes | yes | data, delivery, observability | [m2.md](features/m2.md) |
| F-045 | Shop catalogue and variants | M2 | Required after MVP | Deferred | none | no | yes | data | [m2.md](features/m2.md) |
| F-046 | Cart and checkout | M2 | Required after MVP | Deferred | none | yes | yes | data, observability, rollout | [m2.md](features/m2.md) |
| F-047 | Inventory | M2 | Required after MVP | Deferred | none | yes | no | data, delivery, observability | [m2.md](features/m2.md) |
| F-048 | Orders and fulfilment | M2 | Required after MVP | Deferred | none | yes | no | data, delivery, observability | [m2.md](features/m2.md) |
| F-049 | Refund recording | M2 | Required after MVP | Deferred | none | yes | no | data, observability | [m2.md](features/m2.md) |
| F-050 | Discounts | M2 | Optional or speculative | Deferred | none | yes | no | data, observability | [m2.md](features/m2.md) |
| F-051 | Digital publication downloads | M2 | Optional or speculative | Deferred | none | yes | yes | data, observability | [m2.md](features/m2.md) |
| F-052 | Corporate sponsorship enquiry and pledge | M2 | Optional or speculative | Deferred | none | no | no | data | [m2.md](features/m2.md) |
| F-053 | Settlement and finance export | M2 | Required after MVP | Deferred | none | yes | no | data, observability | [m2.md](features/m2.md) |
| F-054 | Fundraising and shop reporting | M2 | Required after MVP | Deferred | none | no | no | none | [m2.md](features/m2.md) |
| F-055 | Transaction notifications | M2 | Required after MVP | Deferred | none | no | yes | data | [m2.md](features/m2.md) |
| F-056 | Applicant and guardian accounts | M3 | Required after MVP | Deferred | none | yes | yes | data, delivery, dependency, observability, rollout | [m3.md](features/m3.md) |
| F-057 | Household, guardian relationships and information sharing | M3 | Required after MVP | Deferred | none | yes | yes | data, observability | [m3.md](features/m3.md) |
| F-058 | Child records and multi-child applications | M3 | Required after MVP | Deferred | none | yes | yes | data, observability, rollout | [m3.md](features/m3.md) |
| F-059 | Configurable application form engine | M3 | Required after MVP | Deferred | none | no | yes | data | [m3.md](features/m3.md) |
| F-060 | Admissions documents: checklist, upload, versions, shared household evidence | M3 | Required after MVP | Deferred | none | yes | yes | data, observability | [m3.md](features/m3.md) |
| F-061 | Private document storage | M3 | Required after MVP | Deferred | none | yes | yes | data, delivery, dependency, observability | [m3.md](features/m3.md) |
| F-062 | Declaration, typed signature and submission | M3 | Required after MVP | Deferred | none | yes | no | data, observability, rollout | [m3.md](features/m3.md) |
| F-063 | Application fee | M3 | Required after MVP | Deferred | none | yes | yes | data, delivery, dependency, observability | [m3.md](features/m3.md) |
| F-064 | Review, remediation and waiver | M3 | Required after MVP | Deferred | none | yes | yes | data, observability | [m3.md](features/m3.md) |
| F-065 | Assessment scheduling and appointments | M3 | Required after MVP | Deferred | none | no | no | data, delivery, dependency | [m3.md](features/m3.md) |
| F-066 | Assessment scorecards | M3 | Required after MVP | Deferred | none | no | no | data | [m3.md](features/m3.md) |
| F-067 | Decisions and offers | M3 | Required after MVP | Deferred | none | yes | yes | data, observability, rollout | [m3.md](features/m3.md) |
| F-068 | Capacity and wait pool | M3 | Required after MVP | Deferred | none | yes | yes | data, observability | [m3.md](features/m3.md) |
| F-069 | Parent status view and actions | M3 | Required after MVP | Deferred | none | no | yes | none | [m3.md](features/m3.md) |
| F-070 | Final application PDF | M3 | Required after MVP | Deferred | none | yes | no | data, observability | [m3.md](features/m3.md) |
| F-071 | Enrolment transition | M3 | Required after MVP | Deferred | none | yes | yes | data, observability | [m3.md](features/m3.md) |
| F-072 | Consent forms, including student photo consent | M3 | Required after MVP | Deferred | none | yes | yes | data, observability | [m3.md](features/m3.md) |
| F-073 | Enquiry and orientation registration | M3 | Required after MVP | Deferred | none | no | no | data, rollout | [m3.md](features/m3.md) |
| F-074 | Retention, archive and deletion | M3 | Required after MVP | Deferred | none | yes | yes | data, delivery, observability | [m3.md](features/m3.md) |
| F-075 | PWA for authenticated experiences | M3 | Required after MVP | Deferred | none | no | yes | none | [m3.md](features/m3.md) |
| F-076 | Admissions queue and reporting | M3 | Required after MVP | Deferred | none | no | no | none | [m3.md](features/m3.md) |
| F-077 | Application transfer between year groups or academic years | M3 | Required after MVP | Deferred | none | no | no | data | [m3.md](features/m3.md) |
| F-078 | Operations application SSO or handoff | M4+ | Important future capability | Deferred | none | no | yes | none | [m4-later.md](features/m4-later.md) |
| F-079 | SMS and WhatsApp notifications | M4+ | Important future capability | Deferred | none | no | yes | dependency | [m4-later.md](features/m4-later.md) |
| F-080 | Parent and student portal functions | M4+ | Unknown or requires decision | Needs Decision | Needs Decision (U-069) | yes | yes | none | [m4-later.md](features/m4-later.md) |
| F-081 | Dedicated search engine | M4+ | Optional or speculative | Deferred | none | no | no | delivery, dependency | [m4-later.md](features/m4-later.md) |
| F-082 | Multi-currency settlement | M4+ | Optional or speculative | Deferred | none | yes | yes | data, dependency | [m4-later.md](features/m4-later.md) |
| F-083 | Application withdrawal | M3 | Required after MVP | Deferred | none | yes | no | data | [m3.md](features/m3.md) |
| F-084 | Personal data requests | cross | Unknown or requires decision | Needs Decision | Needs Decision (U-013) | yes | yes | data | [cross-cutting.md](features/cross-cutting.md) |
| F-085 | Admissions calendar administration | M3 | Required after MVP | Deferred | none | no | no | data | [m3.md](features/m3.md) |
| F-086 | Payment exceptions view | M2 | Required after MVP | On staging (2026-10-20, 83dfd03; reports/verification-2026-10-20-m2-recheck.md: AC-185 data side PASS; the signed-in screen by test) | none | yes | no | data, observability | [m2.md](features/m2.md) |
| F-087 | Donor records and public recognition | M2 | Required after MVP | Deferred | none | yes | yes | data | [m2.md](features/m2.md) |

## Counts

- MVP or Version 1: 33 of 87
- Required after MVP: 40 of 87
- Unknown or requires decision: 7 of 87
- Optional or speculative: 5 of 87
- Important future capability: 2 of 87
- critical: 55 of 87
- structural deferrals: 31

## Dependency graph

Nodes: 87. Placed: 87 in 14 layers. Cycles: 0 (every node placed). Edges to features without a record: none.

A layer is a build order: every blocking prerequisite of a feature sits in an earlier layer. Soft edges improve a feature and do not order it. Decision edges ("blocked by decision") are listed per feature and do not order the layers; they gate start or go-live as each U- says.

- layer 0: F-001, F-002, F-005, F-006, F-007, F-035
- layer 1: F-003, F-008, F-021, F-031, F-034
- layer 2: F-004, F-027
- layer 3: F-022
- layer 4: F-020, F-023, F-061, F-084
- layer 5: F-026, F-038, F-056, F-073, F-074, F-085
- layer 6: F-024, F-028, F-053, F-055, F-057, F-075, F-079, F-082, F-086
- layer 7: F-010, F-018, F-025, F-045, F-058
- layer 8: F-009, F-011, F-012, F-013, F-014, F-015, F-016, F-017, F-019, F-030, F-047, F-059, F-060, F-068
- layer 9: F-029, F-032, F-033, F-037, F-046, F-062, F-064, F-066, F-072, F-083
- layer 10: F-036, F-039, F-048, F-050, F-051, F-063, F-065, F-067, F-069, F-070, F-076, F-077, F-078, F-081
- layer 11: F-040, F-042, F-049, F-052, F-071
- layer 12: F-041, F-043, F-054, F-080, F-087
- layer 13: F-044

### Edges per feature

- F-001 needs no feature (blocking)
- F-002 needs no feature (blocking) | downstream: F-003, F-007, F-008, F-021, F-036
- F-003 needs F-002 (blocking); blocked by decision U-011 | downstream: F-004, F-006, F-036, F-038
- F-004 needs F-003 (blocking); blocked by decision U-011 | downstream: F-036, F-061, F-074
- F-005 needs no feature (blocking); blocked by decision U-001, U-005 | downstream: F-031, F-032, F-036
- F-006 needs no feature (blocking); F-003 (soft) | downstream: F-020, F-036, F-061
- F-007 needs no feature (blocking); F-002 (soft); blocked by decision U-026, U-027 | downstream: F-038, F-063
- F-008 needs F-002 (blocking); blocked by decision U-006, U-025 | downstream: F-009, F-010, F-011, F-019, F-036, F-039, F-040, F-059, F-075
- F-009 needs F-008, F-010, F-022 (blocking); F-033, F-037 (soft) | downstream: F-033, F-036, F-037, F-044, F-075
- F-010 needs F-008, F-020, F-024 (blocking); F-019, F-030 (soft) | downstream: F-009, F-011, F-012, F-013, F-014, F-015, F-016, F-017, F-019, F-029, F-030, F-032, F-036, F-039
- F-011 needs F-008, F-010 (blocking); F-028 (soft) | downstream: F-032, F-036
- F-012 needs F-010, F-024, F-025, F-031 (blocking) | downstream: F-029, F-032, F-036
- F-013 needs F-010, F-024 (blocking); F-025 (soft) | downstream: F-032, F-036, F-073
- F-014 needs F-010, F-020 (blocking) | downstream: F-032, F-036
- F-015 needs F-010, F-024 (blocking) | downstream: F-032, F-036
- F-016 needs F-010, F-020 (blocking); F-072 (soft); blocked by decision U-083 | downstream: F-032, F-036, F-072
- F-017 needs F-010, F-020 (blocking); F-045, F-051 (soft) | downstream: F-032, F-036, F-045, F-051
- F-018 needs F-020, F-024 (blocking) | downstream: F-032, F-035, F-036
- F-019 needs F-008, F-010 (blocking) | downstream: F-010, F-036
- F-020 needs F-006, F-022 (blocking) | downstream: F-010, F-014, F-016, F-017, F-018, F-032, F-036, F-045
- F-021 needs F-002 (blocking); F-027 (soft); blocked by decision U-073 | downstream: F-022, F-027, F-036, F-056, F-078
- F-022 needs F-021, F-027 (blocking); F-023 (soft) | downstream: F-009, F-020, F-023, F-024, F-026, F-031, F-036, F-037, F-038, F-039, F-042, F-045, F-048, F-053, F-054, F-056, F-057, F-059, F-060, F-061, F-064, F-066, F-067, F-076, F-084, F-085, F-086, F-087
- F-023 needs F-022, F-027 (blocking) | downstream: F-022, F-024, F-026, F-028, F-033, F-036, F-038, F-039, F-045, F-056, F-058, F-059, F-060, F-062, F-063, F-065, F-068, F-069, F-073, F-074, F-085
- F-024 needs F-022, F-023, F-026, F-027 (blocking) | downstream: F-010, F-012, F-013, F-015, F-018, F-025, F-036, F-039, F-045, F-064, F-067
- F-025 needs F-024 (blocking); F-026 (soft) | downstream: F-012, F-013, F-036, F-039
- F-026 needs F-022, F-023 (blocking); blocked by decision U-007 | downstream: F-024, F-025, F-028, F-036, F-038, F-041, F-055, F-056, F-057, F-062, F-064, F-065, F-067, F-069, F-073, F-076, F-079
- F-027 needs F-021 (blocking) | downstream: F-021, F-022, F-023, F-024, F-036, F-038, F-039, F-042, F-049, F-057, F-059, F-060, F-061, F-064, F-067, F-068, F-072, F-074, F-077, F-084
- F-028 needs F-023, F-026, F-035 (blocking); blocked by decision U-007, U-013 | downstream: F-011, F-036, F-052, F-073
- F-029 needs F-010, F-012 (blocking) | downstream: F-036, F-081
- F-030 needs F-010, F-031 (blocking) | downstream: F-010, F-036
- F-031 needs F-005 (blocking); F-022 (soft) | downstream: F-012, F-030, F-032, F-036, F-044
- F-032 needs F-005, F-010, F-011, F-012, F-013, F-014, F-015, F-016, F-017, F-018, F-020 (blocking); F-031 (soft) | downstream: F-036
- F-033 needs F-009, F-023 (blocking) | downstream: F-009, F-036, F-078
- F-034 needs F-035 (blocking); blocked by decision U-008 | downstream: F-036, F-040, F-046
- F-035 needs no feature (blocking); F-018 (soft); blocked by decision U-008, U-013 | downstream: F-028, F-034, F-036
- F-036 needs F-002, F-003, F-004, F-005, F-006, F-008, F-009, F-010, F-011, F-012, F-013, F-014, F-015, F-016, F-017, F-018, F-019, F-020, F-021, F-022, F-023, F-024, F-025, F-026, F-027, F-028, F-030, F-031, F-032, F-033, F-035 (blocking); F-029, F-034 (soft); blocked by decision U-002, U-003, U-011
- F-037 needs F-009, F-022 (blocking); F-044 (soft); blocked by decision U-052, U-051 | downstream: F-009, F-039, F-044
- F-038 needs F-003, F-007, F-022, F-023, F-027 (blocking); F-026 (soft); blocked by decision U-026, U-027, U-032, U-056 | downstream: F-040, F-043, F-046, F-049, F-053, F-055, F-063, F-082, F-086
- F-039 needs F-022, F-023, F-024, F-027, F-037 (blocking); F-008, F-010, F-025 (soft); blocked by decision U-032, U-033 | downstream: F-040, F-041, F-042, F-044, F-052
- F-040 needs F-038, F-039 (blocking); F-008, F-034 (soft); blocked by decision U-029, U-038, U-049, U-056 | downstream: F-041, F-043, F-044, F-049, F-053, F-054, F-055, F-087
- F-041 needs F-026, F-039, F-040 (blocking); F-055 (soft); blocked by decision U-034, U-032, U-038 | downstream: F-042, F-043, F-044
- F-042 needs F-022, F-027, F-039 (blocking); F-041 (soft); blocked by decision U-053
- F-043 needs F-038, F-040 (blocking); F-041 (soft); blocked by decision U-028, U-026
- F-044 needs F-037, F-039, F-040, F-041 (blocking); F-009, F-031 (soft); blocked by decision U-051, U-052, U-032 | downstream: F-037
- F-045 needs F-020, F-022, F-023, F-024 (blocking); F-017 (soft); blocked by decision U-039 | downstream: F-017, F-046, F-047, F-051
- F-046 needs F-038, F-045, F-047 (blocking); F-034 (soft); blocked by decision U-029, U-045, U-046, U-049, U-059 | downstream: F-048, F-050, F-051
- F-047 needs F-045 (blocking); blocked by decision U-055 | downstream: F-046, F-048, F-054
- F-048 needs F-022, F-046, F-047 (blocking); blocked by decision U-040, U-041 | downstream: F-049, F-053, F-054, F-055
- F-049 needs F-027, F-038, F-048 (blocking); F-040 (soft); blocked by decision U-054 | downstream: F-063
- F-050 needs F-046 (blocking); blocked by decision U-043
- F-051 needs F-017, F-045, F-046 (blocking); blocked by decision U-044 | downstream: F-017
- F-052 needs F-039 (blocking); F-028 (soft); blocked by decision U-037
- F-053 needs F-022, F-038 (blocking); F-040, F-048 (soft); blocked by decision U-031
- F-054 needs F-022, F-040, F-047, F-048 (blocking)
- F-055 needs F-026, F-038 (blocking); F-040, F-048 (soft); blocked by decision U-048 | downstream: F-041, F-063
- F-056 needs F-021, F-022, F-023 (blocking); F-026 (soft); blocked by decision U-073 | downstream: F-057, F-058, F-062, F-075, F-078, F-080
- F-057 needs F-022, F-027, F-056 (blocking); F-026 (soft); blocked by decision U-071, U-079 | downstream: F-058, F-069, F-080
- F-058 needs F-023, F-056, F-057 (blocking); blocked by decision U-090 | downstream: F-059, F-060, F-068, F-083
- F-059 needs F-008, F-022, F-023, F-027, F-058 (blocking) | downstream: F-060, F-062, F-066, F-072, F-077
- F-060 needs F-022, F-023, F-027, F-058, F-061 (blocking); F-059 (soft); blocked by decision U-077, U-078, U-084 | downstream: F-062, F-064, F-077
- F-061 needs F-004, F-006, F-022, F-027 (blocking); blocked by decision U-073, U-075 | downstream: F-060, F-070, F-074
- F-062 needs F-023, F-056, F-059, F-060 (blocking); F-026 (soft) | downstream: F-063, F-070
- F-063 needs F-007, F-023, F-038, F-062 (blocking); F-049, F-055 (soft); blocked by decision U-061
- F-064 needs F-022, F-024, F-026, F-027, F-060 (blocking) | downstream: F-065, F-067, F-069, F-070, F-076, F-077
- F-065 needs F-023, F-026, F-064 (blocking); blocked by decision U-073 | downstream: F-066
- F-066 needs F-022, F-059 (blocking); F-065 (soft); blocked by decision U-062
- F-067 needs F-022, F-024, F-026, F-027, F-064, F-068 (blocking); blocked by decision U-063, U-064, U-066 | downstream: F-071
- F-068 needs F-023, F-027, F-058 (blocking); blocked by decision U-068, U-076 | downstream: F-067, F-071, F-076, F-077, F-083
- F-069 needs F-023, F-057, F-064 (blocking); F-026 (soft)
- F-070 needs F-061, F-062, F-064 (blocking); blocked by decision U-081 | downstream: F-071
- F-071 needs F-067, F-068 (blocking); F-070, F-072 (soft); blocked by decision U-067, U-068, U-091 | downstream: F-072, F-080
- F-072 needs F-016, F-027 (blocking); F-059, F-071 (soft); blocked by decision U-072, U-083 | downstream: F-016, F-071
- F-073 needs F-023 (blocking); F-013, F-026, F-028 (soft)
- F-074 needs F-004, F-023, F-027, F-061 (blocking); blocked by decision U-070, U-074
- F-075 needs F-056 (blocking); F-008, F-009 (soft)
- F-076 needs F-022, F-026, F-064 (blocking); F-068 (soft)
- F-077 needs F-027, F-059, F-060, F-064 (blocking); F-068 (soft)
- F-078 needs F-021, F-033, F-056 (blocking)
- F-079 needs F-026 (blocking)
- F-080 needs F-056, F-057, F-071 (blocking); blocked by decision U-069
- F-081 needs F-029 (blocking)
- F-082 needs F-038 (blocking); blocked by decision U-027
- F-083 needs F-058, F-068 (blocking)
- F-084 needs F-022, F-027 (blocking); blocked by decision U-013
- F-085 needs F-022, F-023 (blocking)
- F-086 needs F-022, F-038 (blocking); blocked by decision U-096
- F-087 needs F-022, F-040 (blocking)

### Cross-domain edges

- F-033 and F-078 cross the boundary with the separate operations application (D-006): link only now, integration only by a separate scope.
- F-007, F-038 to F-055 and F-063 cross into the payment gateway provider and its merchant account holder (a legal entity, U-032).
- F-021, F-056, F-061 and F-065 cross into Google Workspace (U-073, GOV5).
- F-037 and F-044 cross the Iman Academy and Iman Academy Trust boundary (U-051, U-052, U-032): no commingling until the owner decides.
