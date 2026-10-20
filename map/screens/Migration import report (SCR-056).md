---
screen: "SCR-056"
surface: "Staff CMS"
route: "/admin/migration"
milestone: "M1"
status: "proposed"
tags: [screen, surface/staff-cms, milestone/m1]
---
# Migration import report

A screen of the [[surfaces/Staff CMS|Staff CMS]], route `/admin/migration`, M1, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: System administrator, Content reviewer.

## Workflows through this screen

- [[workflows/Cutover with no lost address (J3)|J3 Cutover with no lost address]], step J3.1: Inventory and dispositions are loaded and reviewed
- [[workflows/Cutover with no lost address (J3)|J3 Cutover with no lost address]], step J3.2: Content is imported and counts are reconciled
- [[workflows/Cutover with no lost address (J3)|J3 Cutover with no lost address]], step J3.4: Content is accepted against the baseline templates, then the owner switches DNS

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-005, F-032, F-036.

- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-005, F-032, F-036)
- [[files/engineering/features.md.md|engineering/features.md]] (F-005, F-032, F-036)
- [[files/engineering/features/m1-platform-and-cutover.md.md|engineering/features/m1-platform-and-cutover.md]] (F-005, F-032, F-036)
- [[files/engineering/migration-plan.md.md|engineering/migration-plan.md]] (F-005, F-032, F-036)
- [[files/engineering/open-questions/m0-m1.md.md|engineering/open-questions/m0-m1.md]] (F-005, F-032, F-036)
- [[files/engineering/release-runbook.md.md|engineering/release-runbook.md]] (F-005, F-032, F-036)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-005, F-032, F-036)
- [[files/engineering/requirements/m0-m1.md.md|engineering/requirements/m0-m1.md]] (F-005, F-032, F-036)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-005, F-032, F-036)
- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (F-005, F-032)
- [[files/engineering/reports/audit-wordpress-export-2026-09-24.md.md|engineering/reports/audit-wordpress-export-2026-09-24.md]] (F-005, F-032)
- [[files/engineering/reports/verification-2026-09-30.md.md|engineering/reports/verification-2026-09-30.md]] (F-005, F-032)
- [[files/engineering/reports/verification-2026-10-01.md.md|engineering/reports/verification-2026-10-01.md]] (F-005, F-032)
- [[files/engineering/reports/verification-2026-10-14.md.md|engineering/reports/verification-2026-10-14.md]] (F-005, F-032)
- [[files/engineering/test-strategy.md.md|engineering/test-strategy.md]] (F-005, F-036)
- [[files/tests/int/wp-import.int.test.ts.md|tests/int/wp-import.int.test.ts]] (F-005, F-032)
- [[files/engineering/architecture.md.md|engineering/architecture.md]] (F-032)
- [[files/engineering/features/m0-foundations.md.md|engineering/features/m0-foundations.md]] (F-005)
- [[files/engineering/features/m1-site-and-content.md.md|engineering/features/m1-site-and-content.md]] (F-032)
- [[files/engineering/flags.md.md|engineering/flags.md]] (F-036)
- [[files/engineering/infrastructure.md.md|engineering/infrastructure.md]] (F-036)
- [[files/engineering/reports/dry-run-wordpress-2026-09-26.md.md|engineering/reports/dry-run-wordpress-2026-09-26.md]] (F-032)
- [[files/engineering/reports/m1-exit-check-2026-10-20.md.md|engineering/reports/m1-exit-check-2026-10-20.md]] (F-036)
- [[files/engineering/reports/verification-2026-09-28.md.md|engineering/reports/verification-2026-09-28.md]] (F-032)
- [[files/engineering/reports/verification-2026-10-04.md.md|engineering/reports/verification-2026-10-04.md]] (F-032)
- [[files/engineering/reports/verification-2026-10-06.md.md|engineering/reports/verification-2026-10-06.md]] (F-032)
- [[files/engineering/reports/verification-2026-10-15.md.md|engineering/reports/verification-2026-10-15.md]] (F-005)
- [[files/engineering/telemetry.md.md|engineering/telemetry.md]] (F-032)
- [[files/src/collections/Media.ts.md|src/collections/Media.ts]] (F-032)
- [[files/src/collections/MigrationInventory.ts.md|src/collections/MigrationInventory.ts]] (F-005)
- [[files/src/collections/Redirects.ts.md|src/collections/Redirects.ts]] (F-005)
- [[files/src/migrations/20260930_082815_import_legacy_source.ts.md|src/migrations/20260930_082815_import_legacy_source.ts]] (F-032)
- [[files/src/migrations/20260930_084102_import_fingerprint.ts.md|src/migrations/20260930_084102_import_fingerprint.ts]] (F-032)
- [[files/src/migrations/20261014_132451_migration_inventory.ts.md|src/migrations/20261014_132451_migration_inventory.ts]] (F-005)
- [[files/src/modules/cms/legacy-source.ts.md|src/modules/cms/legacy-source.ts]] (F-032)
- [[files/src/modules/cms/media-worklist.test.ts.md|src/modules/cms/media-worklist.test.ts]] (F-032)
- [[files/src/modules/cms/media-worklist.ts.md|src/modules/cms/media-worklist.ts]] (F-032)
- [[files/src/modules/cms/media.ts.md|src/modules/cms/media.ts]] (F-032)
- [[files/src/modules/cms/redirect-check.test.ts.md|src/modules/cms/redirect-check.test.ts]] (F-005)
- [[files/src/modules/cms/redirect-check.ts.md|src/modules/cms/redirect-check.ts]] (F-005)
- [[files/src/modules/cms/site-settings.ts.md|src/modules/cms/site-settings.ts]] (F-032)
- [[files/src/modules/migration/csv.ts.md|src/modules/migration/csv.ts]] (F-005)
- [[files/src/modules/migration/inventory-table.test.ts.md|src/modules/migration/inventory-table.test.ts]] (F-005)
- [[files/src/modules/migration/inventory-table.ts.md|src/modules/migration/inventory-table.ts]] (F-005)
- [[files/src/modules/migration/inventory.test.ts.md|src/modules/migration/inventory.test.ts]] (F-005)
- [[files/src/modules/migration/inventory.ts.md|src/modules/migration/inventory.ts]] (F-005)
- [[files/src/modules/migration/legacy-addresses.test.ts.md|src/modules/migration/legacy-addresses.test.ts]] (F-005)
- [[files/src/modules/migration/legacy-addresses.ts.md|src/modules/migration/legacy-addresses.ts]] (F-005)
- [[files/src/modules/migration/wordpress/builders.test.ts.md|src/modules/migration/wordpress/builders.test.ts]] (F-032)
- [[files/src/modules/migration/wordpress/cornerstone.ts.md|src/modules/migration/wordpress/cornerstone.ts]] (F-032)
- [[files/src/modules/migration/wordpress/dry-run.test.ts.md|src/modules/migration/wordpress/dry-run.test.ts]] (F-032)
- [[files/src/modules/migration/wordpress/dry-run.ts.md|src/modules/migration/wordpress/dry-run.ts]] (F-032)
- [[files/src/modules/migration/wordpress/fusion.ts.md|src/modules/migration/wordpress/fusion.ts]] (F-032)
- [[files/src/modules/migration/wordpress/html.test.ts.md|src/modules/migration/wordpress/html.test.ts]] (F-032)
- [[files/src/modules/migration/wordpress/html.ts.md|src/modules/migration/wordpress/html.ts]] (F-032)
- [[files/src/modules/migration/wordpress/load-plan.ts.md|src/modules/migration/wordpress/load-plan.ts]] (F-032)
- [[files/src/modules/migration/wordpress/load.ts.md|src/modules/migration/wordpress/load.ts]] (F-032)
- [[files/src/modules/migration/wordpress/package.ts.md|src/modules/migration/wordpress/package.ts]] (F-032)
- [[files/src/modules/migration/wordpress/read.ts.md|src/modules/migration/wordpress/read.ts]] (F-032)
- [[files/src/modules/migration/wordpress/to-payload.test.ts.md|src/modules/migration/wordpress/to-payload.test.ts]] (F-032)
- [[files/src/modules/migration/wordpress/to-payload.ts.md|src/modules/migration/wordpress/to-payload.ts]] (F-032)
- [[files/src/modules/migration/wordpress/types.ts.md|src/modules/migration/wordpress/types.ts]] (F-032)
- [[files/src/payload-types.ts.md|src/payload-types.ts]] (F-005)
- [[files/src/scripts/inventory-check.ts.md|src/scripts/inventory-check.ts]] (F-005)
- [[files/src/scripts/inventory-dispose.ts.md|src/scripts/inventory-dispose.ts]] (F-005)
- [[files/src/scripts/inventory-from-package.ts.md|src/scripts/inventory-from-package.ts]] (F-005)
- [[files/src/scripts/inventory-load.ts.md|src/scripts/inventory-load.ts]] (F-005)
- [[files/src/scripts/inventory-table-check.ts.md|src/scripts/inventory-table-check.ts]] (F-005)
- [[files/src/scripts/redirects-load.ts.md|src/scripts/redirects-load.ts]] (F-005)
- [[files/src/scripts/wp-import-dry-run.ts.md|src/scripts/wp-import-dry-run.ts]] (F-032)
- [[files/src/scripts/wp-import.ts.md|src/scripts/wp-import.ts]] (F-032)
- [[files/tests/int/migration-inventory.int.test.ts.md|tests/int/migration-inventory.int.test.ts]] (F-005)
