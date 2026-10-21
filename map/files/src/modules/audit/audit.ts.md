---
path: "src/modules/audit/audit.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 7372
lines: 184
commits: 9
first_commit: 2026-09-24
last_commit: "2026-10-21 3a56260"
---
# audit.ts

`src/modules/audit/audit.ts` in **Application**. [Open the file](../../../../../src/modules/audit/audit.ts).

## Screens and workflows

Screens: [[screens/Version compare and review (SCR-050)|Version compare and review]], [[screens/MFA reset approvals (SCR-095)|MFA reset approvals]], [[screens/Pending configuration approvals (SCR-097)|Pending configuration approvals]], [[screens/Audit log (SCR-099)|Audit log]]

## Links to

- none

## Linked from

- [[files/engineering/content/policies/README.md.md|engineering/content/policies/README.md]] (mention, line 49)
- [[files/src/collections/AuditEvents.ts.md|src/collections/AuditEvents.ts]] (import, line 9)
- [[files/src/collections/ConfigChanges.ts.md|src/collections/ConfigChanges.ts]] (import, line 18)
- [[files/src/collections/Forms.ts.md|src/collections/Forms.ts]] (import, line 12)
- [[files/src/collections/FormSubmissions.ts.md|src/collections/FormSubmissions.ts]] (import, line 11)
- [[files/src/collections/Funds.ts.md|src/collections/Funds.ts]] (import, line 18)
- [[files/src/collections/LegalEntities.ts.md|src/collections/LegalEntities.ts]] (import, line 10)
- [[files/src/collections/Media.ts.md|src/collections/Media.ts]] (import, line 25)
- [[files/src/collections/MigrationInventory.ts.md|src/collections/MigrationInventory.ts]] (import, line 15)
- [[files/src/collections/Products.ts.md|src/collections/Products.ts]] (import, line 20)
- [[files/src/collections/Redirects.ts.md|src/collections/Redirects.ts]] (import, line 23)
- [[files/src/collections/Roles.ts.md|src/collections/Roles.ts]] (import, line 10)
- [[files/src/collections/Sites.ts.md|src/collections/Sites.ts]] (import, line 8)
- [[files/src/collections/SiteSettings.ts.md|src/collections/SiteSettings.ts]] (import, line 11)
- [[files/src/collections/StoryTaxonomies.ts.md|src/collections/StoryTaxonomies.ts]] (import, line 12)
- [[files/src/collections/Testimonials.ts.md|src/collections/Testimonials.ts]] (import, line 18)
- [[files/src/collections/Users.ts.md|src/collections/Users.ts]] (import, line 19)
- [[files/src/collections/Workflows.ts.md|src/collections/Workflows.ts]] (import, line 10)
- [[files/src/migrations/20260924_082217_roles_sites_audit.ts.md|src/migrations/20260924_082217_roles_sites_audit.ts]] (import, line 4)
- [[files/src/migrations/20260926_171434_config_service.ts.md|src/migrations/20260926_171434_config_service.ts]] (mention, line 4)
- [[files/src/migrations/20260926_174752_outbox.ts.md|src/migrations/20260926_174752_outbox.ts]] (mention, line 2)
- [[files/src/modules/commerce/orders.ts.md|src/modules/commerce/orders.ts]] (import, line 21)
- [[files/src/modules/identity/sign-in-audit.ts.md|src/modules/identity/sign-in-audit.ts]] (import, line 15)
- [[files/src/modules/workflow/schedule.ts.md|src/modules/workflow/schedule.ts]] (import, line 23)
- [[files/src/modules/workflow/service.ts.md|src/modules/workflow/service.ts]] (import, line 18)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (import, line 48)
- [[files/tests/int/access.int.test.ts.md|tests/int/access.int.test.ts]] (import, line 252)

## Packages imported

- [[packages/payload|payload]]

## Changes

- 2026-10-21 [[changes/2026-10|3a56260]] feat(m2): the shop with catalogue, checkout, stock, orders and refunds (F-045 to F-049, A-070, A-071) (+2 -0)
- 2026-10-20 [[changes/2026-10|6c230fc]] fix(m2): payment purposes are wired statically, and the mailer and audit writer kept on the process (D-099) (+7 -5)
- 2026-10-20 [[changes/2026-10|3834d82]] feat(m2): the payment service with a development gateway, and one-time donations with receipts (F-038 to F-041, D-098, A-067 to A-069) (+3 -1)
- 2026-09-27 [[changes/2026-09|e0e6405]] fix(m1): review findings on the retry fix, sign-in audit and site shell (+9 -4)
- 2026-09-27 [[changes/2026-09|a406b70]] feat(m1): sign-in and failed sign-in in the audit log (F-027, R-087) (+63 -1)
- 2026-09-26 [[changes/2026-09|b296b38]] feat(m1): email channel and outbox, F-026 part a (D-025, D-063, D-077) (+9 -3)
- 2026-09-26 [[changes/2026-09|0292aee]] feat(m1): configuration service with second approval (F-023; AC-030, AC-031) (+6 -3)
- 2026-09-24 [[changes/2026-09|a148fab]] feat(m1): editorial workflow, block pages and design tokens (F-024, F-010, F-008; slice S1 parts 3 and 4) (+15 -7)
- 2026-09-24 [[changes/2026-09|fda6846]] feat(m1): roles, can() and the audit core (F-022, F-027 core, slice S1 part 2) (+93 -0)
