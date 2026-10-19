schema: 1
version: 3 (2026-09-24: SCR-045 and SCR-046 follow the built staff sign-in, F-021; SCR-094, SCR-099 and SCR-100 follow the built admin collections, F-022)
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T16:00Z
status: proposed
based-on: Iman_Academy_Digital_Platform_PRD_v1.0.docx (23 September 2026), scope.md@2 (section 13), features.md@2, features/m2.md@1, features/m3.md@1, architecture.md@2, ux/charter.md@1, ux/current-site-audit.md@1, decisions.md (D-005, D-006, D-007, D-009, D-033), migration/url-inventory.csv@1 (115 rows, 2026-09-23T07:23Z)
writer: eng-uiux

# Screens and workflows

This is the screen inventory and the user workflows of the new Iman Academy platform, across Milestones 1 to 4 and all five surfaces. The project map (`tools/project-map/build.mjs`) is built from this file, so its tables follow a fixed format: one row per screen template, one table per workflow, and the current-site pages each screen replaces. Every screen is a proposal until the owner approves it; a row marked DECIDED is one whose existence a DECIDED record or a DECIDED row of the PRD already fixes.

Routes follow the Next.js App Router. The public site resolves every CMS address through one catch-all route that picks the template by record type, so a Route cell is the address pattern the template serves, not a separate route file. Trust site routes carry the `trust:` prefix. The staff CMS and administration screens sit inside Payload's admin under `/admin`.

## Screens

| Screen | Name | Surface | Route | Milestone | Users | Features | Replaces | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SCR-001 | Home | Public site | / | M1 | Public visitor, Prospective parent | F-008, F-009, F-010, F-011, F-012 | / | DECIDED |
| SCR-002 | Standard content page | Public site | /[...slug] | M1 | Public visitor, Prospective parent | F-010, F-019, F-030 | /extra-curricular-activities/, /education-philosophy/, /strategies-initiatives/, /enrolment-policies-procedures/, /our-journey/, /message-from-the-head-of-school/, /mothers-for-iman-academy/, /our-edu-culture/, /key/, /google-certified-educators/, /digital-learning-initiative/, /the-imanian-leaders-league-till/, /learning/, /beyond-learning/, /early-learning-centre/, /dap-unit-lower-primary/, /girls-section/, /sdg-action/, /extra-curricular-activities-2/, /boys-section/, /about-iman-academy/, /our-curriculum-2/, /en/explore/our-founding/, /en/explore/our-identity/, /en/explore/our-learners/, /en/explore/our-curriculum/, /en/explore/our-alumni/, /en/support-us/fee-concession-policy/ | DECIDED |
| SCR-003 | Admissions information page | Public site | /en/explore/admissions-page | M1 | Prospective parent | F-010, F-018, F-028 | /en/explore/admissions-page/, /admissions/ | DECIDED |
| SCR-004 | Programme page | Public site | /en/explore/[programme] | M1 | Prospective parent | F-011, F-010, F-028 | /en/explore/early-years/, /en/explore/primary-years/, /en/explore/middle-years/, /en/explore/senior-years/ | DECIDED |
| SCR-005 | Student Life pathway page | Public site | /en/student-life/[slug] | M1 | Public visitor, Prospective parent | F-010, F-016, F-019 | /en/student-life/learning-pathways/, /en/student-life/performing-arts/, /en/student-life/the-entrepreneur/, /en/student-life/the-author/, /en/student-life/the-leader/, /en/student-life/the-academic/, /en/student-life/fitness-sports/, /en/student-life/the-community-helper/, /en/student-life/the-filmmaker/ | DECIDED |
| SCR-006 | Section landing page | Public site | /en/[section] | M1 | Public visitor, Prospective parent | F-009, F-010, F-011 | - | proposed |
| SCR-007 | Support Us landing | Public site | /en/support-us | M1 | Public visitor, Donor | F-009, F-010, F-039 | /en/support-us/ | DECIDED |
| SCR-008 | Support option page | Public site | /en/support-us/[slug] | M1 | Public visitor, Donor | F-010, F-019, F-039, F-052 | /en/support-us/iman-academy-fund/, /en/support-us/baraqah-blessings/, /en/support-us/legacy-giving/, /en/support-us/financial-aid/, /en/support-us/endowments/, /en/support-us/corporate-sponsorship/, /en/support-us/volunteer/, /en/support-us/zakat/, /en/support-us/mfa/ | DECIDED |
| SCR-009 | News and stories index | Public site | /en/news-and-stories | M1 | Public visitor | F-012, F-013 | /category/uncategorized/, /category/news/, /category/student/, /category/educator/, /category/achievements/ | DECIDED |
| SCR-010 | Story collection page | Public site | /en/news-and-stories/[collection] | M1 | Public visitor | F-010, F-012 | /en/news-and-stories/trainings/, /en/news-and-stories/achievements/, /en/news-and-stories/parents-as-partners/, /en/news-and-stories/ink-of-iman/, /en/news-and-stories/alumni-journeys/ | DECIDED |
| SCR-011 | Story article | Public site | /en/news-and-stories/stories/[slug] | M1 | Public visitor, Prospective parent | F-012, F-019, F-030 | /your-world-2019-2020-waters-of-the-world-global-winners/, /strategies-used-in-inclusive-learning/, /developmentally-appropriate-practices/, /islamic-pedagogy-in-practice/, /e-learning/, /igcse-2020-achievement/, /senior-graduation-ceremony-2021/, /celebrating-excellence-iman-academys-pearson-ial-june-2024-results/, /launching-iman-academys-scrabble-scroll/, /imanian-preschool-graduation-day-celebrating-milestones-and-memories/, /celebrating-excellence-iman-academys-pearson-ial-june-2024-results-2/, /celebrating-excellence-iman-academys-pearson-ial-june-2024-results-3/, /preschool-steam-sports-camp-2025/, /14-year-old-imanian-enters-a-motorsport-2025-2/, /queens-of-character-performance-day-2025-2-2/, /imanian-goodsports-day-2025-2-2-2/, /iman-almuni-fraternity-hosts-first-alumni-social/, /imanian-bucket-percussion-2025/, /iman-academy-to-host-5d-training-in-srilanka-2025-2/, /my-journey-of-discipline-and-mercy/, /leading-with-purposemy-leaderrise-2025-experience/, /my-book-my-story-the-imanian-young-authour-challenge-a-team-effort-in-nurturing-young-authours/, /locally-global/, /the-imanian-leaders-league-2026/, /imanian-young-authour-challenge/ | DECIDED |
| SCR-012 | Events listing | Public site | /en/news-and-stories/events | M1 | Public visitor, Prospective parent | F-013 | /en/news-and-stories/events/ | DECIDED |
| SCR-013 | Event detail | Public site | /en/news-and-stories/events/[slug] | M1 | Public visitor, Prospective parent | F-013, F-030 | - | proposed |
| SCR-014 | Testimonials | Public site | /en/news-and-stories/testimonials | M1 | Prospective parent | F-015 | /en/news-and-stories/testimonials/ | DECIDED |
| SCR-015 | Publications catalogue | Public site | /en/news-and-stories/publications | M1 | Public visitor | F-017 | /en/news-and-stories/publications/ | DECIDED |
| SCR-016 | Publication detail | Public site | /en/news-and-stories/publications/[slug] | M1 | Public visitor, Buyer | F-017, F-045, F-051 | - | proposed |
| SCR-017 | Gallery index | Public site | /en/explore/our-gallery | M1 | Public visitor, Prospective parent | F-016 | /en/explore/our-gallery/ | DECIDED |
| SCR-018 | Gallery album | Public site | /en/explore/our-gallery/[slug] | M1 | Public visitor, Prospective parent | F-016, F-020 | /futsal-gallery/, /girls-sports-day-2020/, /elc-sports-day-2020/, /boys-excursion-che-adventure-park/ | DECIDED |
| SCR-019 | People listing | Public site | /en/explore/our-educators | M1 | Prospective parent | F-014 | /en/explore/our-educators/, /board-of-directors/ | DECIDED |
| SCR-020 | Person profile | Public site | /en/explore/our-educators/[slug] | M1 | Prospective parent | F-014 | - | proposed |
| SCR-021 | Documents and downloads | Public site | /en/documents | M1 | Prospective parent, Public visitor | F-018 | - | proposed |
| SCR-022 | Contact and enquiry | Public site | /en/contact | M1 | Prospective parent, Public visitor | F-028, F-026, F-035 | /contact/ | DECIDED |
| SCR-023 | Legal and policy page | Public site | /en/legal/[slug] | M1 | Public visitor | F-035 | - | proposed |
| SCR-024 | Site search results (no workflow yet) | Public site | /en/search | M1 | Public visitor | F-029, F-081 | - | proposed |
| SCR-025 | Page not found or gone | Public site | not-found (404 and 410) | M1 | Public visitor | F-031, F-030 | - | proposed |
| SCR-026 | Personal data request form | Public site | /en/privacy/request | M1 | Public visitor, Donor, Applicant parent or guardian | F-084 | - | proposed |
| SCR-027 | Fund or campaign page | Public site | /en/support-us/give/[slug] | M2 | Donor | F-039, F-040 | - | proposed |
| SCR-028 | Donation form | Public site | /en/donate | M2 | Donor | F-040, F-042, F-043, F-087 | - | proposed |
| SCR-029 | Donation outcome | Public site | /en/donate/result | M2 | Donor | F-040, F-038, F-041 | - | proposed |
| SCR-030 | Bank transfer pledge | Public site | /en/donate/bank-transfer | M2 | Donor | F-042 | - | proposed |
| SCR-031 | Recurring donation management (no workflow yet) | Public site | /en/donate/manage | M2 | Donor | F-043 | - | proposed |
| SCR-032 | Donor recognition (no workflow yet) | Public site | /en/support-us/donors | M2 | Public visitor, Donor | F-087 | - | proposed |
| SCR-033 | Shop catalogue | Public site | /en/shop | M2 | Buyer | F-045 | - | proposed |
| SCR-034 | Product page | Public site | /en/shop/[slug] | M2 | Buyer | F-045, F-047 | - | proposed |
| SCR-035 | Cart | Public site | /en/shop/cart | M2 | Buyer | F-046, F-050 | - | proposed |
| SCR-036 | Checkout | Public site | /en/shop/checkout | M2 | Buyer | F-046, F-038, F-050 | - | proposed |
| SCR-037 | Order outcome and status | Public site | /en/shop/orders/[reference] | M2 | Buyer | F-046, F-048, F-055 | - | proposed |
| SCR-038 | Digital download | Public site | /en/shop/downloads/[token] | M2 | Buyer | F-051 | - | proposed |
| SCR-039 | Enquiry and orientation registration | Public site | /en/admissions/orientation | M3 | Prospective parent | F-073, F-013 | - | proposed |
| SCR-040 | Trust home | Trust site | trust:/ | M2 | Trust supporter, Public visitor | F-044, F-037, F-009 | /en/explore/iman-academy-trust/ | proposed |
| SCR-041 | Trust content page | Trust site | trust:/[...slug] | M2 | Trust supporter, Public visitor | F-044, F-010 | /en/explore/iman-academy-trust/board-of-trustees/ | proposed |
| SCR-042 | Trust fund or campaign page | Trust site | trust:/give/[slug] | M2 | Trust supporter, Donor | F-044, F-039 | - | proposed |
| SCR-043 | Trust donation form | Trust site | trust:/donate | M2 | Donor | F-044, F-040 | - | proposed |
| SCR-044 | Trust donation outcome | Trust site | trust:/donate/result | M2 | Donor | F-044, F-041, F-038 | - | proposed |
| SCR-045 | Staff sign-in | Staff CMS | /staff/sign-in | M1 | Content contributor, Content reviewer, Content publisher, System administrator | F-021 | - | DECIDED |
| SCR-046 | Account recovery | Staff CMS | /staff/reset-password | M1 | Content contributor, Content reviewer, Content publisher | F-021 | - | proposed |
| SCR-047 | Staff dashboard and work queue | Staff CMS | /admin | M1 | Content contributor, Content reviewer, Content publisher, Fundraising staff, Shop manager | F-026, F-024, F-033 | - | proposed |
| SCR-048 | Content list | Staff CMS | /admin/collections/[collection] | M1 | Content contributor, Content reviewer, Content publisher, Trust content editor | F-010, F-011, F-012, F-013, F-014, F-015, F-016, F-017, F-018, F-037 | - | proposed |
| SCR-049 | Content editor | Staff CMS | /admin/collections/[collection]/[id] | M1 | Content contributor, Content reviewer, Content publisher, Trust content editor | F-010, F-019, F-024, F-025, F-030, F-015, F-016 | - | DECIDED |
| SCR-050 | Version compare and review | Staff CMS | /admin/collections/[collection]/[id]/versions | M1 | Content reviewer, Content publisher | F-024, F-027 | - | proposed |
| SCR-051 | Publishing schedule | Staff CMS | /admin/schedule | M1 | Content publisher | F-025 | - | proposed |
| SCR-052 | Media library | Staff CMS | /admin/collections/media | M1 | Content contributor, Content publisher | F-020, F-016, F-006 | - | proposed |
| SCR-053 | Navigation and site settings | Staff CMS | /admin/globals/[global] | M1 | Content publisher, Trust content editor | F-009, F-033, F-037 | - | proposed |
| SCR-054 | Enquiry inbox | Staff CMS | /admin/collections/submissions | M1 | Enquiry handler | F-028, F-026 | - | proposed |
| SCR-055 | Redirect manager | Staff CMS | /admin/collections/redirects | M1 | Content publisher, System administrator | F-031 | - | proposed |
| SCR-056 | Migration import report | Staff CMS | /admin/migration | M1 | System administrator, Content reviewer | F-005, F-032, F-036 | - | proposed |
| SCR-057 | Fund and campaign editor | Staff CMS | /admin/collections/campaigns/[id] | M2 | Fundraising staff, Trust content editor | F-039, F-024, F-037 | - | proposed |
| SCR-058 | Donations and donors | Staff CMS | /admin/collections/donations | M2 | Fundraising staff, Finance staff | F-040, F-087, F-054 | - | proposed |
| SCR-059 | Donation detail | Staff CMS | /admin/collections/donations/[id] | M2 | Fundraising staff, Finance staff | F-041, F-042, F-049 | - | proposed |
| SCR-060 | Payment exceptions | Staff CMS | /admin/payments/exceptions | M2 | Finance staff, Fundraising staff | F-086, F-038 | - | proposed |
| SCR-061 | Settlement export | Staff CMS | /admin/finance/export | M2 | Finance staff | F-053 | - | proposed |
| SCR-062 | Fundraising and shop reports | Staff CMS | /admin/reports | M2 | Fundraising staff, Shop manager, Finance staff | F-054 | - | proposed |
| SCR-063 | Product editor | Staff CMS | /admin/collections/products/[id] | M2 | Shop manager | F-045, F-047, F-050, F-051 | - | proposed |
| SCR-064 | Orders list | Staff CMS | /admin/collections/orders | M2 | Shop manager | F-048 | - | proposed |
| SCR-065 | Order detail and fulfilment | Staff CMS | /admin/collections/orders/[id] | M2 | Shop manager | F-048, F-049, F-055 | - | proposed |
| SCR-066 | Stock adjustments | Staff CMS | /admin/inventory | M2 | Shop manager | F-047 | - | proposed |
| SCR-067 | Sponsorship pledges (no workflow yet) | Staff CMS | /admin/collections/pledges | M2 | Fundraising staff | F-052 | - | proposed |
| SCR-068 | Admissions queue | Staff CMS | /admin/admissions | M3 | Admissions reviewer, Admissions assessor, Admissions approver | F-076, F-073 | - | proposed |
| SCR-069 | Application review | Staff CMS | /admin/admissions/applications/[id] | M3 | Admissions reviewer | F-064, F-060, F-061, F-070, F-077, F-083 | - | DECIDED |
| SCR-070 | Assessment scheduling | Staff CMS | /admin/admissions/appointments | M3 | Admissions assessor | F-065 | - | proposed |
| SCR-071 | Assessment scorecard | Staff CMS | /admin/admissions/applications/[id]/assessment | M3 | Admissions assessor | F-066 | - | proposed |
| SCR-072 | Decision and offer | Staff CMS | /admin/admissions/applications/[id]/decision | M3 | Admissions approver | F-067 | - | proposed |
| SCR-073 | Capacity and wait pool | Staff CMS | /admin/admissions/capacity | M3 | Admissions approver, Admissions reviewer | F-068 | - | DECIDED |
| SCR-074 | Enrolment transition | Staff CMS | /admin/admissions/enrolment | M3 | Admissions approver | F-071 | - | proposed |
| SCR-075 | Household record and guardian restrictions | Staff CMS | /admin/admissions/households/[id] | M3 | Admissions reviewer | F-057, F-022 | - | proposed |
| SCR-076 | Orientation registrations | Staff CMS | /admin/admissions/registrations | M3 | Admissions reviewer | F-073 | - | proposed |
| SCR-077 | Family sign-in and registration | Family portal | /portal/sign-in | M3 | Applicant parent or guardian, Additional guardian | F-056, F-075 | - | proposed |
| SCR-078 | Family home | Family portal | /portal | M3 | Applicant parent or guardian, Additional guardian | F-069, F-058, F-075 | - | DECIDED |
| SCR-079 | Household profile and guardians | Family portal | /portal/household | M3 | Applicant parent or guardian | F-057, F-060 | - | DECIDED |
| SCR-080 | Guardian invitation | Family portal | /portal/invitations/[token] | M3 | Additional guardian | F-057, F-056 | - | proposed |
| SCR-081 | Child details | Family portal | /portal/children/[childId] | M3 | Applicant parent or guardian | F-058 | - | DECIDED |
| SCR-082 | Start application | Family portal | /portal/applications/new | M3 | Applicant parent or guardian | F-058, F-059, F-085 | - | proposed |
| SCR-083 | Application form step | Family portal | /portal/applications/[id]/[step] | M3 | Applicant parent or guardian | F-059, F-075 | - | DECIDED |
| SCR-084 | Document checklist and upload | Family portal | /portal/applications/[id]/documents | M3 | Applicant parent or guardian | F-060, F-061 | - | DECIDED |
| SCR-085 | Declaration and signature | Family portal | /portal/applications/[id]/declaration | M3 | Applicant parent or guardian | F-062 | - | DECIDED |
| SCR-086 | Application fee payment | Family portal | /portal/applications/[id]/fee | M3 | Applicant parent or guardian | F-063, F-038 | - | proposed |
| SCR-087 | Application status and requests | Family portal | /portal/applications/[id] | M3 | Applicant parent or guardian, Additional guardian | F-069, F-064, F-083, F-070 | - | DECIDED |
| SCR-088 | Assessment booking | Family portal | /portal/applications/[id]/appointment | M3 | Applicant parent or guardian | F-065 | - | proposed |
| SCR-089 | Offer and response | Family portal | /portal/applications/[id]/offer | M3 | Applicant parent or guardian | F-067 | - | proposed |
| SCR-090 | Consent forms | Family portal | /portal/consents | M3 | Applicant parent or guardian | F-072 | - | proposed |
| SCR-091 | Enrolled family home (no workflow yet) | Family portal | /portal/family | M4 | Applicant parent or guardian, Additional guardian | F-080 | - | proposed |
| SCR-092 | Notification preferences (no workflow yet) | Family portal | /portal/notifications | M4 | Applicant parent or guardian | F-079 | - | proposed |
| SCR-093 | Staff accounts | Administration | /admin/collections/users | M1 | System administrator | F-021, F-022 | - | proposed |
| SCR-094 | Roles and permission bundles | Administration | /admin/collections/roles | M1 | System administrator | F-022 | - | DECIDED |
| SCR-095 | MFA reset approvals | Administration | /admin/access/mfa-resets | M1 | System administrator | F-021, F-027 | - | proposed |
| SCR-096 | Configuration | Administration | /admin/configuration | M1 | System administrator | F-023, F-033 | - | DECIDED |
| SCR-097 | Pending configuration approvals | Administration | /admin/configuration/pending | M1 | System administrator | F-023, F-027 | - | proposed |
| SCR-098 | Workflow definitions | Administration | /admin/configuration/workflows | M1 | System administrator | F-024, F-023 | - | proposed |
| SCR-099 | Audit log | Administration | /admin/collections/audit-events | M1 | System administrator | F-027 | - | proposed |
| SCR-100 | Sites | Administration | /admin/collections/sites | M1 | System administrator | F-037 | - | proposed |
| SCR-101 | Notification templates and outbox | Administration | /admin/notifications | M1 | System administrator | F-026, F-055 | - | proposed |
| SCR-102 | Personal data requests | Administration | /admin/privacy/requests | M1 | Privacy request handler, System administrator | F-084 | - | proposed |
| SCR-103 | Legal entities and receipt templates | Administration | /admin/fundraising/entities | M2 | System administrator, Finance staff | F-039, F-041, F-044 | - | proposed |
| SCR-104 | Application form designer | Administration | /admin/admissions/forms/[id] | M3 | Admissions administrator | F-059 | - | proposed |
| SCR-105 | Document checklist rules | Administration | /admin/admissions/checklists | M3 | Admissions administrator | F-060 | - | proposed |
| SCR-106 | Admissions calendar | Administration | /admin/admissions/calendar | M3 | Admissions administrator | F-085, F-068 | - | proposed |
| SCR-107 | Retention and deletion | Administration | /admin/retention | M3 | System administrator | F-074 | - | proposed |
| SCR-108 | Image checks | Staff CMS | /admin/media-worklist | M1 | Content contributor, Content publisher | F-020, F-032 | - | proposed |

## Workflows

### J1 Prospective parent discovers and enquires

milestone: M1 | actor: Prospective parent | critical: yes | status: DECIDED | source: scope.md section 13; PRD v1.0 section 6.3

| Step | What happens | Screens | Features |
| --- | --- | --- | --- |
| J1.1 | Arrives from search or a link, including an old WordPress address that redirects | SCR-001, SCR-002, SCR-004, SCR-011, SCR-025 | F-030, F-009 |
| J1.2 | Reads programmes and stories | SCR-006, SCR-004, SCR-005, SCR-009, SCR-010, SCR-011, SCR-012, SCR-013, SCR-014, SCR-015, SCR-016, SCR-017, SCR-018, SCR-019, SCR-020 | F-011, F-012, F-010, F-019 |
| J1.3 | Reads admissions steps and documents | SCR-003, SCR-021 | F-018 |
| J1.4 | Submits the enquiry and gets a confirmation, and staff receive it | SCR-022, SCR-023, SCR-054, SCR-047 | F-028, F-026 |

### J2 Staff publish through the workflow

milestone: M1 | actor: Content contributor, Content reviewer, Content publisher | critical: yes | status: DECIDED | source: scope.md section 13; PRD v1.0 sections 6.3 and 11.1

| Step | What happens | Screens | Features |
| --- | --- | --- | --- |
| J2.1 | Signs in | SCR-045, SCR-046 | F-021 |
| J2.2 | Drafts content from blocks and media, then submits it for review | SCR-047, SCR-048, SCR-049, SCR-052, SCR-053 | F-010, F-024 |
| J2.3 | Reviewer compares versions, then returns with comments or approves | SCR-047, SCR-049, SCR-050 | F-024, F-026 |
| J2.4 | Publisher publishes now or on a schedule, and the page appears on the site | SCR-049, SCR-051, SCR-001 | F-025 |

### J3 Cutover with no lost address

milestone: M1 | actor: System administrator, Owner | critical: yes | status: DECIDED | source: scope.md section 13; PRD v1.0 sections 6.3 and 25

| Step | What happens | Screens | Features |
| --- | --- | --- | --- |
| J3.1 | Inventory and dispositions are loaded and reviewed | SCR-056 | F-005 |
| J3.2 | Content is imported and counts are reconciled | SCR-056, SCR-048, SCR-052 | F-032 |
| J3.3 | The redirect map is loaded and tested on staging | SCR-055 | F-031 |
| J3.4 | Content is accepted against the baseline templates, then the owner switches DNS | SCR-056, SCR-001, SCR-002 | F-036 |
| J3.5 | Post-cutover checks: old addresses redirect, nothing indexed returns 404 | SCR-055, SCR-025, SCR-001 | F-036, F-030 |

### J-DON Donor gives to a fund or campaign

milestone: M2 | actor: Donor | critical: yes | status: proposed | source: scope.md section 13; features/m2.md "J-DON"; PRD v1.0 section 14

| Step | What happens | Screens | Features |
| --- | --- | --- | --- |
| J-DON.1 | Chooses a fund or campaign | SCR-007, SCR-008, SCR-027 | F-039 |
| J-DON.2 | Enters the amount, donor details and privacy choice | SCR-028, SCR-030 | F-040, F-042, F-087 |
| J-DON.3 | Pays through the gateway's hosted entry | SCR-028 | F-040, F-038 |
| J-DON.4 | Sees the outcome: confirmed, pending, failed or cancelled | SCR-029 | F-040 |
| J-DON.5 | Receives the acknowledgement and receipt after confirmed payment | SCR-029, SCR-059 | F-041, F-055 |

### J-SHOP Buyer orders from the shop

milestone: M2 | actor: Buyer | critical: yes | status: proposed | source: scope.md section 13; features/m2.md "J-SHOP"; PRD v1.0 section 15

| Step | What happens | Screens | Features |
| --- | --- | --- | --- |
| J-SHOP.1 | Browses products and publications | SCR-033, SCR-034, SCR-016 | F-045 |
| J-SHOP.2 | Adds items and variants to the cart | SCR-035 | F-046 |
| J-SHOP.3 | Chooses fulfilment, sees the final total and policy, and pays | SCR-036 | F-046, F-038 |
| J-SHOP.4 | Sees the outcome | SCR-037 | F-046 |
| J-SHOP.5 | Receives the order, or the download for a digital publication | SCR-037, SCR-038, SCR-065 | F-048, F-051, F-055 |

### J-ADM Applicant family applies for one or more children

milestone: M3 | actor: Applicant parent or guardian | critical: yes | status: DECIDED | source: features/m3.md "Journeys used in the records"; PRD v1.0 section 13

| Step | What happens | Screens | Features |
| --- | --- | --- | --- |
| J-ADM.1 | Parent or guardian creates or signs into an account | SCR-077 | F-056 |
| J-ADM.2 | Parent creates a household profile and adds one or more children | SCR-078, SCR-079, SCR-081 | F-057, F-058 |
| J-ADM.3 | Shared parent details and eligible shared documents are reused | SCR-079, SCR-084 | F-057, F-060 |
| J-ADM.4 | Parent starts an application per child and selects academic year and grade or year group | SCR-082 | F-058 |
| J-ADM.5 | Optional enquiry or orientation registration | SCR-039 | F-073 |
| J-ADM.6 | Configured step-by-step form and dynamic document checklist | SCR-083, SCR-084 | F-059, F-060 |
| J-ADM.7 | Save and return later | SCR-083, SCR-078 | F-059, F-075 |
| J-ADM.8 | Sign electronically and submit | SCR-085 | F-062 |
| J-ADM.9 | Application fee handling | SCR-086 | F-063 |
| J-ADM.10 | Staff completeness and document review | SCR-068, SCR-069 | F-064, F-060 |
| J-ADM.11 | Remediation: flag and request information or a new upload | SCR-069, SCR-087, SCR-084 | F-064, F-060 |
| J-ADM.12 | Configured review, assessment and decision stages | SCR-069, SCR-070, SCR-071, SCR-072, SCR-088 | F-064, F-065, F-066, F-067 |
| J-ADM.13 | Parent sees simplified statuses | SCR-087, SCR-078 | F-069 |
| J-ADM.14 | Offer or other decision issued | SCR-072, SCR-089 | F-067 |
| J-ADM.15 | Final application PDF generated when complete and accepted | SCR-069 | F-070 |
| J-ADM.16 | Successful applicant converted to an enrolled student record | SCR-074, SCR-090 | F-071, F-072 |

### J-ADMSTAFF Admissions staff review, assess and decide

milestone: M3 | actor: Admissions reviewer, Admissions assessor, Admissions approver, Admissions administrator | critical: yes | status: DECIDED | source: features/m3.md "Journeys used in the records"; PRD v1.0 section 13

| Step | What happens | Screens | Features |
| --- | --- | --- | --- |
| J-ADMSTAFF.1 | Admissions staff see the queue and next action | SCR-068, SCR-076 | F-076, F-073 |
| J-ADMSTAFF.2 | Reviewer reviews completeness and documents | SCR-069 | F-064, F-060, F-061 |
| J-ADMSTAFF.3 | Assessor schedules and records assessment | SCR-070, SCR-071 | F-065, F-066 |
| J-ADMSTAFF.4 | Approver records decision or offer | SCR-072 | F-067 |
| J-ADMSTAFF.5 | Staff manage capacity and wait pool | SCR-073, SCR-106 | F-068 |
| J-ADMSTAFF.6 | Staff complete the enrolment transition | SCR-074 | F-071 |
| J-ADMSTAFF.7 | Authorised administrators change form, checklist, workflow and policy configuration | SCR-104, SCR-105, SCR-098, SCR-096, SCR-106 | F-059, F-060, F-024, F-023, F-085 |

### J-TRUST Trust staff publish Trust content and campaigns

milestone: M2 | actor: Trust content editor, Trust supporter | critical: yes | status: proposed | source: PRD v1.0 sections 7, 14 and 16; features/m2.md F-044; features/m1-platform-and-cutover.md F-037

| Step | What happens | Screens | Features |
| --- | --- | --- | --- |
| J-TRUST.1 | Trust editor signs in and works only in the Trust site | SCR-045, SCR-047 | F-021, F-022, F-037 |
| J-TRUST.2 | Drafts a Trust page or a Trust fund or campaign | SCR-048, SCR-049, SCR-057 | F-044, F-039, F-010 |
| J-TRUST.3 | Review and approval under the Trust site's workflow | SCR-049, SCR-050 | F-024 |
| J-TRUST.4 | Publishes to trust.iman.academy | SCR-040, SCR-041, SCR-042 | F-044, F-025 |
| J-TRUST.5 | A supporter gives to a Trust fund | SCR-042, SCR-043, SCR-044 | F-044, F-040, F-038 |
| J-TRUST.6 | The receipt is issued from the Trust's legal entity and template | SCR-044, SCR-059 | F-041, F-055 |

### J-CAMPAIGN Fundraising staff publish a fund or campaign

milestone: M2 | actor: Fundraising staff, System administrator | critical: yes | status: proposed | source: PRD v1.0 section 14; features/m2.md F-039

| Step | What happens | Screens | Features |
| --- | --- | --- | --- |
| J-CAMPAIGN.1 | Administrator sets up the legal entity and its receipt template | SCR-103 | F-039, F-041 |
| J-CAMPAIGN.2 | Staff draft the fund or campaign with story, target, dates and classification | SCR-057 | F-039 |
| J-CAMPAIGN.3 | The money-content approval runs | SCR-057, SCR-050, SCR-047 | F-024 |
| J-CAMPAIGN.4 | Published now or on a schedule, with progress shown or hidden | SCR-051, SCR-027 | F-025, F-039 |
| J-CAMPAIGN.5 | Staff follow donations and progress | SCR-058, SCR-062 | F-040, F-054 |
| J-CAMPAIGN.6 | The campaign closes or is archived | SCR-057 | F-039 |

### J-PRODUCT Shop manager adds a product

milestone: M2 | actor: Shop manager | critical: no | status: proposed | source: PRD v1.0 section 15; features/m2.md F-045, F-047

| Step | What happens | Screens | Features |
| --- | --- | --- | --- |
| J-PRODUCT.1 | Drafts the product with variants, price and images | SCR-063 | F-045 |
| J-PRODUCT.2 | The product passes approval | SCR-063, SCR-050 | F-024, F-045 |
| J-PRODUCT.3 | The product is published to the shop | SCR-033, SCR-034 | F-045 |
| J-PRODUCT.4 | Stock is set and adjusted with a reason | SCR-066, SCR-063 | F-047 |

### J-FULFIL Shop manager fulfils an order

milestone: M2 | actor: Shop manager | critical: yes | status: proposed | source: PRD v1.0 section 15; features/m2.md F-048, F-049

| Step | What happens | Screens | Features |
| --- | --- | --- | --- |
| J-FULFIL.1 | A paid order appears in the orders list and the work queue | SCR-064, SCR-047 | F-048, F-026 |
| J-FULFIL.2 | The order is prepared and marked processing, then ready | SCR-065 | F-048 |
| J-FULFIL.3 | The buyer is notified and sees the new status | SCR-037 | F-055, F-048 |
| J-FULFIL.4 | Handed over at pickup or dispatched, then marked fulfilled | SCR-065 | F-048, F-047 |
| J-FULFIL.5 | A cancellation or a refund made in the gateway is recorded | SCR-065 | F-049 |
| J-FULFIL.6 | Stock and sales are reviewed | SCR-066, SCR-062 | F-047, F-054 |

### J-RECON Finance staff reconcile donations and payments

milestone: M2 | actor: Finance staff, Fundraising staff | critical: yes | status: proposed | source: PRD v1.0 sections 14, 17 and 19; features/m2.md F-086, F-053, F-042

| Step | What happens | Screens | Features |
| --- | --- | --- | --- |
| J-RECON.1 | Opens the payment exceptions view | SCR-060 | F-086 |
| J-RECON.2 | Investigates a pending, failed, mismatched or rejected-webhook item, which is resolved only by gateway verification | SCR-060, SCR-059 | F-086, F-038 |
| J-RECON.3 | Verifies bank-transfer evidence, if the owner keeps bank transfers | SCR-059 | F-042 |
| J-RECON.4 | Reissues a receipt where needed, with history kept | SCR-059 | F-041 |
| J-RECON.5 | Exports the settlement file for one legal entity and period | SCR-061 | F-053 |
| J-RECON.6 | Compares totals by period, entity and fund | SCR-062 | F-054 |

### J-CONFIG Administrator changes a configuration value

milestone: M1 | actor: System administrator | critical: yes | status: proposed | source: PRD v1.0 sections 5.3 and 22; features/m1-platform-and-cutover.md F-023

| Step | What happens | Screens | Features |
| --- | --- | --- | --- |
| J-CONFIG.1 | Signs in with MFA | SCR-045 | F-021 |
| J-CONFIG.2 | Opens the value and reads its effect and current effective value | SCR-096 | F-023 |
| J-CONFIG.3 | Edits the value, a workflow definition, a site setting or a template, with an effective date and scope | SCR-096, SCR-098, SCR-100, SCR-101 | F-023, F-024, F-037, F-026 |
| J-CONFIG.4 | A high-impact change waits as pending | SCR-097 | F-023 |
| J-CONFIG.5 | A second administrator approves or rejects it | SCR-097 | F-023, F-027 |
| J-CONFIG.6 | The change is visible in the audit log | SCR-099 | F-027 |

### J-STAFFACCESS Administrator onboards and offboards staff

milestone: M1 | actor: System administrator | critical: yes | status: proposed | source: PRD v1.0 sections 7 and 12; features/m1-platform-and-cutover.md F-021, F-022

| Step | What happens | Screens | Features |
| --- | --- | --- | --- |
| J-STAFFACCESS.1 | Creates or invites a staff account | SCR-093 | F-021 |
| J-STAFFACCESS.2 | Assigns one or more roles per site | SCR-093, SCR-094, SCR-100 | F-022, F-037 |
| J-STAFFACCESS.3 | Staff member with a privileged role enrols MFA at first sign-in | SCR-045 | F-021 |
| J-STAFFACCESS.4 | Changes a role's permission bundle | SCR-094 | F-022, F-027 |
| J-STAFFACCESS.5 | Suspends the account on offboarding, effective on the next request | SCR-093 | F-021 |
| J-STAFFACCESS.6 | Reviews the audit entries | SCR-099 | F-027 |

### J-RECOVER Staff member recovers access

milestone: M1 | actor: Content contributor, System administrator | critical: yes | status: proposed | source: PRD v1.0 section 12; features/m1-platform-and-cutover.md F-021

| Step | What happens | Screens | Features |
| --- | --- | --- | --- |
| J-RECOVER.1 | Requests an expiring single-use password reset link | SCR-046 | F-021 |
| J-RECOVER.2 | Reports a lost second factor | SCR-046 | F-021 |
| J-RECOVER.3 | An administrator starts the MFA reset | SCR-095 | F-021 |
| J-RECOVER.4 | A second administrator approves when the role is privileged | SCR-095 | F-021, F-027 |
| J-RECOVER.5 | The staff member enrols a new factor and signs in | SCR-045 | F-021 |

### J-DATAREQ Person asks to see, correct, export or delete their data

milestone: M1 | actor: Public visitor, Privacy request handler | critical: yes | status: proposed | source: PRD v1.0 section 23; features/cross-cutting.md F-084

| Step | What happens | Screens | Features |
| --- | --- | --- | --- |
| J-DATAREQ.1 | The person submits a request | SCR-026 | F-084 |
| J-DATAREQ.2 | Staff verify the person and log the request | SCR-102 | F-084 |
| J-DATAREQ.3 | Staff find the person's records across modules | SCR-102 | F-084 |
| J-DATAREQ.4 | Staff export, correct or delete, and the action is recorded | SCR-102, SCR-099 | F-084, F-027 |
| J-DATAREQ.5 | The person receives the response | SCR-102, SCR-101 | F-084, F-026 |

### J-GUARDIAN Parent invites a guardian and sets sharing

milestone: M3 | actor: Applicant parent or guardian, Additional guardian, Admissions reviewer | critical: yes | status: proposed | source: PRD v1.0 section 12; features/m3.md F-057

| Step | What happens | Screens | Features |
| --- | --- | --- | --- |
| J-GUARDIAN.1 | The parent invites another guardian | SCR-079 | F-057 |
| J-GUARDIAN.2 | The guardian accepts and creates their own login | SCR-080, SCR-077 | F-057, F-056 |
| J-GUARDIAN.3 | The parent sets sharing by information category | SCR-079 | F-057 |
| J-GUARDIAN.4 | Staff record a documented restriction | SCR-075 | F-057, F-022 |
| J-GUARDIAN.5 | The guardian sees the linked child within their rights | SCR-078, SCR-087 | F-057, F-069 |

### J-CONSENT Student image consent is recorded and honoured

milestone: M1 | actor: Content contributor, Applicant parent or guardian | critical: yes | status: proposed | source: PRD v1.0 section 11.2; features/m1-site-and-content.md F-016, F-015; features/m3.md F-072

| Step | What happens | Screens | Features |
| --- | --- | --- | --- |
| J-CONSENT.1 | Staff upload an image of a student and record its consent state | SCR-052 | F-020, F-016 |
| J-CONSENT.2 | Galleries and testimonials publish only cleared items | SCR-049, SCR-018, SCR-014 | F-016, F-015 |
| J-CONSENT.3 | From Milestone 3, the parent reads the consent form version and records a choice | SCR-090 | F-072 |
| J-CONSENT.4 | Content staff see the consent state on each image | SCR-052, SCR-108 | F-072, F-016, F-020 |
| J-CONSENT.5 | Consent is withdrawn and the image leaves the public site | SCR-090, SCR-052, SCR-018 | F-072, F-016 |

### J-RETAIN Records reach the end of their retention period

milestone: M3 | actor: System administrator | critical: yes | status: proposed | source: PRD v1.0 section 23; features/m3.md F-074

| Step | What happens | Screens | Features |
| --- | --- | --- | --- |
| J-RETAIN.1 | Retention periods are set per category after legal review | SCR-096 | F-023, F-074 |
| J-RETAIN.2 | Items due are listed | SCR-107 | F-074 |
| J-RETAIN.3 | An authorised person approves archive or deletion | SCR-107 | F-074 |
| J-RETAIN.4 | The audit evidence is kept | SCR-099 | F-027 |

## Coverage

Denominator: the 115 rows of `engineering/migration/url-inventory.csv` (72 pages, 2 of them the same address `/`, 28 posts, 5 category archives, 7 tag archives, 1 author archive, 1 Trust subdomain row).

- Mapped to a screen by path in a Replaces cell: 103 of 115 rows (102 distinct paths; the `home` and `page-309` rows are both `/`).
- Mapped by inventory key only, path withheld: 3 of 115. The addresses of `post-3219`, `post-3240` and `post-3288` contain the names of people, so they are left out of this file under the no-personal-data rule. All three are story posts, replaced by SCR-011 Story article.
- Total with a replacing screen: 106 of 115 rows.

Not mapped, 9 of 115:

| Inventory key | Path | Reason |
| --- | --- | --- |
| tag-4 | /tag/avada/ | Empty tag archive (0 posts). The proposed information architecture has no tag listing screen. |
| tag-5 | /tag/technology/ | Empty tag archive (0 posts). No tag listing screen. |
| tag-6 | /tag/the/ | Empty tag archive (0 posts). No tag listing screen. |
| tag-7 | /tag/virtual-reality/ | Empty tag archive (0 posts). No tag listing screen. |
| tag-22 | /tag/educator-contributions/ | Tag archive with 2 posts. No tag listing screen. SCR-009 could serve it as a filter if the migration keeps it. |
| tag-27 | /tag/sports/ | Tag archive with 1 post. No tag listing screen. |
| tag-30 | /tag/sport/ | Tag archive with 1 post. No tag listing screen. |
| author-1 | /author/iman-academy/ | Author archive for the single site account. No author listing screen. |
| trust-home | trust:/ | The Trust subdomain does not resolve today (fetch failed), so there is no current page to replace. SCR-040 Trust home is new. |

The disposition of every row, mapped or not, stays with the migration inventory (F-005, U-005). A Replaces entry says which new template would show that content if it is kept or merged. It does not approve a disposition.
