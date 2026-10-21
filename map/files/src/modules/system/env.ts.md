---
path: "src/modules/system/env.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 5936
lines: 123
commits: 7
first_commit: 2026-09-24
last_commit: "2026-10-05 1a5247f"
---
# env.ts

`src/modules/system/env.ts` in **Application**. [Open the file](../../../../../src/modules/system/env.ts).

## Screens and workflows

Screens: [[screens/Admissions information page (SCR-003)|Admissions information page]], [[screens/Programme page (SCR-004)|Programme page]], [[screens/Contact and enquiry (SCR-022)|Contact and enquiry]], [[screens/Staff dashboard and work queue (SCR-047)|Staff dashboard and work queue]], [[screens/Media library (SCR-052)|Media library]], [[screens/Enquiry inbox (SCR-054)|Enquiry inbox]], [[screens/Notification templates and outbox (SCR-101)|Notification templates and outbox]]

## Links to

- [[files/.env.example.md|.env.example]] (mention, line 99)
- [[files/engineering/environments.md.md|engineering/environments.md]] (mention, line 3)

## Linked from

- [[files/engineering/environments.md.md|engineering/environments.md]] (mention, line 162)
- [[files/engineering/features/m0-foundations.md.md|engineering/features/m0-foundations.md]] (mention, line 53)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (mention, line 124)
- [[files/engineering/reports/verification-2026-10-03.md.md|engineering/reports/verification-2026-10-03.md]] (mention, line 54)
- [[files/src/app/(frontend)/[[...slug]]/page.tsx.md|src/app/(frontend)/[[...slug]]/page.tsx]] (import, line 40)
- [[files/src/app/(frontend)/dev-gateway/[reference]/choose/route.ts.md|src/app/(frontend)/dev-gateway/[reference]/choose/route.ts]] (import, line 20)
- [[files/src/app/(frontend)/dev-gateway/[reference]/page.tsx.md|src/app/(frontend)/dev-gateway/[reference]/page.tsx]] (import, line 14)
- [[files/src/app/(frontend)/en/news-and-stories/events/[slug]/page.tsx.md|src/app/(frontend)/en/news-and-stories/events/[slug]/page.tsx]] (import, line 22)
- [[files/src/app/(frontend)/en/news-and-stories/publications/[slug]/page.tsx.md|src/app/(frontend)/en/news-and-stories/publications/[slug]/page.tsx]] (import, line 21)
- [[files/src/app/(frontend)/en/news-and-stories/stories/[slug]/page.tsx.md|src/app/(frontend)/en/news-and-stories/stories/[slug]/page.tsx]] (import, line 26)
- [[files/src/app/(frontend)/staff/sign-in/page.tsx.md|src/app/(frontend)/staff/sign-in/page.tsx]] (import, line 5)
- [[files/src/app/robots.ts.md|src/app/robots.ts]] (import, line 11)
- [[files/src/app/sitemap.ts.md|src/app/sitemap.ts]] (import, line 11)
- [[files/src/collections/Media.ts.md|src/collections/Media.ts]] (import, line 39)
- [[files/src/components/site/blocks.tsx.md|src/components/site/blocks.tsx]] (import, line 19)
- [[files/src/modules/cms/form-submit.ts.md|src/modules/cms/form-submit.ts]] (import, line 19)
- [[files/src/modules/cms/media-worklist-staff.ts.md|src/modules/cms/media-worklist-staff.ts]] (import, line 11)
- [[files/src/modules/cms/redirect-lookup.ts.md|src/modules/cms/redirect-lookup.ts]] (import, line 10)
- [[files/src/modules/cms/seo.ts.md|src/modules/cms/seo.ts]] (import, line 7)
- [[files/src/modules/commerce/checkout.ts.md|src/modules/commerce/checkout.ts]] (import, line 28)
- [[files/src/modules/fundraising/donate.ts.md|src/modules/fundraising/donate.ts]] (import, line 19)
- [[files/src/modules/fundraising/receipts.ts.md|src/modules/fundraising/receipts.ts]] (import, line 16)
- [[files/src/modules/identity/auth.ts.md|src/modules/identity/auth.ts]] (import, line 20)
- [[files/src/modules/identity/local-mailbox.ts.md|src/modules/identity/local-mailbox.ts]] (import, line 5)
- [[files/src/modules/identity/migrate.ts.md|src/modules/identity/migrate.ts]] (import, line 8)
- [[files/src/modules/notify/mailer.ts.md|src/modules/notify/mailer.ts]] (import, line 14)
- [[files/src/modules/notify/notify.test.ts.md|src/modules/notify/notify.test.ts]] (import, line 6)
- [[files/src/modules/payments/providers/development.ts.md|src/modules/payments/providers/development.ts]] (import, line 13)
- [[files/src/modules/payments/providers/index.ts.md|src/modules/payments/providers/index.ts]] (import, line 7)
- [[files/src/modules/payments/service.ts.md|src/modules/payments/service.ts]] (import, line 37)
- [[files/src/modules/system/env.test.ts.md|src/modules/system/env.test.ts]] (import, line 5)
- [[files/src/modules/workflow/collection.ts.md|src/modules/workflow/collection.ts]] (import, line 18)
- [[files/src/modules/workflow/notifications.ts.md|src/modules/workflow/notifications.ts]] (import, line 13)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (import, line 60)
- [[files/src/scripts/media-assume-dev.ts.md|src/scripts/media-assume-dev.ts]] (import, line 19)
- [[files/src/scripts/media-worklist.ts.md|src/scripts/media-worklist.ts]] (import, line 17)
- [[files/src/scripts/seo-check.ts.md|src/scripts/seo-check.ts]] (import, line 16)
- [[files/tests/int/forms.int.test.ts.md|tests/int/forms.int.test.ts]] (import, line 15)
- [[files/tests/int/fundraising.int.test.ts.md|tests/int/fundraising.int.test.ts]] (import, line 33)
- [[files/tests/int/media.int.test.ts.md|tests/int/media.int.test.ts]] (import, line 503)
- [[files/tests/int/payments.int.test.ts.md|tests/int/payments.int.test.ts]] (import, line 301)

## Packages imported

- [[packages/zod|zod]]

## Changes

- 2026-10-05 [[changes/2026-10|1a5247f]] fix(m1): F-028 re-review and staging findings: restore target names its proxy header; plain message for a missing field (+7 -4)
- 2026-10-05 [[changes/2026-10|e42c945]] fix(m1): F-028 review findings: trust a client-address header only where the environment names it (+14 -1)
- 2026-10-01 [[changes/2026-10|fd74262]] feat(m1): F-020 the media library, and the import's images (D-086; AC-024; F-032) (+5 -1)
- 2026-09-26 [[changes/2026-09|b296b38]] feat(m1): email channel and outbox, F-026 part a (D-025, D-063, D-077) (+14 -1)
- 2026-09-24 [[changes/2026-09|a148fab]] feat(m1): editorial workflow, block pages and design tokens (F-024, F-010, F-008; slice S1 parts 3 and 4) (+4 -2)
- 2026-09-24 [[changes/2026-09|dcf55a7]] feat(m1): staff sign-in with a required second factor (F-021, slice S1 part 1) (+39 -3)
- 2026-09-24 [[changes/2026-09|0204a45]] feat(m0): scaffold the application (F-002) and record D-053 to D-055 (+51 -0)
