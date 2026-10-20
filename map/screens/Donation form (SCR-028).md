---
screen: "SCR-028"
surface: "Public site"
route: "/en/donate"
milestone: "M2"
status: "proposed"
tags: [screen, surface/public-site, milestone/m2]
---
# Donation form

A screen of the [[surfaces/Public site|Public site]], route `/en/donate`, M2, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: Donor.

## Workflows through this screen

- [[workflows/Donor gives to a fund or campaign (J-DON)|J-DON Donor gives to a fund or campaign]], step J-DON.2: Enters the amount, donor details and privacy choice
- [[workflows/Donor gives to a fund or campaign (J-DON)|J-DON Donor gives to a fund or campaign]], step J-DON.3: Pays through the gateway's hosted entry

## Replaces on the current site

- nothing (a new screen)

## Built in

- [[files/src/app/(frontend)/en/donate/page.tsx.md|src/app/(frontend)/en/donate/page.tsx]]

## Specified in

Features: F-040, F-042, F-043, F-087.

- [[files/src/app/(frontend)/api/donate/route.ts.md|src/app/(frontend)/api/donate/route.ts]] (names this screen) (F-040)
- [[files/src/app/(frontend)/en/donate/page.tsx.md|src/app/(frontend)/en/donate/page.tsx]] (names this screen) (F-040)
- [[files/src/collections/Pages.ts.md|src/collections/Pages.ts]] (names this screen) (F-040)
- [[files/src/components/site/donate.tsx.md|src/components/site/donate.tsx]] (names this screen) (F-040)
- [[files/src/modules/fundraising/donate.ts.md|src/modules/fundraising/donate.ts]] (names this screen) (F-040)
- [[files/src/modules/fundraising/funds.ts.md|src/modules/fundraising/funds.ts]] (names this screen)
- [[files/engineering/features.md.md|engineering/features.md]] (F-040, F-042, F-043, F-087)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-040, F-042, F-043, F-087)
- [[files/engineering/requirements/m2-acceptance.md.md|engineering/requirements/m2-acceptance.md]] (F-040, F-042, F-043, F-087)
- [[files/engineering/requirements/m2-requirements.md.md|engineering/requirements/m2-requirements.md]] (F-040, F-042, F-043, F-087)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-040, F-042, F-043, F-087)
- [[files/engineering/architecture.md.md|engineering/architecture.md]] (F-040, F-042, F-087)
- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (F-040, F-042, F-087)
- [[files/engineering/open-questions/m2.md.md|engineering/open-questions/m2.md]] (F-040, F-042, F-043)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-040, F-042)
- [[files/engineering/reports/drafting-findings-2026-09-23.md.md|engineering/reports/drafting-findings-2026-09-23.md]] (F-040, F-087)
- [[files/engineering/reports/review-2026-09-23-2.md.md|engineering/reports/review-2026-09-23-2.md]] (F-042, F-087)
- [[files/engineering/open-questions/m0-m1.md.md|engineering/open-questions/m0-m1.md]] (F-040)
- [[files/engineering/reports/review-2026-09-23.md.md|engineering/reports/review-2026-09-23.md]] (F-087)
- [[files/engineering/reports/verification-2026-10-20-m2-recheck.md.md|engineering/reports/verification-2026-10-20-m2-recheck.md]] (F-040)
- [[files/engineering/reports/verification-2026-10-20-m2.md.md|engineering/reports/verification-2026-10-20-m2.md]] (F-040)
- [[files/src/app/(frontend)/en/donate/result/page.tsx.md|src/app/(frontend)/en/donate/result/page.tsx]] (F-040)
- [[files/src/app/(frontend)/en/support-us/give/[slug]/page.tsx.md|src/app/(frontend)/en/support-us/give/[slug]/page.tsx]] (F-040)
- [[files/src/collections/Donations.ts.md|src/collections/Donations.ts]] (F-040)
- [[files/src/modules/access/permissions.ts.md|src/modules/access/permissions.ts]] (F-040)
- [[files/src/modules/cms/site-settings.ts.md|src/modules/cms/site-settings.ts]] (F-040)
- [[files/src/modules/config/keys.ts.md|src/modules/config/keys.ts]] (F-040)
- [[files/src/modules/fundraising/receipts.ts.md|src/modules/fundraising/receipts.ts]] (F-040)
- [[files/src/payload-types.ts.md|src/payload-types.ts]] (F-040)
- [[files/tests/int/fundraising.int.test.ts.md|tests/int/fundraising.int.test.ts]] (F-040)
