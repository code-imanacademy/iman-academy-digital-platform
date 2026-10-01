---
path: "src/payload.config.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 5492
lines: 142
commits: 13
first_commit: 2026-09-24
last_commit: "2026-10-01 fd74262"
---
# payload.config.ts

`src/payload.config.ts` in **Application**. [Open the file](../../../src/payload.config.ts).

## Screens and workflows

Screens: [[screens/Gallery album (SCR-018)|Gallery album]], [[screens/Contact and enquiry (SCR-022)|Contact and enquiry]], [[screens/Staff dashboard and work queue (SCR-047)|Staff dashboard and work queue]], [[screens/Content editor (SCR-049)|Content editor]], [[screens/Publishing schedule (SCR-051)|Publishing schedule]], [[screens/Media library (SCR-052)|Media library]], [[screens/Enquiry inbox (SCR-054)|Enquiry inbox]], [[screens/Household record and guardian restrictions (SCR-075)|Household record and guardian restrictions]], [[screens/Staff accounts (SCR-093)|Staff accounts]], [[screens/Roles and permission bundles (SCR-094)|Roles and permission bundles]], [[screens/Notification templates and outbox (SCR-101)|Notification templates and outbox]]

## Links to

- [[files/src/collections/AuditEvents.ts.md|src/collections/AuditEvents.ts]] (import, line 11)
- [[files/src/collections/ConfigChanges.ts.md|src/collections/ConfigChanges.ts]] (import, line 12)
- [[files/src/collections/ConfigValues.ts.md|src/collections/ConfigValues.ts]] (import, line 13)
- [[files/src/collections/Media.ts.md|src/collections/Media.ts]] (import, line 14)
- [[files/src/collections/OutboxAttempts.ts.md|src/collections/OutboxAttempts.ts]] (import, line 15)
- [[files/src/collections/OutboxMessages.ts.md|src/collections/OutboxMessages.ts]] (import, line 16)
- [[files/src/collections/Pages.ts.md|src/collections/Pages.ts]] (import, line 17)
- [[files/src/collections/PublishSchedules.ts.md|src/collections/PublishSchedules.ts]] (import, line 18)
- [[files/src/collections/Redirects.ts.md|src/collections/Redirects.ts]] (import, line 19)
- [[files/src/collections/Roles.ts.md|src/collections/Roles.ts]] (import, line 20)
- [[files/src/collections/Sites.ts.md|src/collections/Sites.ts]] (import, line 24)
- [[files/src/collections/SiteSettings.ts.md|src/collections/SiteSettings.ts]] (import, line 21)
- [[files/src/collections/Stories.ts.md|src/collections/Stories.ts]] (import, line 22)
- [[files/src/collections/StoryTaxonomies.ts.md|src/collections/StoryTaxonomies.ts]] (import, line 23)
- [[files/src/collections/Users.ts.md|src/collections/Users.ts]] (import, line 25)
- [[files/src/collections/WorkflowEvents.ts.md|src/collections/WorkflowEvents.ts]] (import, line 26)
- [[files/src/collections/Workflows.ts.md|src/collections/Workflows.ts]] (import, line 27)
- [[files/src/modules/access/defaults.ts.md|src/modules/access/defaults.ts]] (import, line 28)
- [[files/src/modules/access/protection.ts.md|src/modules/access/protection.ts]] (import, line 29)
- [[files/src/modules/audit/audit.ts.md|src/modules/audit/audit.ts]] (import, line 30)
- [[files/src/modules/cms/site-settings.ts.md|src/modules/cms/site-settings.ts]] (import, line 31)
- [[files/src/modules/notify/mailer.ts.md|src/modules/notify/mailer.ts]] (import, line 32)
- [[files/src/modules/system/env.ts.md|src/modules/system/env.ts]] (import, line 36)
- [[files/src/modules/workflow/notifications.ts.md|src/modules/workflow/notifications.ts]] (import, line 33)
- [[files/src/modules/workflow/schedule.ts.md|src/modules/workflow/schedule.ts]] (import, line 34)
- [[files/src/modules/workflow/service.ts.md|src/modules/workflow/service.ts]] (import, line 35)
- [[files/src/payload-types.ts.md|src/payload-types.ts]] (mention, line 130)

## Linked from

- [[files/engineering/decisions.md.md|engineering/decisions.md]] (mention, line 392)
- [[files/engineering/features/m0-foundations.md.md|engineering/features/m0-foundations.md]] (mention, line 53)
- [[files/README.md.md|README.md]] (link, line 12)
- [[files/tsconfig.json.md|tsconfig.json]] (mention, line 22)

## Packages imported

- [[packages/@payloadcms__db-postgres|@payloadcms/db-postgres]]
- [[packages/@payloadcms__email-nodemailer|@payloadcms/email-nodemailer]]
- [[packages/@payloadcms__richtext-lexical|@payloadcms/richtext-lexical]]
- [[packages/path|path]]
- [[packages/payload|payload]]
- [[packages/url|url]]

## Changes

- 2026-10-01 [[changes/2026-10|fd74262]] feat(m1): F-020 the media library, and the import's images (D-086; AC-024; F-032) (+3 -1)
- 2026-09-30 [[changes/2026-09|3c55e53]] feat(m1): redirect management, slice 1 (F-031; R-091, R-044, AC-042, SCR-025, SCR-055; D-083) (+3 -1)
- 2026-09-28 [[changes/2026-09|a23f1ee]] feat(m1): news and stories (F-012; R-072, SCR-009, SCR-010, SCR-011; D-082) (+6 -1)
- 2026-09-27 [[changes/2026-09|c946c4a]] feat(m1): site shell with editable menu, footer, banner and search defaults (F-009; AC-012, AC-013; D-057, D-080) (+4 -0)
- 2026-09-27 [[changes/2026-09|a406b70]] feat(m1): sign-in and failed sign-in in the audit log (F-027, R-087) (+2 -1)
- 2026-09-27 [[changes/2026-09|68eb888]] feat(m1): scheduled publishing and unpublishing, F-025 (AC-035; D-038, D-078) (+8 -1)
- 2026-09-26 [[changes/2026-09|84e5afe]] feat(m1): workflow notifications and work queue, F-026 part b; review fixes for part a (+23 -0)
- 2026-09-26 [[changes/2026-09|b296b38]] feat(m1): email channel and outbox, F-026 part a (D-025, D-063, D-077) (+26 -1)
- 2026-09-26 [[changes/2026-09|0292aee]] feat(m1): configuration service with second approval (F-023; AC-030, AC-031) (+14 -2)
- 2026-09-24 [[changes/2026-09|a148fab]] feat(m1): editorial workflow, block pages and design tokens (F-024, F-010, F-008; slice S1 parts 3 and 4) (+8 -3)
- and 3 earlier changes
