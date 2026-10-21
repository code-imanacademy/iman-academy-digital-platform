---
path: "src/migrations/index.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 7319
lines: 178
commits: 26
first_commit: 2026-09-24
last_commit: "2026-10-21 3a56260"
---
# index.ts

`src/migrations/index.ts` in **Application**. [Open the file](../../../../src/migrations/index.ts).

## Links to

- [[files/src/migrations/20260924_063629_initial.ts.md|src/migrations/20260924_063629_initial.ts]] (import, line 1)
- [[files/src/migrations/20260924_070555_staff_sign_in.ts.md|src/migrations/20260924_070555_staff_sign_in.ts]] (import, line 2)
- [[files/src/migrations/20260924_072200_system_administrator_flag.ts.md|src/migrations/20260924_072200_system_administrator_flag.ts]] (import, line 3)
- [[files/src/migrations/20260924_082217_roles_sites_audit.ts.md|src/migrations/20260924_082217_roles_sites_audit.ts]] (import, line 4)
- [[files/src/migrations/20260924_104605_pages_workflows.ts.md|src/migrations/20260924_104605_pages_workflows.ts]] (import, line 5)
- [[files/src/migrations/20260924_111533_page_address_unique.ts.md|src/migrations/20260924_111533_page_address_unique.ts]] (import, line 6)
- [[files/src/migrations/20260926_171434_config_service.ts.md|src/migrations/20260926_171434_config_service.ts]] (import, line 7)
- [[files/src/migrations/20260926_174752_outbox.ts.md|src/migrations/20260926_174752_outbox.ts]] (import, line 8)
- [[files/src/migrations/20260927_033247_publish_schedules.ts.md|src/migrations/20260927_033247_publish_schedules.ts]] (import, line 9)
- [[files/src/migrations/20260927_073722_site_settings.ts.md|src/migrations/20260927_073722_site_settings.ts]] (import, line 10)
- [[files/src/migrations/20260928_071551_stories.ts.md|src/migrations/20260928_071551_stories.ts]] (import, line 11)
- [[files/src/migrations/20260930_065303_redirects.ts.md|src/migrations/20260930_065303_redirects.ts]] (import, line 12)
- [[files/src/migrations/20260930_082815_import_legacy_source.ts.md|src/migrations/20260930_082815_import_legacy_source.ts]] (import, line 13)
- [[files/src/migrations/20260930_084102_import_fingerprint.ts.md|src/migrations/20260930_084102_import_fingerprint.ts]] (import, line 14)
- [[files/src/migrations/20261001_052734_media_library.ts.md|src/migrations/20261001_052734_media_library.ts]] (import, line 15)
- [[files/src/migrations/20261001_061312_media_sizes.ts.md|src/migrations/20261001_061312_media_sizes.ts]] (import, line 16)
- [[files/src/migrations/20261005_125735_forms.ts.md|src/migrations/20261005_125735_forms.ts]] (import, line 17)
- [[files/src/migrations/20261006_092209_programmes.ts.md|src/migrations/20261006_092209_programmes.ts]] (import, line 18)
- [[files/src/migrations/20261006_123915_people.ts.md|src/migrations/20261006_123915_people.ts]] (import, line 19)
- [[files/src/migrations/20261006_132249_documents.ts.md|src/migrations/20261006_132249_documents.ts]] (import, line 20)
- [[files/src/migrations/20261006_162810_events.ts.md|src/migrations/20261006_162810_events.ts]] (import, line 21)
- [[files/src/migrations/20261006_165857_publications.ts.md|src/migrations/20261006_165857_publications.ts]] (import, line 22)
- [[files/src/migrations/20261006_172213_arabic_text.ts.md|src/migrations/20261006_172213_arabic_text.ts]] (import, line 23)
- [[files/src/migrations/20261014_132451_migration_inventory.ts.md|src/migrations/20261014_132451_migration_inventory.ts]] (import, line 24)
- [[files/src/migrations/20261015_055750_testimonials.ts.md|src/migrations/20261015_055750_testimonials.ts]] (import, line 25)
- [[files/src/migrations/20261020_061233_search_config.ts.md|src/migrations/20261020_061233_search_config.ts]] (import, line 26)
- [[files/src/migrations/20261020_085651_payments_and_fundraising.ts.md|src/migrations/20261020_085651_payments_and_fundraising.ts]] (import, line 27)
- [[files/src/migrations/20261020_100644_payment_exceptions.ts.md|src/migrations/20261020_100644_payment_exceptions.ts]] (import, line 28)
- [[files/src/migrations/20261020_113228_shop.ts.md|src/migrations/20261020_113228_shop.ts]] (import, line 29)

## Linked from

- none

## Changes

- 2026-10-21 [[changes/2026-10|3a56260]] feat(m2): the shop with catalogue, checkout, stock, orders and refunds (F-045 to F-049, A-070, A-071) (+7 -1)
- 2026-10-20 [[changes/2026-10|5554a76]] feat(m2): the payment exceptions view (F-086, R-304, AC-185) (+7 -1)
- 2026-10-20 [[changes/2026-10|3834d82]] feat(m2): the payment service with a development gateway, and one-time donations with receipts (F-038 to F-041, D-098, A-067 to A-069) (+7 -1)
- 2026-10-20 [[changes/2026-10|0ee27e2]] feat(m1): site search, the Trust site tree, legal page drafts and development-only image assumptions (F-029, F-037, F-035, A-062 to A-066) (+7 -1)
- 2026-10-15 [[changes/2026-10|5653ccc]] feat(m1): F-015 testimonials with consent state: published only with consent recorded (D-094, A-059; AC-019) (+7 -1)
- 2026-10-14 [[changes/2026-10|187c244]] feat(m0): F-005 the migration inventory table, loaded from the approved files (MG-019; A-058; AC-006) (+7 -1)
- 2026-10-06 [[changes/2026-10|07b70e9]] feat(m1): F-019 Arabic beside English: lang="ar", right to left, in the Arabic face (A-057; AC-023) (+7 -1)
- 2026-10-06 [[changes/2026-10|978435d]] feat(m1): F-017 publications catalogue: title, authors, edition and ISBN, no sale in Milestone 1 (A-056; AC-021) (+7 -1)
- 2026-10-06 [[changes/2026-10|0c56ca3]] feat(m1): F-013 events: upcoming until they end, then kept at their address (A-055; AC-017) (+7 -1)
- 2026-10-06 [[changes/2026-10|39b8141]] feat(m1): F-018 documents and downloads: a stable address that serves the current version (A-054; AC-022) (+7 -1)
- and 16 earlier changes
