---
tags: [home]
---
# Project map

Built from commit `3a56260` (committed content only; map-only commits are not counted). 19 workflows, 108 screens on 5 surfaces, 489 files, 1707 connections between files, 156 commits.

Screens and workflows come from [[files/engineering/ux/screens.md.md|engineering/ux/screens.md]]. Open the [[Project Map.canvas|screen and workflow canvas]], the [[Files.canvas|file canvas]], or the graph view.

## Workflows

| Workflow | Milestone | Actor | Steps | Screens | Critical | Status |
| --- | --- | --- | --- | --- | --- | --- |
| [[workflows/Prospective parent discovers and enquires (J1)\|J1 Prospective parent discovers and enquires]] | M1 | Prospective parent | 4 | 24 | yes | DECIDED |
| [[workflows/Staff publish through the workflow (J2)\|J2 Staff publish through the workflow]] | M1 | Content contributor, Content reviewer, Content publisher | 4 | 10 | yes | DECIDED |
| [[workflows/Cutover with no lost address (J3)\|J3 Cutover with no lost address]] | M1 | System administrator, Owner | 5 | 7 | yes | DECIDED |
| [[workflows/Donor gives to a fund or campaign (J-DON)\|J-DON Donor gives to a fund or campaign]] | M2 | Donor | 5 | 7 | yes | proposed |
| [[workflows/Buyer orders from the shop (J-SHOP)\|J-SHOP Buyer orders from the shop]] | M2 | Buyer | 5 | 8 | yes | proposed |
| [[workflows/Applicant family applies for one or more children (J-ADM)\|J-ADM Applicant family applies for one or more children]] | M3 | Applicant parent or guardian | 16 | 20 | yes | DECIDED |
| [[workflows/Admissions staff review, assess and decide (J-ADMSTAFF)\|J-ADMSTAFF Admissions staff review, assess and decide]] | M3 | Admissions reviewer, Admissions assessor, Admissions approver, Admissions administrator | 7 | 13 | yes | DECIDED |
| [[workflows/Trust staff publish Trust content and campaigns (J-TRUST)\|J-TRUST Trust staff publish Trust content and campaigns]] | M2 | Trust content editor, Trust supporter | 6 | 12 | yes | proposed |
| [[workflows/Fundraising staff publish a fund or campaign (J-CAMPAIGN)\|J-CAMPAIGN Fundraising staff publish a fund or campaign]] | M2 | Fundraising staff, System administrator | 6 | 8 | yes | proposed |
| [[workflows/Shop manager adds a product (J-PRODUCT)\|J-PRODUCT Shop manager adds a product]] | M2 | Shop manager | 4 | 5 | no | proposed |
| [[workflows/Shop manager fulfils an order (J-FULFIL)\|J-FULFIL Shop manager fulfils an order]] | M2 | Shop manager | 6 | 6 | yes | proposed |
| [[workflows/Finance staff reconcile donations and payments (J-RECON)\|J-RECON Finance staff reconcile donations and payments]] | M2 | Finance staff, Fundraising staff | 6 | 4 | yes | proposed |
| [[workflows/Administrator changes a configuration value (J-CONFIG)\|J-CONFIG Administrator changes a configuration value]] | M1 | System administrator | 6 | 7 | yes | proposed |
| [[workflows/Administrator onboards and offboards staff (J-STAFFACCESS)\|J-STAFFACCESS Administrator onboards and offboards staff]] | M1 | System administrator | 6 | 5 | yes | proposed |
| [[workflows/Staff member recovers access (J-RECOVER)\|J-RECOVER Staff member recovers access]] | M1 | Content contributor, System administrator | 5 | 3 | yes | proposed |
| [[workflows/Person asks to see, correct, export or delete their data (J-DATAREQ)\|J-DATAREQ Person asks to see, correct, export or delete their data]] | M1 | Public visitor, Privacy request handler | 5 | 4 | yes | proposed |
| [[workflows/Parent invites a guardian and sets sharing (J-GUARDIAN)\|J-GUARDIAN Parent invites a guardian and sets sharing]] | M3 | Applicant parent or guardian, Additional guardian, Admissions reviewer | 5 | 6 | yes | proposed |
| [[workflows/Student image consent is recorded and honoured (J-CONSENT)\|J-CONSENT Student image consent is recorded and honoured]] | M1 | Content contributor, Applicant parent or guardian | 5 | 6 | yes | proposed |
| [[workflows/Records reach the end of their retention period (J-RETAIN)\|J-RETAIN Records reach the end of their retention period]] | M3 | System administrator | 4 | 3 | yes | proposed |

## How the workflows cross the surfaces

```mermaid
graph LR
  J1["J1"]
  J2["J2"]
  J3["J3"]
  JDON["J-DON"]
  JSHOP["J-SHOP"]
  JADM["J-ADM"]
  JADMSTAFF["J-ADMSTAFF"]
  JTRUST["J-TRUST"]
  JCAMPAIGN["J-CAMPAIGN"]
  JPRODUCT["J-PRODUCT"]
  JFULFIL["J-FULFIL"]
  JRECON["J-RECON"]
  JCONFIG["J-CONFIG"]
  JSTAFFACCESS["J-STAFFACCESS"]
  JRECOVER["J-RECOVER"]
  JDATAREQ["J-DATAREQ"]
  JGUARDIAN["J-GUARDIAN"]
  JCONSENT["J-CONSENT"]
  JRETAIN["J-RETAIN"]
  Publicsite[("Public site (39)")]
  Trustsite[("Trust site (5)")]
  Familyportal[("Family portal (16)")]
  StaffCMS[("Staff CMS (33)")]
  Administration[("Administration (15)")]
  J1 -->|22| Publicsite
  J1 -->|2| StaffCMS
  J2 -->|9| StaffCMS
  J2 -->|1| Publicsite
  J3 -->|4| StaffCMS
  J3 -->|3| Publicsite
  JDON -->|6| Publicsite
  JDON -->|1| StaffCMS
  JSHOP -->|7| Publicsite
  JSHOP -->|1| StaffCMS
  JADM -->|13| Familyportal
  JADM -->|1| Publicsite
  JADM -->|6| StaffCMS
  JADMSTAFF -->|8| StaffCMS
  JADMSTAFF -->|5| Administration
  JTRUST -->|7| StaffCMS
  JTRUST -->|5| Trustsite
  JCAMPAIGN -->|1| Administration
  JCAMPAIGN -->|6| StaffCMS
  JCAMPAIGN -->|1| Publicsite
  JPRODUCT -->|3| StaffCMS
  JPRODUCT -->|2| Publicsite
  JFULFIL -->|5| StaffCMS
  JFULFIL -->|1| Publicsite
  JRECON -->|4| StaffCMS
  JCONFIG -->|1| StaffCMS
  JCONFIG -->|6| Administration
  JSTAFFACCESS -->|4| Administration
  JSTAFFACCESS -->|1| StaffCMS
  JRECOVER -->|2| StaffCMS
  JRECOVER -->|1| Administration
  JDATAREQ -->|1| Publicsite
  JDATAREQ -->|3| Administration
  JGUARDIAN -->|5| Familyportal
  JGUARDIAN -->|1| StaffCMS
  JCONSENT -->|3| StaffCMS
  JCONSENT -->|2| Publicsite
  JCONSENT -->|1| Familyportal
  JRETAIN -->|3| Administration
```

## Screens by surface

### [[surfaces/Public site|Public site]] (39)

- M1: [[screens/Home (SCR-001)|Home]], [[screens/Standard content page (SCR-002)|Standard content page]], [[screens/Admissions information page (SCR-003)|Admissions information page]], [[screens/Programme page (SCR-004)|Programme page]], [[screens/Student Life pathway page (SCR-005)|Student Life pathway page]], [[screens/Section landing page (SCR-006)|Section landing page]], [[screens/Support Us landing (SCR-007)|Support Us landing]], [[screens/Support option page (SCR-008)|Support option page]], [[screens/News and stories index (SCR-009)|News and stories index]], [[screens/Story collection page (SCR-010)|Story collection page]], [[screens/Story article (SCR-011)|Story article]], [[screens/Events listing (SCR-012)|Events listing]], [[screens/Event detail (SCR-013)|Event detail]], [[screens/Testimonials (SCR-014)|Testimonials]], [[screens/Publications catalogue (SCR-015)|Publications catalogue]], [[screens/Publication detail (SCR-016)|Publication detail]], [[screens/Gallery index (SCR-017)|Gallery index]], [[screens/Gallery album (SCR-018)|Gallery album]], [[screens/People listing (SCR-019)|People listing]], [[screens/Person profile (SCR-020)|Person profile]], [[screens/Documents and downloads (SCR-021)|Documents and downloads]], [[screens/Contact and enquiry (SCR-022)|Contact and enquiry]], [[screens/Legal and policy page (SCR-023)|Legal and policy page]], [[screens/Site search results (no workflow yet) (SCR-024)|Site search results (no workflow yet)]], [[screens/Page not found or gone (SCR-025)|Page not found or gone]], [[screens/Personal data request form (SCR-026)|Personal data request form]]
- M2: [[screens/Fund or campaign page (SCR-027)|Fund or campaign page]], [[screens/Donation form (SCR-028)|Donation form]], [[screens/Donation outcome (SCR-029)|Donation outcome]], [[screens/Bank transfer pledge (SCR-030)|Bank transfer pledge]], [[screens/Recurring donation management (no workflow yet) (SCR-031)|Recurring donation management (no workflow yet)]], [[screens/Donor recognition (no workflow yet) (SCR-032)|Donor recognition (no workflow yet)]], [[screens/Shop catalogue (SCR-033)|Shop catalogue]], [[screens/Product page (SCR-034)|Product page]], [[screens/Cart (SCR-035)|Cart]], [[screens/Checkout (SCR-036)|Checkout]], [[screens/Order outcome and status (SCR-037)|Order outcome and status]], [[screens/Digital download (SCR-038)|Digital download]]
- M3: [[screens/Enquiry and orientation registration (SCR-039)|Enquiry and orientation registration]]

### [[surfaces/Trust site|Trust site]] (5)

- M2: [[screens/Trust home (SCR-040)|Trust home]], [[screens/Trust content page (SCR-041)|Trust content page]], [[screens/Trust fund or campaign page (SCR-042)|Trust fund or campaign page]], [[screens/Trust donation form (SCR-043)|Trust donation form]], [[screens/Trust donation outcome (SCR-044)|Trust donation outcome]]

### [[surfaces/Family portal|Family portal]] (16)

- M3: [[screens/Family sign-in and registration (SCR-077)|Family sign-in and registration]], [[screens/Family home (SCR-078)|Family home]], [[screens/Household profile and guardians (SCR-079)|Household profile and guardians]], [[screens/Guardian invitation (SCR-080)|Guardian invitation]], [[screens/Child details (SCR-081)|Child details]], [[screens/Start application (SCR-082)|Start application]], [[screens/Application form step (SCR-083)|Application form step]], [[screens/Document checklist and upload (SCR-084)|Document checklist and upload]], [[screens/Declaration and signature (SCR-085)|Declaration and signature]], [[screens/Application fee payment (SCR-086)|Application fee payment]], [[screens/Application status and requests (SCR-087)|Application status and requests]], [[screens/Assessment booking (SCR-088)|Assessment booking]], [[screens/Offer and response (SCR-089)|Offer and response]], [[screens/Consent forms (SCR-090)|Consent forms]]
- M4: [[screens/Enrolled family home (no workflow yet) (SCR-091)|Enrolled family home (no workflow yet)]], [[screens/Notification preferences (no workflow yet) (SCR-092)|Notification preferences (no workflow yet)]]

### [[surfaces/Staff CMS|Staff CMS]] (33)

- M1: [[screens/Staff sign-in (SCR-045)|Staff sign-in]], [[screens/Account recovery (SCR-046)|Account recovery]], [[screens/Staff dashboard and work queue (SCR-047)|Staff dashboard and work queue]], [[screens/Content list (SCR-048)|Content list]], [[screens/Content editor (SCR-049)|Content editor]], [[screens/Version compare and review (SCR-050)|Version compare and review]], [[screens/Publishing schedule (SCR-051)|Publishing schedule]], [[screens/Media library (SCR-052)|Media library]], [[screens/Navigation and site settings (SCR-053)|Navigation and site settings]], [[screens/Enquiry inbox (SCR-054)|Enquiry inbox]], [[screens/Redirect manager (SCR-055)|Redirect manager]], [[screens/Migration import report (SCR-056)|Migration import report]], [[screens/Image checks (SCR-108)|Image checks]]
- M2: [[screens/Fund and campaign editor (SCR-057)|Fund and campaign editor]], [[screens/Donations and donors (SCR-058)|Donations and donors]], [[screens/Donation detail (SCR-059)|Donation detail]], [[screens/Payment exceptions (SCR-060)|Payment exceptions]], [[screens/Settlement export (SCR-061)|Settlement export]], [[screens/Fundraising and shop reports (SCR-062)|Fundraising and shop reports]], [[screens/Product editor (SCR-063)|Product editor]], [[screens/Orders list (SCR-064)|Orders list]], [[screens/Order detail and fulfilment (SCR-065)|Order detail and fulfilment]], [[screens/Stock adjustments (SCR-066)|Stock adjustments]], [[screens/Sponsorship pledges (no workflow yet) (SCR-067)|Sponsorship pledges (no workflow yet)]]
- M3: [[screens/Admissions queue (SCR-068)|Admissions queue]], [[screens/Application review (SCR-069)|Application review]], [[screens/Assessment scheduling (SCR-070)|Assessment scheduling]], [[screens/Assessment scorecard (SCR-071)|Assessment scorecard]], [[screens/Decision and offer (SCR-072)|Decision and offer]], [[screens/Capacity and wait pool (SCR-073)|Capacity and wait pool]], [[screens/Enrolment transition (SCR-074)|Enrolment transition]], [[screens/Household record and guardian restrictions (SCR-075)|Household record and guardian restrictions]], [[screens/Orientation registrations (SCR-076)|Orientation registrations]]

### [[surfaces/Administration|Administration]] (15)

- M1: [[screens/Staff accounts (SCR-093)|Staff accounts]], [[screens/Roles and permission bundles (SCR-094)|Roles and permission bundles]], [[screens/MFA reset approvals (SCR-095)|MFA reset approvals]], [[screens/Configuration (SCR-096)|Configuration]], [[screens/Pending configuration approvals (SCR-097)|Pending configuration approvals]], [[screens/Workflow definitions (SCR-098)|Workflow definitions]], [[screens/Audit log (SCR-099)|Audit log]], [[screens/Sites (SCR-100)|Sites]], [[screens/Notification templates and outbox (SCR-101)|Notification templates and outbox]], [[screens/Personal data requests (SCR-102)|Personal data requests]]
- M2: [[screens/Legal entities and receipt templates (SCR-103)|Legal entities and receipt templates]]
- M3: [[screens/Application form designer (SCR-104)|Application form designer]], [[screens/Document checklist rules (SCR-105)|Document checklist rules]], [[screens/Admissions calendar (SCR-106)|Admissions calendar]], [[screens/Retention and deletion (SCR-107)|Retention and deletion]]

## Gaps in the inventory

Screens no workflow passes through: [[screens/Site search results (no workflow yet) (SCR-024)|Site search results (no workflow yet)]], [[screens/Recurring donation management (no workflow yet) (SCR-031)|Recurring donation management (no workflow yet)]], [[screens/Donor recognition (no workflow yet) (SCR-032)|Donor recognition (no workflow yet)]], [[screens/Sponsorship pledges (no workflow yet) (SCR-067)|Sponsorship pledges (no workflow yet)]], [[screens/Enrolled family home (no workflow yet) (SCR-091)|Enrolled family home (no workflow yet)]], [[screens/Notification preferences (no workflow yet) (SCR-092)|Notification preferences (no workflow yet)]].

## Files

| Area | Files | Connections out |
| --- | --- | --- |
| [[areas/Specification\|Specification]] | 6 | 0 |
| [[areas/Tests\|Tests]] | 74 | 201 |
| [[areas/UX\|UX]] | 27 | 67 |
| [[areas/Migration\|Migration]] | 5 | 4 |
| [[areas/Engineering records\|Engineering records]] | 59 | 535 |
| [[areas/Application\|Application]] | 277 | 772 |
| [[areas/Tools\|Tools]] | 14 | 42 |
| [[areas/Harness\|Harness]] | 7 | 24 |
| [[areas/Delivery\|Delivery]] | 2 | 7 |
| [[areas/Other\|Other]] | 18 | 55 |

## Recent changes

- 2026-10-21 [[changes/2026-10|3a56260]] feat(m2): the shop with catalogue, checkout, stock, orders and refunds (F-045 to F-049, A-070, A-071) (36 files)
- 2026-10-20 [[changes/2026-10|59158d6]] docs: staging verification of the donation fix and the exceptions view (83dfd03) (3 files)
- 2026-10-20 [[changes/2026-10|5554a76]] feat(m2): the payment exceptions view (F-086, R-304, AC-185) (14 files)
- 2026-10-20 [[changes/2026-10|6c230fc]] fix(m2): payment purposes are wired statically, and the mailer and audit writer kept on the process (D-099) (9 files)
- 2026-10-20 [[changes/2026-10|3834d82]] feat(m2): the payment service with a development gateway, and one-time donations with receipts (F-038 to F-041, D-098, A-067 to A-069) (44 files)
- 2026-10-20 [[changes/2026-10|0684ff6]] docs: Milestone 1 exit check of the local build (51 of 51 criteria classified) (1 files)
- 2026-10-20 [[changes/2026-10|c7fb9c1]] docs: staging fixture clean-up; the SEO check passes again (AC-041) (1 files)
- 2026-10-20 [[changes/2026-10|6bbc553]] docs: staging deploy and verification of 5be54c9 (F-029, F-037, F-035, A-062, A-066) (3 files)
- 2026-10-20 [[changes/2026-10|0ee27e2]] feat(m1): site search, the Trust site tree, legal page drafts and development-only image assumptions (F-029, F-037, F-035, A-062 to A-066) (34 files)
- 2026-10-19 [[changes/2026-10|58722a0]] docs: staging deploy of 29fec34 (F-020 image-check screen, SCR-108) (1 files)
- 2026-10-19 [[changes/2026-10|e1f78ec]] feat(m1): F-020 image-check screen in the admin: the worklist with thumbnails and the answers side by side (SCR-108, A-061) (14 files)
- 2026-10-16 [[changes/2026-10|16f6152]] fix(docs): release runbook back to LF line endings; step 11's report path written out (1 files)
- 2026-10-16 [[changes/2026-10|c45f8c1]] feat(m1): F-020 image-check worklist: the used images not yet public, most important first (5 files)
- 2026-10-15 [[changes/2026-10|3d670ce]] docs(m1): F-035 first drafts of the privacy policy, terms of use, cookie policy and enquiry notice (D-095) (6 files)
- 2026-10-15 [[changes/2026-10|e5078a9]] docs: D-096 on staging (e0d7a7a): 11 Instagram cards on the 7 reel items (2 files)
- 2026-10-15 [[changes/2026-10|f91367d]] feat(m1): F-032 the 11 Instagram reels import as "Watch on Instagram" cards, not embeds (D-096) (7 files)
- 2026-10-15 [[changes/2026-10|b1d47bb]] docs: staging deploy of e2351a0 (staff draft preview, A-060) (1 files)
- 2026-10-15 [[changes/2026-10|01e2362]] feat(m1): staff draft preview: staff whose roles cover a site see its draft pages at their public addresses (A-060) (6 files)
- 2026-10-15 [[changes/2026-10|4329e10]] docs: 2026-10-15 work verified by a fresh-context verifier (a432d26); the six D-097 targets written out (1 files)
- 2026-10-15 [[changes/2026-10|bdc457e]] docs: F-015 on staging (d7155bc): AC-019 PASS; the D-097 reload recorded (3 files)

## Unlinked files

Files with no connection in or out. Each is either self-contained or missing a link.

- [[files/.dockerignore.md|.dockerignore]]
- [[files/Iman_Academy_Digital_Platform_PRD_v0.2.docx.md|Iman_Academy_Digital_Platform_PRD_v0.2.docx]]
- [[files/src/migrations/20260924_070555_staff_sign_in.json.md|src/migrations/20260924_070555_staff_sign_in.json]]
- [[files/src/migrations/20260924_072200_system_administrator_flag.json.md|src/migrations/20260924_072200_system_administrator_flag.json]]
- [[files/src/migrations/20260924_082217_roles_sites_audit.json.md|src/migrations/20260924_082217_roles_sites_audit.json]]
- [[files/src/migrations/20260924_104605_pages_workflows.json.md|src/migrations/20260924_104605_pages_workflows.json]]
- [[files/src/migrations/20260924_111533_page_address_unique.json.md|src/migrations/20260924_111533_page_address_unique.json]]
- [[files/src/migrations/20260926_171434_config_service.json.md|src/migrations/20260926_171434_config_service.json]]
- [[files/src/migrations/20260926_174752_outbox.json.md|src/migrations/20260926_174752_outbox.json]]
- [[files/src/migrations/20260927_033247_publish_schedules.json.md|src/migrations/20260927_033247_publish_schedules.json]]
- [[files/src/migrations/20260927_073722_site_settings.json.md|src/migrations/20260927_073722_site_settings.json]]
- [[files/src/migrations/20260928_071551_stories.json.md|src/migrations/20260928_071551_stories.json]]
- [[files/src/migrations/20260930_065303_redirects.json.md|src/migrations/20260930_065303_redirects.json]]
- [[files/src/migrations/20260930_082815_import_legacy_source.json.md|src/migrations/20260930_082815_import_legacy_source.json]]
- [[files/src/migrations/20260930_084102_import_fingerprint.json.md|src/migrations/20260930_084102_import_fingerprint.json]]
- [[files/src/migrations/20261001_052734_media_library.json.md|src/migrations/20261001_052734_media_library.json]]
- [[files/src/migrations/20261001_061312_media_sizes.json.md|src/migrations/20261001_061312_media_sizes.json]]
- [[files/src/migrations/20261005_125735_forms.json.md|src/migrations/20261005_125735_forms.json]]
- [[files/src/migrations/20261006_092209_programmes.json.md|src/migrations/20261006_092209_programmes.json]]
- [[files/src/migrations/20261006_123915_people.json.md|src/migrations/20261006_123915_people.json]]
- [[files/src/migrations/20261006_132249_documents.json.md|src/migrations/20261006_132249_documents.json]]
- [[files/src/migrations/20261006_162810_events.json.md|src/migrations/20261006_162810_events.json]]
- [[files/src/migrations/20261006_165857_publications.json.md|src/migrations/20261006_165857_publications.json]]
- [[files/src/migrations/20261006_172213_arabic_text.json.md|src/migrations/20261006_172213_arabic_text.json]]
- [[files/src/migrations/20261014_132451_migration_inventory.json.md|src/migrations/20261014_132451_migration_inventory.json]]
- [[files/src/migrations/20261015_055750_testimonials.json.md|src/migrations/20261015_055750_testimonials.json]]
- [[files/src/migrations/20261020_061233_search_config.json.md|src/migrations/20261020_061233_search_config.json]]
- [[files/src/migrations/20261020_085651_payments_and_fundraising.json.md|src/migrations/20261020_085651_payments_and_fundraising.json]]
- [[files/src/migrations/20261020_100644_payment_exceptions.json.md|src/migrations/20261020_100644_payment_exceptions.json]]
- [[files/src/migrations/20261020_113228_shop.json.md|src/migrations/20261020_113228_shop.json]]
- [[files/src/modules/identity/policy.test.ts.md|src/modules/identity/policy.test.ts]]

## Broken references

Relative links or imports that point at a file that does not exist.

- none
