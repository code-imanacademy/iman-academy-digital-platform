schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T07:55Z
status: proposed
based-on: PRD v0.3, Open Questions v0.2, Clarification Questions v0.1, requirements/cross-cutting.md@1; drafted in WF-001 by a scope drafting helper and placed by the scope writer
writer: eng-scope

# Acceptance criteria: Milestone 2: payments, fundraising, Trust and shop

Acceptance criteria for F-038 to F-055. Status tags: ASSUMED (owner-documented) and ASSUMED (PRD) become DECIDED when the owner approves this scope version; UNKNOWN carries a U-. Citations: "PRD 17" is PRD v0.3 section 17, "OQ FUN2" is Open Questions v0.2, "Clar C4" is Clarification Questions v0.1.
## C. Acceptance criteria

All criteria are status ASSUMED unless marked UNKNOWN, because none is approved. Check types: automated, real-system (staging E1 with gateway sandbox), inspection.

### F-038

```
AC-052 | req: R-102 | check: automated | risk: high | critical: yes | status: ASSUMED
Given a donation awaiting payment, when the payer's browser returns from the gateway with a success redirect and no server-to-server verification or signed webhook has confirmed it, then the donation is not shown as paid, no receipt is sent and campaign progress does not change.
refs: F-038, F-040, R-101, R-102
```

```
AC-053 | req: R-103 | check: automated | risk: high | critical: yes | status: ASSUMED
Given a donation confirmed by a signed webhook, when the same webhook is delivered again five more times and a verification call repeats, then exactly one confirmation event exists, exactly one receipt was sent, and campaign progress rose by the donation amount once.
refs: F-038, F-041, R-103, R-112, R-137
```

```
AC-054 | req: R-108 | check: automated | risk: high | critical: yes | status: ASSUMED
Given a webhook with a missing or wrong signature naming an existing pending payment, when it arrives, then that payment's status is unchanged and a rejected-webhook record is visible to authorised staff.
refs: F-038, R-108
```

```
AC-055 | req: R-105 | check: automated | risk: high | critical: yes | status: ASSUMED
Given a pending order for amount A in LKR, when a valid confirmation arrives for a different amount or currency, then the order is not paid, the payment is shown as an exception in the staff view, and no confirmation email is sent.
refs: F-038, R-105
```

```
AC-056 | req: R-100 | check: real-system | risk: high | critical: yes | status: ASSUMED
Given one donation and one order completed on staging with a gateway sandbox test card, when the database dump, application logs, analytics events and error reports for that period are searched for the test card number and security code, then there are zero matches.
refs: F-038, R-099, R-100
```

```
AC-057 | req: R-098 | check: inspection | risk: medium | critical: yes | status: ASSUMED
Given the Milestone 2 candidate, when every call to a payment provider's API or SDK is listed, then all of them sit inside the payment service and none in fundraising, shop or other modules.
refs: F-038, R-098
```

```
AC-058 | req: R-107 | check: automated | risk: high | critical: yes | status: ASSUMED
Given a donation entered as 1,500.50 LKR, when it is stored and read back, then the stored value is the integer 150050 with currency code LKR and the donor sees 1,500.50 LKR. (Test data only; not a business value.)
refs: F-038, R-107
```

```
AC-059 | req: R-104 | check: real-system | risk: high | critical: yes | status: ASSUMED
Given one order at the pay step, when the buyer submits payment twice in quick succession and also after pressing Back, then the gateway sandbox shows at most one successful charge for that order reference.
refs: F-038, F-046, R-104
```

```
AC-060 | req: R-181 | check: real-system | risk: high | critical: yes | status: ASSUMED
Given the gateway sandbox returns failure (and, separately, cancellation), when the payer returns to the site, then the payer sees that payment did not complete, the record is failed or cancelled, and a new attempt that succeeds leaves exactly one paid record.
refs: F-038, R-106, R-181
```

```
AC-061 | req: R-113 | check: inspection | risk: high | critical: yes | status: ASSUMED
Given the staging environment, when its payment configuration is inspected, then only sandbox credentials are present, and a search of the repository finds no gateway secret.
refs: F-038, R-113
```

```
AC-062 | req: R-110 | check: automated | risk: medium | critical: yes | status: ASSUMED
Given a payment that moves pending, then confirmed, then refunded, when its history is read, then three events exist in time order and none was altered after it was written.
refs: F-038, R-110
```

### F-039

```
AC-063 | req: R-118 | check: automated | risk: high | critical: yes | status: ASSUMED
Given a donation request with no fund, when it reaches the server, then it is refused; and a query over all stored donations finds none without exactly one fund.
refs: F-039, F-040, R-118
```

```
AC-064 | req: R-121 | check: automated | risk: high | critical: yes | status: ASSUMED
Given confirmed donations to an Iman Academy fund and to a Trust fund, when any fundraising report or settlement export is produced, then no single total or row set includes both entities.
refs: F-039, F-053, F-054, R-121
```

```
AC-065 | req: R-119 | check: automated | risk: low | critical: no | status: ASSUMED
Given authorised fundraising staff, when they create a time-limited campaign with start and end dates and it is approved, then it appears publicly only between those dates.
refs: F-039, F-025, R-119
```

```
AC-066 | req: R-123 | check: automated | risk: low | critical: no | status: ASSUMED
Given a campaign with target and progress display switched off, when its public page is viewed, then no target and no progress figure appear.
refs: F-039, R-123
```

```
AC-067 | req: R-122 | check: automated | risk: high | critical: yes | status: UNKNOWN (U-054 decides whether fund changes are allowed at all)
Given a confirmed donation in fund X, when an authorised user moves it to fund Y, then the move is refused without a reason, and with a reason an audit event records actor, time, X, Y and the reason.
refs: F-039, R-122, U-054
```

### F-040

```
AC-068 | req: R-127 | check: real-system | risk: high | critical: yes | status: ASSUMED
Given a published campaign on staging, when a visitor without an account donates with a gateway sandbox card and the sandbox confirms, then the donation is stored with its fund, gateway reference, amount, currency and status confirmed, and the visitor sees a confirmation.
refs: F-040, R-127, R-128, R-109
```

```
AC-069 | req: R-130 | check: automated | risk: high | critical: yes | status: ASSUMED
Given a confirmed donation whose donor did not opt in to recognition, when every public page and public API is searched for the donor's name and amount, then neither appears.
refs: F-040, R-129, R-130
```

```
AC-070 | req: R-131 | check: real-system | risk: high | critical: yes | status: ASSUMED
Given a completed donation and a completed order on staging, when the analytics events sent during both are inspected, then a conversion event exists for each and none contains a name, email, phone, address or payment detail.
refs: F-040, F-046, R-131, R-186
```

```
AC-071 | req: R-135 | check: real-system | risk: medium | critical: yes | status: ASSUMED
Given the gateway sandbox leaves a donation pending, when the donor returns to the site, then the donor sees "pending" (not "thank you, received") and no receipt is sent.
refs: F-040, R-135, R-106
```

### F-041

```
AC-072 | req: R-136 | check: automated | risk: high | critical: yes | status: ASSUMED
Given a pending donation, no receipt exists; when the donation becomes confirmed, then exactly one receipt is issued and sent.
refs: F-041, R-136, R-137
```

```
AC-073 | req: R-138 | check: inspection | risk: high | critical: yes | status: UNKNOWN (U-034)
Given the production receipt template for each legal issuer, when it is compared with the owner-approved receipt content recorded in a D-, then issuer name, registration details and wording match exactly.
refs: F-041, R-138, U-034
```

```
AC-074 | req: R-139 | check: automated | risk: high | critical: yes | status: ASSUMED
Given a confirmed donation to a Trust fund, when its receipt is produced, then it uses the Trust's template and issuer settings and none of the Academy's.
refs: F-041, F-044, R-139
```

### F-042

```
AC-075 | req: R-142 | check: automated | risk: high | critical: yes | status: UNKNOWN (U-053)
Given a bank-transfer donation with an uploaded evidence file and no verification recorded by an authorised person, when its status is read, then it is not confirmed, it does not count toward progress, and no receipt exists.
refs: F-042, R-142
```

```
AC-076 | req: R-143 | check: automated | risk: high | critical: yes | status: ASSUMED
Given an uploaded payment evidence file, when it is requested without signing in, or by a user holding only content roles, then access is refused, and the file does not appear in the media library.
refs: F-042, R-143
```

### F-043

```
AC-077 | req: R-144 | check: inspection | risk: high | critical: yes | status: ASSUMED
Given recurring donations are enabled, when the stored data for a recurring donor is inspected, then it holds only the gateway's token or mandate reference and no card data.
refs: F-043, R-144
```

```
AC-078 | req: R-145 | check: real-system | risk: high | critical: yes | status: UNKNOWN (U-028)
Given a donor cancelled a recurring donation, when the next scheduled date passes, then no charge is requested and no donation is created.
refs: F-043, R-145
```

### F-044

```
AC-079 | req: R-146 | check: real-system | risk: medium | critical: no | status: ASSUMED
Given staging serves trust.iman.academy, when a visitor opens it, then the Trust navigation tree and Trust content are shown and the Iman Academy menu tree is not.
refs: F-044, F-037, R-146
```

```
AC-080 | req: R-147 | check: automated | risk: high | critical: yes | status: ASSUMED
Given a donation started on trust.iman.academy, when it is confirmed, then its fund and legal entity are Trust ones; and a donation started on iman.academy never lands in a Trust fund.
refs: F-044, R-147, R-121
```

```
AC-081 | req: R-148 | check: automated | risk: high | critical: yes | status: ASSUMED
Given a user holding only a Trust fundraising role, when that user calls any admissions or shop admin endpoint directly, then access is refused.
refs: F-044, R-148, R-177
```

### F-045

```
AC-082 | req: R-150 | check: automated | risk: low | critical: no | status: ASSUMED
Given a shop manager creates a product with SKU, title, description, image, price, status and category, when it is approved and published, then it appears in the public catalogue under that category with that price.
refs: F-045, R-150, R-125
```

```
AC-083 | req: R-151 | check: automated | risk: medium | critical: no | status: ASSUMED
Given a product with size variants, when a buyer adds it to the cart, then a variant must be chosen and the order line records the chosen variant.
refs: F-045, R-151
```

### F-046

```
AC-084 | req: R-153 | check: real-system | risk: high | critical: yes | status: ASSUMED
Given the final checkout step shows total T, when the buyer pays, then the amount and currency sent to the gateway sandbox equal T exactly.
refs: F-046, R-153
```

```
AC-085 | req: R-152 | check: automated | risk: medium | critical: no | status: ASSUMED (guest mode); UNKNOWN (signed-in mode, U-059)
Given guest checkout is enabled in configuration, when a visitor without an account checks out, then the order completes; and when guest checkout is disabled, then checkout asks the visitor to sign in.
refs: F-046, R-152, U-059
```

```
AC-086 | req: R-154 | check: automated | risk: medium | critical: yes | status: ASSUMED
Given refund policy version V is shown at checkout, when the order is paid, then the order record stores V, and a later change to the policy does not change the stored V.
refs: F-046, R-154
```

```
AC-087 | req: R-181 | check: real-system | risk: high | critical: yes | status: ASSUMED
Given the gateway sandbox is unreachable when a buyer pays, when the buyer returns to the site, then the order is not paid, the buyer sees that payment did not complete, and a later successful attempt produces exactly one paid order.
refs: F-046, F-038, R-181, R-106
```

### F-047

```
AC-088 | req: R-157 | check: automated | risk: high | critical: yes | status: ASSUMED
Given a strictly tracked product with one unit in stock, when two buyers check out at the same time, then at most one order is confirmed for that unit, and the other buyer is either told it is unavailable before paying or, if payment already confirmed, the order is held as an exception for the shop manager.
refs: F-047, R-157, R-159
```

```
AC-089 | req: R-156 | check: automated | risk: medium | critical: no | status: ASSUMED
Given a shop manager adjusts stock with a reason, when the stock history is read, then the adjustment shows who, when, the quantity and the reason, and stock on hand reflects it.
refs: F-047, R-156
```

### F-048

```
AC-090 | req: R-162 | check: automated | risk: high | critical: yes | status: ASSUMED
Given an order in pending payment, when a shop manager tries to move it to processing, ready or fulfilled, then the move is refused.
refs: F-048, R-162
```

```
AC-091 | req: R-160 | check: automated | risk: medium | critical: no | status: ASSUMED
Given a paid order, when a shop manager moves it to processing, ready and fulfilled, then each transition is recorded with actor and time.
refs: F-048, R-160
```

```
AC-092 | req: R-161 | check: automated | risk: low | critical: no | status: ASSUMED
Given pickup enabled and delivery disabled in configuration, when a buyer reaches the fulfilment step, then only pickup is offered.
refs: F-048, R-161
```

### F-049

```
AC-093 | req: R-164 | check: automated | risk: high | critical: yes | status: ASSUMED
Given an order paid in full for amount P, when refunds totalling more than P are recorded, then the recording that would exceed P is refused.
refs: F-049, R-164
```

```
AC-094 | req: R-163 | check: automated | risk: medium | critical: yes | status: ASSUMED
Given a refund made in the gateway dashboard, when a shop manager records it with amount, reason and gateway reference, then the order shows refunded and an audit event exists for the refund.
refs: F-049, R-163, R-178
```

### F-050

```
AC-095 | req: R-166 | check: automated | risk: medium | critical: yes | status: ASSUMED
Given discount rules are off (the default), when a buyer checks out, then no discount entry is offered and a discount value sent directly to the server is ignored or refused.
refs: F-050, R-166
```

### F-051

```
AC-096 | req: R-168 | check: automated | risk: high | critical: yes | status: ASSUMED
Given a digital publication, when its file is requested without a paid order or entitled account, including by a copied link from another buyer's session, then access is refused.
refs: F-051, R-167, R-168
```

### F-052

```
AC-097 | req: R-169 | check: automated | risk: low | critical: no | status: ASSUMED
Given a sponsor submits an enquiry, when fundraising staff open the sponsorship list, then the enquiry is there, a pledge can be recorded against it, and no payment request is sent until staff record agreed terms.
refs: F-052, R-169
```

### F-053

```
AC-098 | req: R-170 | check: automated | risk: high | critical: yes | status: ASSUMED (field set UNKNOWN until U-031)
Given N confirmed, failed or refunded transactions for one legal entity in a period, when an authorised user exports that period and entity, then the export has exactly N rows, each with transaction ID, reference, gross, gateway fee if available, net, status and settlement date.
refs: F-053, R-170, R-109
```

```
AC-099 | req: R-171 | check: inspection | risk: medium | critical: yes | status: ASSUMED
Given the Milestone 2 candidate, when its finance features are listed, then none keeps receivable balances, posts ledger entries, imports bank statements or reconciles bank accounts.
refs: F-053, R-171, R-173
```

### F-054

```
AC-100 | req: R-172 | check: automated | risk: medium | critical: no | status: ASSUMED
Given seeded synthetic orders, stock events and donations, when the shop and fundraising reports run for the seeded period, then each total equals the total computed directly from the seed.
refs: F-054, R-172
```

### F-055

```
AC-101 | req: R-174 | check: automated | risk: medium | critical: no | status: ASSUMED
Given an order that becomes paid, then fulfilled, when each change occurs, then the buyer receives one email per change built from the shop template for that site.
refs: F-055, R-174
```

```
AC-102 | req: R-176 | check: automated | risk: medium | critical: no | status: ASSUMED
Given a user without template-editing permission, when that user tries to edit a transaction template, then the edit is refused; and when a permitted user edits it, then the earlier version remains retrievable.
refs: F-055, F-041, R-176
```

### Cross-cutting

```
AC-103 | req: R-177 | check: automated | risk: high | critical: yes | status: ASSUMED
Given users holding only content, admissions or Trust roles, when each calls every donor, order and payment endpoint directly, then every call is refused.
refs: F-040, F-046, F-048, R-177
```

```
AC-104 | req: R-178 | check: automated | risk: high | critical: yes | status: ASSUMED
Given a refund recording, a fund change, a manual payment status change and a payment configuration change, when the audit log is read, then each has one audit event with actor, time, before and after.
refs: F-038, F-039, F-049, R-178
```

```
AC-105 | req: R-111 | check: real-system | risk: medium | critical: no | status: ASSUMED
Given an authorised administrator on staging, when an enabled payment method is switched off in configuration, then checkout and donation stop offering it without a redeployment, and the change appears in configuration history.
refs: F-038, F-023, R-111, R-126
```

```
AC-106 | req: R-134 | check: inspection | risk: high | critical: yes | status: ASSUMED
Given the production release candidate, when every donation-terms, Zakat, privacy and receipt text is checked for the placeholder marker, then none is found.
refs: F-040, F-041, R-134
```

```
AC-107 | req: R-182 | check: automated | risk: high | critical: yes | status: ASSUMED
Given a payment for which no confirmation ever arrives, when the payer reopens the confirmation page and staff open the payment view, then the payer sees pending (never success) and staff see it listed as pending.
refs: F-038, R-182
```

```
AC-108 | req: R-183 | check: real-system | risk: medium | critical: no | status: ASSUMED
Given the donation and checkout journeys on staging, when automated accessibility checks run and a manual keyboard and screen-reader pass is made, then no WCAG 2.2 AA failure remains.
refs: F-040, F-046, R-183
```

```
AC-109 | req: R-184 | check: inspection | risk: medium | critical: yes | status: ASSUMED
Given the internal payment interface in the Milestone 2 candidate, when eng-review checks it against the Milestone 3 application-fee need, then an admissions fee can be added as a new payment purpose without changing the interface used by donations and orders.
refs: F-038, F-063, R-184
```

```
AC-110 | req: R-185 | check: inspection | risk: medium | critical: yes | status: ASSUMED
Given the Milestone 2 candidate, when the payment purposes it supports are listed, then there is no school fee purpose and no fee balance record.
refs: F-038, R-185
```

```
AC-111 | req: R-103 | check: real-system | risk: high | critical: yes | status: ASSUMED
PRD 33 coverage ("Fundraising and shop payments are gateway-verified and duplicate-safe"). Given the end-to-end suite on staging against the gateway sandbox, when one donation and one shop order complete and each confirmation webhook is replayed, then each record is paid exactly once, and each reached paid only through server verification or a signed webhook.
refs: F-038, F-040, F-046, R-101, R-103, R-104
```



---


## Additions after the independent review of 2026-09-23

AC-185 | req: R-304 | check: automated | risk: high | critical: yes | status: ASSUMED
Given a payment whose webhook signature failed verification, when finance staff open the payment exceptions view, then the payment appears with the reason and remains unconfirmed, and no donation or order is marked paid.
refs: F-086

AC-190 | req: R-305 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 17)
Given a donor who did not opt in to public recognition, when a campaign page lists supporters, then that donor's name does not appear anywhere public.
refs: F-087
