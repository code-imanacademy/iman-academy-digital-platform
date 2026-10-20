---
path: "engineering/decisions-architecture.md"
group: "Engineering records"
tags: [area/engineering, ext/md]
bytes: 61948
lines: 353
commits: 16
first_commit: 2026-09-23
last_commit: "2026-10-20 6c230fc"
---
# decisions-architecture.md

`engineering/decisions-architecture.md` in **Engineering records**. [Open the file](../../../engineering/decisions-architecture.md).

## Screens and workflows

Screens: [[screens/Home (SCR-001)|Home]], [[screens/Standard content page (SCR-002)|Standard content page]], [[screens/Admissions information page (SCR-003)|Admissions information page]], [[screens/Programme page (SCR-004)|Programme page]], [[screens/Student Life pathway page (SCR-005)|Student Life pathway page]], [[screens/Section landing page (SCR-006)|Section landing page]], [[screens/Support Us landing (SCR-007)|Support Us landing]], [[screens/Support option page (SCR-008)|Support option page]], [[screens/News and stories index (SCR-009)|News and stories index]], [[screens/Story collection page (SCR-010)|Story collection page]], [[screens/Story article (SCR-011)|Story article]], [[screens/Event detail (SCR-013)|Event detail]], [[screens/Publication detail (SCR-016)|Publication detail]], [[screens/Gallery index (SCR-017)|Gallery index]], [[screens/Gallery album (SCR-018)|Gallery album]], [[screens/Documents and downloads (SCR-021)|Documents and downloads]], [[screens/Contact and enquiry (SCR-022)|Contact and enquiry]], [[screens/Legal and policy page (SCR-023)|Legal and policy page]], [[screens/Page not found or gone (SCR-025)|Page not found or gone]], [[screens/Personal data request form (SCR-026)|Personal data request form]], [[screens/Fund or campaign page (SCR-027)|Fund or campaign page]], [[screens/Donation form (SCR-028)|Donation form]], [[screens/Donation outcome (SCR-029)|Donation outcome]], [[screens/Bank transfer pledge (SCR-030)|Bank transfer pledge]], [[screens/Donor recognition (no workflow yet) (SCR-032)|Donor recognition (no workflow yet)]], [[screens/Cart (SCR-035)|Cart]], [[screens/Checkout (SCR-036)|Checkout]], [[screens/Order outcome and status (SCR-037)|Order outcome and status]], [[screens/Digital download (SCR-038)|Digital download]], [[screens/Enquiry and orientation registration (SCR-039)|Enquiry and orientation registration]], [[screens/Trust home (SCR-040)|Trust home]], [[screens/Trust content page (SCR-041)|Trust content page]], [[screens/Trust fund or campaign page (SCR-042)|Trust fund or campaign page]], [[screens/Trust donation form (SCR-043)|Trust donation form]], [[screens/Trust donation outcome (SCR-044)|Trust donation outcome]], [[screens/Staff sign-in (SCR-045)|Staff sign-in]], [[screens/Account recovery (SCR-046)|Account recovery]], [[screens/Staff dashboard and work queue (SCR-047)|Staff dashboard and work queue]], [[screens/Content list (SCR-048)|Content list]], [[screens/Content editor (SCR-049)|Content editor]], [[screens/Version compare and review (SCR-050)|Version compare and review]], [[screens/Publishing schedule (SCR-051)|Publishing schedule]], [[screens/Media library (SCR-052)|Media library]], [[screens/Navigation and site settings (SCR-053)|Navigation and site settings]], [[screens/Enquiry inbox (SCR-054)|Enquiry inbox]], [[screens/Redirect manager (SCR-055)|Redirect manager]], [[screens/Migration import report (SCR-056)|Migration import report]], [[screens/Fund and campaign editor (SCR-057)|Fund and campaign editor]], [[screens/Donations and donors (SCR-058)|Donations and donors]], [[screens/Donation detail (SCR-059)|Donation detail]], [[screens/Payment exceptions (SCR-060)|Payment exceptions]], [[screens/Product editor (SCR-063)|Product editor]], [[screens/Admissions queue (SCR-068)|Admissions queue]], [[screens/Application review (SCR-069)|Application review]], [[screens/Decision and offer (SCR-072)|Decision and offer]], [[screens/Capacity and wait pool (SCR-073)|Capacity and wait pool]], [[screens/Household record and guardian restrictions (SCR-075)|Household record and guardian restrictions]], [[screens/Orientation registrations (SCR-076)|Orientation registrations]], [[screens/Family sign-in and registration (SCR-077)|Family sign-in and registration]], [[screens/Household profile and guardians (SCR-079)|Household profile and guardians]], [[screens/Guardian invitation (SCR-080)|Guardian invitation]], [[screens/Document checklist and upload (SCR-084)|Document checklist and upload]], [[screens/Application fee payment (SCR-086)|Application fee payment]], [[screens/Application status and requests (SCR-087)|Application status and requests]], [[screens/Offer and response (SCR-089)|Offer and response]], [[screens/Notification preferences (no workflow yet) (SCR-092)|Notification preferences (no workflow yet)]], [[screens/Staff accounts (SCR-093)|Staff accounts]], [[screens/Roles and permission bundles (SCR-094)|Roles and permission bundles]], [[screens/MFA reset approvals (SCR-095)|MFA reset approvals]], [[screens/Configuration (SCR-096)|Configuration]], [[screens/Pending configuration approvals (SCR-097)|Pending configuration approvals]], [[screens/Workflow definitions (SCR-098)|Workflow definitions]], [[screens/Audit log (SCR-099)|Audit log]], [[screens/Sites (SCR-100)|Sites]], [[screens/Notification templates and outbox (SCR-101)|Notification templates and outbox]], [[screens/Personal data requests (SCR-102)|Personal data requests]], [[screens/Legal entities and receipt templates (SCR-103)|Legal entities and receipt templates]], [[screens/Document checklist rules (SCR-105)|Document checklist rules]], [[screens/Admissions calendar (SCR-106)|Admissions calendar]], [[screens/Image checks (SCR-108)|Image checks]]

## Links to

- [[files/.claude/rules/platform-guardrails.md.md|.claude/rules/platform-guardrails.md]] (mention, line 337)
- [[files/engineering/architecture.md.md|engineering/architecture.md]] (mention, line 10)
- [[files/engineering/environments.md.md|engineering/environments.md]] (mention, line 222)
- [[files/engineering/infrastructure.md.md|engineering/infrastructure.md]] (mention, line 304)
- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (mention, line 247)
- [[files/engineering/migration/url-inventory.csv.md|engineering/migration/url-inventory.csv]] (mention, line 289)
- [[files/engineering/scope.md.md|engineering/scope.md]] (mention, line 10)
- [[files/Iman_Academy_Digital_Platform_PRD_v1.0.docx.md|Iman_Academy_Digital_Platform_PRD_v1.0.docx]] (cites, line 28)
- [[files/src/modules/cms/redirect-lookup.ts.md|src/modules/cms/redirect-lookup.ts]] (mention, line 291)
- [[files/src/modules/payments/money.ts.md|src/modules/payments/money.ts]] (mention, line 339)
- [[files/src/modules/payments/purposes.ts.md|src/modules/payments/purposes.ts]] (mention, line 352)
- [[files/src/modules/workflow/collection.ts.md|src/modules/workflow/collection.ts]] (mention, line 277)
- [[files/src/modules/workflow/schedule.ts.md|src/modules/workflow/schedule.ts]] (mention, line 257)
- [[files/src/modules/workflow/service.ts.md|src/modules/workflow/service.ts]] (mention, line 259)
- [[files/src/proxy.ts.md|src/proxy.ts]] (mention, line 291)
- [[files/src/scripts/worker.ts.md|src/scripts/worker.ts]] (mention, line 256)

## Linked from

- [[files/engineering/analytics.md.md|engineering/analytics.md]] (mention, line 8)
- [[files/engineering/architecture.md.md|engineering/architecture.md]] (mention, line 13)
- [[files/engineering/dependencies.md.md|engineering/dependencies.md]] (mention, line 8)
- [[files/engineering/environments.md.md|engineering/environments.md]] (mention, line 8)
- [[files/engineering/flags.md.md|engineering/flags.md]] (mention, line 8)
- [[files/engineering/infrastructure.md.md|engineering/infrastructure.md]] (mention, line 8)
- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (mention, line 8)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (mention, line 8)
- [[files/engineering/reports/review-2026-09-23.md.md|engineering/reports/review-2026-09-23.md]] (mention, line 25)
- [[files/engineering/reports/verification-2026-10-20-m2-recheck.md.md|engineering/reports/verification-2026-10-20-m2-recheck.md]] (mention, line 7)
- [[files/engineering/reports/verification-2026-10-20-m2.md.md|engineering/reports/verification-2026-10-20-m2.md]] (mention, line 7)
- [[files/engineering/telemetry.md.md|engineering/telemetry.md]] (mention, line 8)
- [[files/engineering/test-strategy.md.md|engineering/test-strategy.md]] (mention, line 8)

## Changes

- 2026-10-20 [[changes/2026-10|6c230fc]] fix(m2): payment purposes are wired statically, and the mailer and audit writer kept on the process (D-099) (+6 -0)
- 2026-10-20 [[changes/2026-10|3834d82]] feat(m2): the payment service with a development gateway, and one-time donations with receipts (F-038 to F-041, D-098, A-067 to A-069) (+13 -0)
- 2026-10-05 [[changes/2026-10|1a5247f]] fix(m1): F-028 re-review and staging findings: restore target names its proxy header; plain message for a missing field (+1 -1)
- 2026-10-05 [[changes/2026-10|e42c945]] fix(m1): F-028 review findings: trust a client-address header only where the environment names it (+2 -1)
- 2026-10-05 [[changes/2026-10|912c00c]] feat(m1): F-028 slice 1, enquiry and contact forms (D-092, A-050; AC-038, AC-039) (+17 -0)
- 2026-10-01 [[changes/2026-10|3bee8f6]] feat(m1): D-089 pages publish while their images wait; only publishers answer "shows a student" (+1 -1)
- 2026-10-01 [[changes/2026-10|fd74262]] feat(m1): F-020 the media library, and the import's images (D-086; AC-024; F-032) (+16 -0)
- 2026-09-30 [[changes/2026-09|4b98d99]] fix(m1): F-031 redirects give Next an absolute Location (found on staging) (+1 -1)
- 2026-09-30 [[changes/2026-09|3c55e53]] feat(m1): redirect management, slice 1 (F-031; R-091, R-044, AC-042, SCR-025, SCR-055; D-083) (+15 -0)
- 2026-09-28 [[changes/2026-09|a23f1ee]] feat(m1): news and stories (F-012; R-072, SCR-009, SCR-010, SCR-011; D-082) (+14 -0)
- and 6 earlier changes
