---
path: "src/modules/fundraising/receipts.ts"
group: "Application"
tags: [area/application, ext/ts]
bytes: 6175
lines: 167
commits: 2
first_commit: 2026-10-20
last_commit: "2026-10-20 6c230fc"
---
# receipts.ts

`src/modules/fundraising/receipts.ts` in **Application**. [Open the file](../../../../../src/modules/fundraising/receipts.ts).

## Screens and workflows

Screens: [[screens/Fund or campaign page (SCR-027)|Fund or campaign page]], [[screens/Donation form (SCR-028)|Donation form]], [[screens/Donation outcome (SCR-029)|Donation outcome]], [[screens/Trust donation form (SCR-043)|Trust donation form]], [[screens/Trust donation outcome (SCR-044)|Trust donation outcome]], [[screens/Donations and donors (SCR-058)|Donations and donors]], [[screens/Donation detail (SCR-059)|Donation detail]], [[screens/Legal entities and receipt templates (SCR-103)|Legal entities and receipt templates]]

## Links to

- [[files/src/collections/Donations.ts.md|src/collections/Donations.ts]] (import, line 11)
- [[files/src/collections/LegalEntities.ts.md|src/collections/LegalEntities.ts]] (import, line 12)
- [[files/src/modules/fundraising/funds.ts.md|src/modules/fundraising/funds.ts]] (import, line 18)
- [[files/src/modules/notify/outbox.ts.md|src/modules/notify/outbox.ts]] (import, line 13)
- [[files/src/modules/payments/money.ts.md|src/modules/payments/money.ts]] (import, line 14)
- [[files/src/modules/payments/purposes.ts.md|src/modules/payments/purposes.ts]] (mention, line 132)
- [[files/src/modules/payments/subject.ts.md|src/modules/payments/subject.ts]] (import, line 15)
- [[files/src/modules/system/env.ts.md|src/modules/system/env.ts]] (import, line 16)
- [[files/src/modules/workflow/service.ts.md|src/modules/workflow/service.ts]] (import, line 17)

## Linked from

- [[files/engineering/reports/verification-2026-10-20-m2.md.md|engineering/reports/verification-2026-10-20-m2.md]] (mention, line 23)
- [[files/src/collections/Receipts.ts.md|src/collections/Receipts.ts]] (mention, line 3)
- [[files/src/modules/payments/purposes.ts.md|src/modules/payments/purposes.ts]] (import, line 6)

## Packages imported

- [[packages/payload|payload]]

## Changes

- 2026-10-20 [[changes/2026-10|6c230fc]] fix(m2): payment purposes are wired statically, and the mailer and audit writer kept on the process (D-099) (+36 -38)
- 2026-10-20 [[changes/2026-10|3834d82]] feat(m2): the payment service with a development gateway, and one-time donations with receipts (F-038 to F-041, D-098, A-067 to A-069) (+168 -0)
