---
path: "engineering/features/m1-platform-and-cutover.md"
group: "Engineering records"
tags: [area/engineering, ext/md]
bytes: 37085
lines: 377
commits: 28
first_commit: 2026-09-23
last_commit: "2026-10-06 8dbe237"
---
# m1-platform-and-cutover.md

`engineering/features/m1-platform-and-cutover.md` in **Engineering records**. [Open the file](../../../../engineering/features/m1-platform-and-cutover.md).

## Screens and workflows

Workflows: [[workflows/Prospective parent discovers and enquires (J1)|J1 Prospective parent discovers and enquires]], [[workflows/Staff publish through the workflow (J2)|J2 Staff publish through the workflow]], [[workflows/Cutover with no lost address (J3)|J3 Cutover with no lost address]]

Screens: [[screens/Home (SCR-001)|Home]], [[screens/Standard content page (SCR-002)|Standard content page]], [[screens/Admissions information page (SCR-003)|Admissions information page]], [[screens/Programme page (SCR-004)|Programme page]], [[screens/Student Life pathway page (SCR-005)|Student Life pathway page]], [[screens/Section landing page (SCR-006)|Section landing page]], [[screens/Support Us landing (SCR-007)|Support Us landing]], [[screens/Support option page (SCR-008)|Support option page]], [[screens/News and stories index (SCR-009)|News and stories index]], [[screens/Story collection page (SCR-010)|Story collection page]], [[screens/Story article (SCR-011)|Story article]], [[screens/Events listing (SCR-012)|Events listing]], [[screens/Event detail (SCR-013)|Event detail]], [[screens/Testimonials (SCR-014)|Testimonials]], [[screens/Publications catalogue (SCR-015)|Publications catalogue]], [[screens/Publication detail (SCR-016)|Publication detail]], [[screens/Gallery index (SCR-017)|Gallery index]], [[screens/Gallery album (SCR-018)|Gallery album]], [[screens/People listing (SCR-019)|People listing]], [[screens/Person profile (SCR-020)|Person profile]], [[screens/Documents and downloads (SCR-021)|Documents and downloads]], [[screens/Contact and enquiry (SCR-022)|Contact and enquiry]], [[screens/Legal and policy page (SCR-023)|Legal and policy page]], [[screens/Site search results (no workflow yet) (SCR-024)|Site search results (no workflow yet)]], [[screens/Page not found or gone (SCR-025)|Page not found or gone]], [[screens/Enquiry and orientation registration (SCR-039)|Enquiry and orientation registration]], [[screens/Trust home (SCR-040)|Trust home]], [[screens/Trust content page (SCR-041)|Trust content page]], [[screens/Trust fund or campaign page (SCR-042)|Trust fund or campaign page]], [[screens/Trust donation form (SCR-043)|Trust donation form]], [[screens/Trust donation outcome (SCR-044)|Trust donation outcome]], [[screens/Staff sign-in (SCR-045)|Staff sign-in]], [[screens/Account recovery (SCR-046)|Account recovery]], [[screens/Staff dashboard and work queue (SCR-047)|Staff dashboard and work queue]], [[screens/Content list (SCR-048)|Content list]], [[screens/Content editor (SCR-049)|Content editor]], [[screens/Version compare and review (SCR-050)|Version compare and review]], [[screens/Publishing schedule (SCR-051)|Publishing schedule]], [[screens/Media library (SCR-052)|Media library]], [[screens/Navigation and site settings (SCR-053)|Navigation and site settings]], [[screens/Enquiry inbox (SCR-054)|Enquiry inbox]], [[screens/Redirect manager (SCR-055)|Redirect manager]], [[screens/Migration import report (SCR-056)|Migration import report]], [[screens/Fund and campaign editor (SCR-057)|Fund and campaign editor]], [[screens/Admissions queue (SCR-068)|Admissions queue]], [[screens/Household record and guardian restrictions (SCR-075)|Household record and guardian restrictions]], [[screens/Orientation registrations (SCR-076)|Orientation registrations]], [[screens/Family sign-in and registration (SCR-077)|Family sign-in and registration]], [[screens/Guardian invitation (SCR-080)|Guardian invitation]], [[screens/Enrolled family home (no workflow yet) (SCR-091)|Enrolled family home (no workflow yet)]], [[screens/Notification preferences (no workflow yet) (SCR-092)|Notification preferences (no workflow yet)]], [[screens/Staff accounts (SCR-093)|Staff accounts]], [[screens/Roles and permission bundles (SCR-094)|Roles and permission bundles]], [[screens/MFA reset approvals (SCR-095)|MFA reset approvals]], [[screens/Configuration (SCR-096)|Configuration]], [[screens/Pending configuration approvals (SCR-097)|Pending configuration approvals]], [[screens/Workflow definitions (SCR-098)|Workflow definitions]], [[screens/Audit log (SCR-099)|Audit log]], [[screens/Sites (SCR-100)|Sites]], [[screens/Notification templates and outbox (SCR-101)|Notification templates and outbox]], [[screens/Legal entities and receipt templates (SCR-103)|Legal entities and receipt templates]], [[screens/Image checks (SCR-108)|Image checks]]

## Links to

- [[files/.claude/rules/platform-guardrails.md.md|.claude/rules/platform-guardrails.md]] (mention, line 39)
- [[files/.claude/rules/wordpress-migration.md.md|.claude/rules/wordpress-migration.md]] (mention, line 232)
- [[files/engineering/features/m1-site-and-content.md.md|engineering/features/m1-site-and-content.md]] (mention, line 12)
- [[files/engineering/scope.md.md|engineering/scope.md]] (mention, line 12)
- [[files/Iman_Academy_Digital_Platform_PRD_v1.0.docx.md|Iman_Academy_Digital_Platform_PRD_v1.0.docx]] (cites, line 17)
- [[files/Iman_Academy_Open_Questions_v0.2.docx.md|Iman_Academy_Open_Questions_v0.2.docx]] (cites, line 317)
- [[files/src/collections/PublishSchedules.ts.md|src/collections/PublishSchedules.ts]] (mention, line 120)
- [[files/src/collections/Roles.ts.md|src/collections/Roles.ts]] (mention, line 55)
- [[files/src/collections/Sites.ts.md|src/collections/Sites.ts]] (mention, line 55)
- [[files/src/collections/Users.ts.md|src/collections/Users.ts]] (mention, line 33)
- [[files/src/collections/WorkflowEvents.ts.md|src/collections/WorkflowEvents.ts]] (mention, line 98)
- [[files/src/collections/Workflows.ts.md|src/collections/Workflows.ts]] (mention, line 98)
- [[files/src/modules/access/defaults.ts.md|src/modules/access/defaults.ts]] (mention, line 55)
- [[files/src/modules/access/permissions.ts.md|src/modules/access/permissions.ts]] (mention, line 55)
- [[files/src/modules/access/policy.test.ts.md|src/modules/access/policy.test.ts]] (mention, line 55)
- [[files/src/modules/access/policy.ts.md|src/modules/access/policy.ts]] (mention, line 55)
- [[files/src/modules/identity/accounts.ts.md|src/modules/identity/accounts.ts]] (mention, line 33)
- [[files/src/modules/identity/auth.ts.md|src/modules/identity/auth.ts]] (mention, line 33)
- [[files/src/modules/identity/payload-strategy.ts.md|src/modules/identity/payload-strategy.ts]] (mention, line 33)
- [[files/src/modules/identity/policy.ts.md|src/modules/identity/policy.ts]] (mention, line 33)
- [[files/src/modules/identity/sign-in-audit.ts.md|src/modules/identity/sign-in-audit.ts]] (mention, line 145)
- [[files/src/modules/migration/wordpress/yoast.ts.md|src/modules/migration/wordpress/yoast.ts]] (mention, line 209)
- [[files/src/modules/workflow/admin/WorkflowPanel.tsx.md|src/modules/workflow/admin/WorkflowPanel.tsx]] (mention, line 120)
- [[files/src/modules/workflow/admin/WorkQueue.tsx.md|src/modules/workflow/admin/WorkQueue.tsx]] (mention, line 120)
- [[files/src/modules/workflow/engine.test.ts.md|src/modules/workflow/engine.test.ts]] (mention, line 98)
- [[files/src/modules/workflow/engine.ts.md|src/modules/workflow/engine.ts]] (mention, line 98)
- [[files/src/modules/workflow/schedule.test.ts.md|src/modules/workflow/schedule.test.ts]] (mention, line 120)
- [[files/src/modules/workflow/schedule.ts.md|src/modules/workflow/schedule.ts]] (mention, line 120)
- [[files/src/modules/workflow/service.ts.md|src/modules/workflow/service.ts]] (mention, line 98)
- [[files/src/proxy.ts.md|src/proxy.ts]] (mention, line 230)
- [[files/src/scripts/seo-check.ts.md|src/scripts/seo-check.ts]] (mention, line 209)
- [[files/src/scripts/worker.ts.md|src/scripts/worker.ts]] (mention, line 120)
- [[files/tests/int/access.int.test.ts.md|tests/int/access.int.test.ts]] (mention, line 55)
- [[files/tests/int/identity.int.test.ts.md|tests/int/identity.int.test.ts]] (mention, line 33)
- [[files/tests/int/schedule.int.test.ts.md|tests/int/schedule.int.test.ts]] (mention, line 120)
- [[files/tests/int/workflow.int.test.ts.md|tests/int/workflow.int.test.ts]] (mention, line 98)

## Linked from

- [[files/engineering/features.md.md|engineering/features.md]] (link, line 38)
- [[files/engineering/reports/verification-2026-09-26.md.md|engineering/reports/verification-2026-09-26.md]] (mention, line 35)

## Changes

- 2026-10-06 [[changes/2026-10|8dbe237]] docs: F-033 on staging (cc2388c): AC-045 PASS except the click in a real browser; deploy log brought up to date (+1 -1)
- 2026-10-06 [[changes/2026-10|9070faf]] feat(m1): F-033 the operations application link in the footer, from configuration (A-051; AC-045) (+2 -2)
- 2026-10-05 [[changes/2026-10|d8909ac]] docs: F-028 slice 1 on staging (d1c8cc4): AC-039 PASS, AC-038 PASS except real-mailbox delivery and the browser check (+1 -1)
- 2026-10-04 [[changes/2026-10|bd6dda7]] docs: F-030 slice 2 verified on staging by a fresh-context verifier (f802023) (+1 -1)
- 2026-10-04 [[changes/2026-10|f0c2adf]] docs: F-030 slice 2 on staging (f802023): 20 drafts carry their Yoast search text, AC-041 PASS (+1 -1)
- 2026-10-04 [[changes/2026-10|db2cdf8]] feat(m1): F-030 slice 2, the import carries the Yoast search descriptions and titles (D-090) (+1 -1)
- 2026-10-03 [[changes/2026-10|491d1ad]] docs: F-030 slice 1 verified on staging by a fresh-context verifier (1380f7c) (+1 -1)
- 2026-10-03 [[changes/2026-10|b6bf72d]] feat(m1): F-030 slice 1, search engines: canonical, previews, structured data, sitemap (A-049) (+1 -1)
- 2026-10-01 [[changes/2026-10|fc3afcb]] docs: F-020 verified on staging (1,200 images, none public until checked; A-048 redirects live) (+1 -1)
- 2026-09-30 [[changes/2026-09|7acd831]] docs: F-032 slice B and F-005 slice B on staging (106 drafts, 113 redirects; AC-042 waits for publishing) (+1 -1)
- and 18 earlier changes
