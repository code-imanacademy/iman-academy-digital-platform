---
screen: "SCR-029"
surface: "Public site"
route: "/en/donate/result"
milestone: "M2"
status: "proposed"
tags: [screen, surface/public-site, milestone/m2]
---
# Donation outcome

A screen of the [[surfaces/Public site|Public site]], route `/en/donate/result`, M2, proposed. Defined in [[files/engineering/ux/screens.md.md|the screen inventory]].

Users: Donor.

## Workflows through this screen

- [[workflows/Donor gives to a fund or campaign (J-DON)|J-DON Donor gives to a fund or campaign]], step J-DON.4: Sees the outcome: confirmed, pending, failed or cancelled
- [[workflows/Donor gives to a fund or campaign (J-DON)|J-DON Donor gives to a fund or campaign]], step J-DON.5: Receives the acknowledgement and receipt after confirmed payment

## Replaces on the current site

- nothing (a new screen)

## Built in

- [[files/src/app/(frontend)/en/donate/result/page.tsx.md|src/app/(frontend)/en/donate/result/page.tsx]]

## Specified in

Features: F-040, F-038, F-041.

- [[files/src/app/(frontend)/en/donate/result/page.tsx.md|src/app/(frontend)/en/donate/result/page.tsx]] (names this screen) (F-040)
- [[files/src/collections/Pages.ts.md|src/collections/Pages.ts]] (names this screen) (F-040)
- [[files/src/modules/fundraising/funds.ts.md|src/modules/fundraising/funds.ts]] (names this screen)
- [[files/engineering/architecture.md.md|engineering/architecture.md]] (F-040, F-038, F-041)
- [[files/engineering/decisions-architecture.md.md|engineering/decisions-architecture.md]] (F-040, F-038, F-041)
- [[files/engineering/decisions.md.md|engineering/decisions.md]] (F-040, F-038, F-041)
- [[files/engineering/features.md.md|engineering/features.md]] (F-040, F-038, F-041)
- [[files/engineering/features/m2.md.md|engineering/features/m2.md]] (F-040, F-038, F-041)
- [[files/engineering/open-questions/m2.md.md|engineering/open-questions/m2.md]] (F-040, F-038, F-041)
- [[files/engineering/reports/verification-2026-10-20-m2-recheck.md.md|engineering/reports/verification-2026-10-20-m2-recheck.md]] (F-040, F-038, F-041)
- [[files/engineering/reports/verification-2026-10-20-m2.md.md|engineering/reports/verification-2026-10-20-m2.md]] (F-040, F-038, F-041)
- [[files/engineering/requirements/m2-acceptance.md.md|engineering/requirements/m2-acceptance.md]] (F-040, F-038, F-041)
- [[files/engineering/requirements/m2-requirements.md.md|engineering/requirements/m2-requirements.md]] (F-040, F-038, F-041)
- [[files/engineering/scope.md.md|engineering/scope.md]] (F-040, F-038, F-041)
- [[files/engineering/reports/drafting-findings-2026-09-23.md.md|engineering/reports/drafting-findings-2026-09-23.md]] (F-040, F-041)
- [[files/src/modules/access/permissions.ts.md|src/modules/access/permissions.ts]] (F-040, F-038)
- [[files/src/modules/fundraising/receipts.ts.md|src/modules/fundraising/receipts.ts]] (F-040, F-041)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (F-038, F-041)
- [[files/tests/int/fundraising.int.test.ts.md|tests/int/fundraising.int.test.ts]] (F-040, F-041)
- [[files/engineering/features/m0-foundations.md.md|engineering/features/m0-foundations.md]] (F-038)
- [[files/engineering/features/m3.md.md|engineering/features/m3.md]] (F-038)
- [[files/engineering/features/m4-later.md.md|engineering/features/m4-later.md]] (F-038)
- [[files/engineering/open-questions/m0-m1.md.md|engineering/open-questions/m0-m1.md]] (F-040)
- [[files/engineering/reports/verification-2026-09-26.md.md|engineering/reports/verification-2026-09-26.md]] (F-038)
- [[files/engineering/requirements/cross-cutting.md.md|engineering/requirements/cross-cutting.md]] (F-038)
- [[files/engineering/requirements/m3-requirements.md.md|engineering/requirements/m3-requirements.md]] (F-038)
- [[files/src/app/(frontend)/api/donate/route.ts.md|src/app/(frontend)/api/donate/route.ts]] (F-040)
- [[files/src/app/(frontend)/api/payments/webhook/[provider]/route.ts.md|src/app/(frontend)/api/payments/webhook/[provider]/route.ts]] (F-038)
- [[files/src/app/(frontend)/en/donate/page.tsx.md|src/app/(frontend)/en/donate/page.tsx]] (F-040)
- [[files/src/app/(frontend)/en/support-us/give/[slug]/page.tsx.md|src/app/(frontend)/en/support-us/give/[slug]/page.tsx]] (F-040)
- [[files/src/app/(frontend)/payments/return/[reference]/route.ts.md|src/app/(frontend)/payments/return/[reference]/route.ts]] (F-038)
- [[files/src/collections/Donations.ts.md|src/collections/Donations.ts]] (F-040)
- [[files/src/collections/OutboxMessages.ts.md|src/collections/OutboxMessages.ts]] (F-041)
- [[files/src/collections/Payments.ts.md|src/collections/Payments.ts]] (F-038)
- [[files/src/collections/Receipts.ts.md|src/collections/Receipts.ts]] (F-041)
- [[files/src/components/site/donate.tsx.md|src/components/site/donate.tsx]] (F-040)
- [[files/src/modules/cms/site-settings.ts.md|src/modules/cms/site-settings.ts]] (F-040)
- [[files/src/modules/config/keys.ts.md|src/modules/config/keys.ts]] (F-040)
- [[files/src/modules/fundraising/donate.ts.md|src/modules/fundraising/donate.ts]] (F-040)
- [[files/src/modules/notify/templates.ts.md|src/modules/notify/templates.ts]] (F-041)
- [[files/src/modules/payments/service.ts.md|src/modules/payments/service.ts]] (F-038)
- [[files/src/payload-types.ts.md|src/payload-types.ts]] (F-040)
- [[files/tests/int/payments.int.test.ts.md|tests/int/payments.int.test.ts]] (F-038)
