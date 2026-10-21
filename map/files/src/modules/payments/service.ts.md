---
path: "src/modules/payments/service.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 24322
lines: 644
commits: 4
first_commit: 2026-10-20
last_commit: "2026-10-21 3a56260"
---
# service.ts

`src/modules/payments/service.ts` in **Application**. [Open the file](../../../../../src/modules/payments/service.ts).

## Screens and workflows

Screens: [[screens/Donation outcome (SCR-029)|Donation outcome]], [[screens/Checkout (SCR-036)|Checkout]], [[screens/Trust donation outcome (SCR-044)|Trust donation outcome]], [[screens/Donation detail (SCR-059)|Donation detail]], [[screens/Payment exceptions (SCR-060)|Payment exceptions]], [[screens/Order detail and fulfilment (SCR-065)|Order detail and fulfilment]], [[screens/Application fee payment (SCR-086)|Application fee payment]]

## Links to

- [[files/.claude/rules/platform-guardrails.md.md|.claude/rules/platform-guardrails.md]] (mention, line 410)
- [[files/src/modules/cms/seo.ts.md|src/modules/cms/seo.ts]] (import, line 36)
- [[files/src/modules/payments/money.ts.md|src/modules/payments/money.ts]] (import, line 39)
- [[files/src/modules/payments/providers/index.ts.md|src/modules/payments/providers/index.ts]] (import, line 40)
- [[files/src/modules/payments/providers/types.ts.md|src/modules/payments/providers/types.ts]] (import, line 41)
- [[files/src/modules/payments/purposes.ts.md|src/modules/payments/purposes.ts]] (import, line 42)
- [[files/src/modules/payments/subject.ts.md|src/modules/payments/subject.ts]] (import, line 43)
- [[files/src/modules/system/env.ts.md|src/modules/system/env.ts]] (import, line 37)
- [[files/src/modules/workflow/service.ts.md|src/modules/workflow/service.ts]] (import, line 38)

## Linked from

- [[files/engineering/reports/verification-2026-10-20-m2.md.md|engineering/reports/verification-2026-10-20-m2.md]] (mention, line 23)
- [[files/src/app/(frontend)/api/payments/webhook/[provider]/route.ts.md|src/app/(frontend)/api/payments/webhook/[provider]/route.ts]] (import, line 9)
- [[files/src/app/(frontend)/dev-gateway/[reference]/choose/route.ts.md|src/app/(frontend)/dev-gateway/[reference]/choose/route.ts]] (import, line 19)
- [[files/src/app/(frontend)/en/donate/result/page.tsx.md|src/app/(frontend)/en/donate/result/page.tsx]] (import, line 12)
- [[files/src/app/(frontend)/en/shop/order/page.tsx.md|src/app/(frontend)/en/shop/order/page.tsx]] (import, line 11)
- [[files/src/app/(frontend)/payments/return/[reference]/route.ts.md|src/app/(frontend)/payments/return/[reference]/route.ts]] (import, line 9)
- [[files/src/collections/Payments.ts.md|src/collections/Payments.ts]] (mention, line 4)
- [[files/src/modules/commerce/checkout.ts.md|src/modules/commerce/checkout.ts]] (import, line 27)
- [[files/src/modules/commerce/endpoints.ts.md|src/modules/commerce/endpoints.ts]] (import, line 10)
- [[files/src/modules/fundraising/donate.ts.md|src/modules/fundraising/donate.ts]] (import, line 21)
- [[files/src/payload.config.ts.md|src/payload.config.ts]] (import, line 53)
- [[files/tests/int/fundraising.int.test.ts.md|tests/int/fundraising.int.test.ts]] (import, line 16)
- [[files/tests/int/payments.int.test.ts.md|tests/int/payments.int.test.ts]] (import, line 11)
- [[files/tests/int/shop.int.test.ts.md|tests/int/shop.int.test.ts]] (import, line 34)

## Changes

- 2026-10-21 [[changes/2026-10|3a56260]] feat(m2): the shop with catalogue, checkout, stock, orders and refunds (F-045 to F-049, A-070, A-071) (+38 -18)
- 2026-10-20 [[changes/2026-10|5554a76]] feat(m2): the payment exceptions view (F-086, R-304, AC-185) (+54 -0)
- 2026-10-20 [[changes/2026-10|6c230fc]] fix(m2): payment purposes are wired statically, and the mailer and audit writer kept on the process (D-099) (+12 -33)
- 2026-10-20 [[changes/2026-10|3834d82]] feat(m2): the payment service with a development gateway, and one-time donations with receipts (F-038 to F-041, D-098, A-067 to A-069) (+590 -0)
