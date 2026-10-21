---
path: "src/modules/access/policy.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 4019
lines: 96
commits: 1
first_commit: 2026-09-24
last_commit: "2026-09-24 fda6846"
---
# policy.ts

`src/modules/access/policy.ts` in **Application**. [Open the file](../../../../../src/modules/access/policy.ts).

## Screens and workflows

Screens: [[screens/Household record and guardian restrictions (SCR-075)|Household record and guardian restrictions]], [[screens/Staff accounts (SCR-093)|Staff accounts]], [[screens/Roles and permission bundles (SCR-094)|Roles and permission bundles]]

## Links to

- [[files/src/modules/access/permissions.ts.md|src/modules/access/permissions.ts]] (import, line 7)

## Linked from

- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (mention, line 55)
- [[files/src/app/(frontend)/staff/security/page.tsx.md|src/app/(frontend)/staff/security/page.tsx]] (import, line 12)
- [[files/src/collections/ConfigChanges.ts.md|src/collections/ConfigChanges.ts]] (import, line 17)
- [[files/src/collections/DocumentFiles.ts.md|src/collections/DocumentFiles.ts]] (import, line 11)
- [[files/src/collections/Documents.ts.md|src/collections/Documents.ts]] (import, line 11)
- [[files/src/collections/Donations.ts.md|src/collections/Donations.ts]] (import, line 12)
- [[files/src/collections/Events.ts.md|src/collections/Events.ts]] (import, line 11)
- [[files/src/collections/Forms.ts.md|src/collections/Forms.ts]] (import, line 11)
- [[files/src/collections/FormSubmissions.ts.md|src/collections/FormSubmissions.ts]] (import, line 10)
- [[files/src/collections/Funds.ts.md|src/collections/Funds.ts]] (import, line 17)
- [[files/src/collections/Media.ts.md|src/collections/Media.ts]] (import, line 24)
- [[files/src/collections/MigrationInventory.ts.md|src/collections/MigrationInventory.ts]] (import, line 14)
- [[files/src/collections/Orders.ts.md|src/collections/Orders.ts]] (import, line 17)
- [[files/src/collections/OutboxMessages.ts.md|src/collections/OutboxMessages.ts]] (import, line 12)
- [[files/src/collections/Pages.ts.md|src/collections/Pages.ts]] (import, line 15)
- [[files/src/collections/People.ts.md|src/collections/People.ts]] (import, line 11)
- [[files/src/collections/Products.ts.md|src/collections/Products.ts]] (import, line 19)
- [[files/src/collections/Publications.ts.md|src/collections/Publications.ts]] (import, line 10)
- [[files/src/collections/PublishSchedules.ts.md|src/collections/PublishSchedules.ts]] (import, line 10)
- [[files/src/collections/Receipts.ts.md|src/collections/Receipts.ts]] (import, line 10)
- [[files/src/collections/Redirects.ts.md|src/collections/Redirects.ts]] (import, line 22)
- [[files/src/collections/SiteSettings.ts.md|src/collections/SiteSettings.ts]] (import, line 10)
- [[files/src/collections/Stories.ts.md|src/collections/Stories.ts]] (import, line 16)
- [[files/src/collections/StoryTaxonomies.ts.md|src/collections/StoryTaxonomies.ts]] (import, line 11)
- [[files/src/collections/Testimonials.ts.md|src/collections/Testimonials.ts]] (import, line 17)
- [[files/src/collections/Users.ts.md|src/collections/Users.ts]] (import, line 18)
- [[files/src/collections/WorkflowEvents.ts.md|src/collections/WorkflowEvents.ts]] (import, line 8)
- [[files/src/modules/access/payload-access.ts.md|src/modules/access/payload-access.ts]] (import, line 6)
- [[files/src/modules/access/policy.test.ts.md|src/modules/access/policy.test.ts]] (import, line 5)
- [[files/src/modules/cms/enquiries.ts.md|src/modules/cms/enquiries.ts]] (import, line 8)
- [[files/src/modules/cms/media-worklist-staff.ts.md|src/modules/cms/media-worklist-staff.ts]] (import, line 10)
- [[files/src/modules/cms/preview.ts.md|src/modules/cms/preview.ts]] (import, line 10)
- [[files/src/modules/commerce/admin/ShopOrdersView.tsx.md|src/modules/commerce/admin/ShopOrdersView.tsx]] (import, line 11)
- [[files/src/modules/commerce/endpoints.ts.md|src/modules/commerce/endpoints.ts]] (import, line 9)
- [[files/src/modules/config/access.ts.md|src/modules/config/access.ts]] (import, line 9)
- [[files/src/modules/identity/payload-strategy.ts.md|src/modules/identity/payload-strategy.ts]] (import, line 8)
- [[files/src/modules/identity/policy.ts.md|src/modules/identity/policy.ts]] (mention, line 11)
- [[files/src/modules/payments/admin/PaymentExceptionsView.tsx.md|src/modules/payments/admin/PaymentExceptionsView.tsx]] (import, line 10)
- [[files/src/modules/workflow/collection.ts.md|src/modules/workflow/collection.ts]] (import, line 19)
- [[files/src/modules/workflow/engine.ts.md|src/modules/workflow/engine.ts]] (import, line 7)
- [[files/src/modules/workflow/notifications.ts.md|src/modules/workflow/notifications.ts]] (import, line 10)
- [[files/src/modules/workflow/schedule.ts.md|src/modules/workflow/schedule.ts]] (import, line 22)
- [[files/src/modules/workflow/service.ts.md|src/modules/workflow/service.ts]] (import, line 17)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (import, line 55)

## Changes

- 2026-09-24 [[changes/2026-09|fda6846]] feat(m1): roles, can() and the audit core (F-022, F-027 core, slice S1 part 2) (+95 -0)
