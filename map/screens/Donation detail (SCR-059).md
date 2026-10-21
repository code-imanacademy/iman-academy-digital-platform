---
screen: "SCR-059"
surface: "Staff CMS"
route: "/admin/collections/donations/[id]"
milestone: "M2"
status: "proposed"
tags: [screen, surface/staff-cms, milestone/m2]
---
# Donation detail

A screen of the [[surfaces/Staff CMS|Staff CMS]], route `/admin/collections/donations/[id]`, M2, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: Fundraising staff, Finance staff.

## Workflows through this screen

- [[workflows/Donor gives to a fund or campaign (J-DON)|J-DON Donor gives to a fund or campaign]], step J-DON.5: Receives the acknowledgement and receipt after confirmed payment
- [[workflows/Trust staff publish Trust content and campaigns (J-TRUST)|J-TRUST Trust staff publish Trust content and campaigns]], step J-TRUST.6: The receipt is issued from the Trust's legal entity and template
- [[workflows/Finance staff reconcile donations and payments (J-RECON)|J-RECON Finance staff reconcile donations and payments]], step J-RECON.2: Investigates a pending, failed, mismatched or rejected-webhook item, which is resolved only by gateway verification
- [[workflows/Finance staff reconcile donations and payments (J-RECON)|J-RECON Finance staff reconcile donations and payments]], step J-RECON.3: Verifies bank-transfer evidence, if the owner keeps bank transfers
- [[workflows/Finance staff reconcile donations and payments (J-RECON)|J-RECON Finance staff reconcile donations and payments]], step J-RECON.4: Reissues a receipt where needed, with history kept

## Replaces on the current site

- nothing (a new screen)

## Built in

- no route file yet

## Specified in

Features: F-041, F-042, F-049.

- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-041, F-042, F-049)
- [[files/engineering/features.md.md|engineering/features.md]] (F-041, F-042, F-049)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-041, F-042, F-049)
- [[files/engineering/open-questions/m2.md.md|engineering/open-questions/m2.md]] (F-041, F-042, F-049)
- [[files/engineering/requirements/m2-acceptance.md.md|engineering/requirements/m2-acceptance.md]] (F-041, F-042, F-049)
- [[files/engineering/requirements/m2-requirements.md.md|engineering/requirements/m2-requirements.md]] (F-041, F-042, F-049)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-041, F-042, F-049)
- [[files/engineering/architecture.md.md|engineering/architecture.md]] (F-041, F-042)
- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (F-041, F-042)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (F-041, F-049)
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]] (F-049)
- [[files/engineering/reports/drafting-findings-2026-09-23.md.md|engineering/reports/drafting-findings-2026-09-23.md]] (F-041)
- [[files/engineering/reports/review-2026-09-23-2.md.md|engineering/reports/review-2026-09-23-2.md]] (F-042)
- [[files/engineering/reports/verification-2026-10-20-m2-recheck.md.md|engineering/reports/verification-2026-10-20-m2-recheck.md]] (F-041)
- [[files/engineering/reports/verification-2026-10-20-m2.md.md|engineering/reports/verification-2026-10-20-m2.md]] (F-041)
- [[files/src/collections/Orders.ts.md|src/collections/Orders.ts]] (F-049)
- [[files/src/collections/Receipts.ts.md|src/collections/Receipts.ts]] (F-041)
- [[files/src/modules/access/permissions.ts.md|src/modules/access/permissions.ts]] (F-049)
- [[files/src/modules/commerce/admin/ShopActions.tsx.md|src/modules/commerce/admin/ShopActions.tsx]] (F-049)
- [[files/src/modules/commerce/admin/ShopOrdersView.tsx.md|src/modules/commerce/admin/ShopOrdersView.tsx]] (F-049)
- [[files/src/modules/commerce/endpoints.ts.md|src/modules/commerce/endpoints.ts]] (F-049)
- [[files/src/modules/commerce/orders.ts.md|src/modules/commerce/orders.ts]] (F-049)
- [[files/src/modules/fundraising/receipts.ts.md|src/modules/fundraising/receipts.ts]] (F-041)
- [[files/src/modules/notify/templates.ts.md|src/modules/notify/templates.ts]] (F-041)
- [[files/src/modules/payments/service.ts.md|src/modules/payments/service.ts]] (F-049)
- [[files/tests/int/fundraising.int.test.ts.md|tests/int/fundraising.int.test.ts]] (F-041)
- [[files/tests/int/shop.int.test.ts.md|tests/int/shop.int.test.ts]] (F-049)
