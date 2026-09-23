schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T07:55Z
status: proposed
based-on: PRD v0.3, Open Questions v0.2, Clarification Questions v0.1, requirements/cross-cutting.md@1; drafted in WF-001 by a scope drafting helper and placed by the scope writer
writer: eng-scope

# Requirements: Milestone 2: payments, fundraising, Trust and shop

Requirement records for F-038 to F-055. Status tags: ASSUMED (owner-documented) and ASSUMED (PRD) become DECIDED when the owner approves this scope version; UNKNOWN carries a U-. Citations: "PRD 17" is PRD v0.3 section 17, "OQ FUN2" is Open Questions v0.2, "Clar C4" is Clarification Questions v0.1.
## B. Requirement records

Provenance date for all rows: 2026-09-23. "may be changed by: the owner" on every row. Certainty: medium for PRD statements (discussion draft), medium for owner-documented guardrails not yet approved in a D-, low for recommended defaults, none for UNKNOWN.

### Payment service (F-038)

```
R-098 | kind: constraint | critical: yes | source tag: owner (guardrails) and document (PRD 22) | status: ASSUMED
Every payment provider is reached only through the platform's internal payment service interface; no fundraising, shop or admissions module calls a provider directly.
INTENDED, ASSUMED as stated | source: PRD 22 "isolated behind an internal payment service interface"; guardrails "Every gateway sits behind the internal payment interface" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, F-063, AC-057
```

```
R-099 | kind: constraint | critical: yes | source tag: document (PRD 17.1, PRD 22) and owner (guardrails) | status: ASSUMED
Card entry is hosted or tokenised by the gateway; the application never receives or stores raw card data.
INTENDED, ASSUMED as stated | source: PRD 22 "Hosted or tokenised card entry"; PRD 17.1 "Card data must not be stored by the Academy application"; guardrails | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, F-043, AC-056
```

```
R-100 | kind: never-event | critical: yes | source tag: document (PRD 17.1, PRD 22, PRD 24.3) | status: ASSUMED
A card number, security code or expiry date never appears in the platform's database, backups, logs, analytics events or error reports.
INTENDED, ASSUMED as stated | source: PRD 17.1, PRD 22, PRD 24.3; guardrails "Real applicant or donor data never appears in fixtures, logs, analytics events, error reports" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, AC-056
```

```
R-101 | kind: business rule | critical: yes | source tag: owner (guardrails) and document (PRD 22) | status: ASSUMED
A payment counts as confirmed only after server-to-server verification with the gateway or a signed webhook from it.
INTENDED, ASSUMED as stated | source: guardrails "A payment counts as confirmed only after server-to-server verification or a signed webhook"; PRD 22 | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, F-040, F-046, AC-052, U-053 (conflict with bank transfer, finding G-01)
```

```
R-102 | kind: never-event | critical: yes | source tag: document (PRD 22, PRD 33) | status: ASSUMED
A donation or order is never marked paid on the strength of the payer's browser return from the gateway alone.
INTENDED, ASSUMED as stated | source: PRD 22 "Server-to-server payment verification"; PRD 33 "gateway-verified" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, AC-052
```

```
R-103 | kind: never-event | critical: yes | source tag: document (PRD 22, PRD 30, PRD 33) | status: ASSUMED
One gateway transaction is never applied more than once: a repeated, replayed or out-of-order webhook or verification never creates a second confirmation, a second receipt, a second stock decrement or a second count toward campaign progress.
INTENDED, ASSUMED as stated | source: PRD 22 "Signed and idempotent webhook processing"; PRD 30 Data integrity; PRD 33 "duplicate-safe" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, F-041, F-047, AC-053, AC-111
```

```
R-104 | kind: never-event | critical: yes | source tag: document (PRD 33) | status: ASSUMED
A payer is never charged twice for one order or one donation because of a double submit, a retry or back-navigation.
INTENDED, ASSUMED as stated | source: PRD 33 "Fundraising and shop payments are gateway-verified and duplicate-safe" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, F-040, F-046, AC-059
```

```
R-105 | kind: failure expectation | critical: yes | source tag: owner (guardrails) | status: ASSUMED
An unknown, mismatched (amount, currency or reference) or unverifiable payment state is held as a visible exception for authorised staff, and the donation or order is never shown as paid.
INTENDED, ASSUMED as stated | source: guardrails "An unknown, mismatched or unverifiable state is an error that stays visible, never a silent fallback to paid"; PRD 22 "Clear failure, cancelled and pending payment states" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, AC-055
```

```
R-106 | kind: functional | critical: yes | source tag: document (PRD 18, PRD 22) | status: ASSUMED
Payments distinguish at least pending, confirmed, failed, cancelled and refunded, and both payer and staff see which applies.
INTENDED, ASSUMED as stated | source: PRD 22 "Clear failure, cancelled and pending payment states"; PRD 18 Orders row | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, F-048, AC-060, AC-071
```

```
R-107 | kind: constraint | critical: yes | source tag: owner (guardrails) | status: ASSUMED
Every money amount is held in the currency's minor units with an explicit currency code, LKR by default, and never as a floating-point number.
INTENDED, ASSUMED as stated | source: guardrails "Amounts are stored in the currency's minor units with an explicit currency code (LKR by default), never as floating point"; PRD 22 "Support for LKR" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, F-039, F-045, AC-058
```

```
R-108 | kind: constraint | critical: yes | source tag: document (PRD 22) | status: ASSUMED
A webhook whose signature is missing or invalid changes no record and is recorded as rejected.
INTENDED, ASSUMED as stated | source: PRD 22 "Signed and idempotent webhook processing" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, AC-054
```

```
R-109 | kind: functional | critical: yes | source tag: document (PRD 17, PRD 22) | status: ASSUMED
Each payment keeps the gateway transaction reference, the donation or order reference, amount, currency, current status and settlement information where the gateway provides it.
INTENDED, ASSUMED as stated | source: PRD 17 "Record gateway transaction reference, donation allocation and payment status"; PRD 22 "Reliable transaction reference and settlement information" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, F-053, AC-068, AC-098
```

```
R-110 | kind: functional | critical: yes | source tag: document (PRD 3.3, PRD 25.1) | status: ASSUMED
Every payment status change is kept as its own event in order; no event is overwritten or deleted by a later one.
INTENDED, ASSUMED as stated | source: PRD 3.3 "No silent overwrite"; PRD 25.1 Fundraising and Commerce domains list "payment event" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, AC-062
```

```
R-111 | kind: constraint | critical: no | source tag: document (PRD 3.3, PRD 25.2) and owner (Clar D6) | status: ASSUMED
Payment parameters (enabled gateway methods, payment deadlines) are held in the configuration service and change without a code redeployment, with change history.
INTENDED, ASSUMED as stated | source: PRD 25.2 Payments row; PRD 3.3 Configuration first; Clar D6 "All parameters and values should be customizable. Nothing hardcoded." | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, F-023, AC-105
```

```
R-112 | kind: NFR | critical: yes | source tag: document (PRD 30) | status: ASSUMED
class: data integrity | required level: payment and workflow state updates are transactional; webhook processing is idempotent (PRD 30) | measurement method: automated replay test in E1 (staging with gateway sandbox): N deliveries of one webhook give one state change | proved by: eng-test, with eng-review on design and diff
Payment state changes are all-or-nothing and repeat-safe.
INTENDED, ASSUMED as stated | source: PRD 30 Data integrity row | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, AC-053
```

```
R-113 | kind: constraint | critical: yes | source tag: document (PRD 22, PRD 26.1, PRD 27.1) | status: ASSUMED
Non-production environments use only the gateway's sandbox; live gateway credentials exist only in production and never in the repository.
INTENDED, ASSUMED as stated | source: PRD 22 "Sandbox or test environment"; PRD 26.1 "Secrets stored outside the Git repository"; PRD 27.1 staging "isolated from production" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, F-003, AC-061
```

```
R-114 | kind: constraint | critical: yes | source tag: document (PRD 22) | status: UNKNOWN
The regulatory and contractual obligations that apply to accepting online card payments (acquirer and card-scheme rules, and any Sri Lankan payment regulation) are not named in any source.
INTENDED, UNKNOWN obligations not named | source: none; PRD 22 lists security features only | certainty: none | may be changed by: the owner | 2026-09-23
refs: F-038, U-056
```

```
R-115 | kind: constraint | critical: yes | source tag: document (PRD 26) | status: UNKNOWN
Whether donor and buyer personal data sent to the gateway leaves Sri Lanka, and what notice or basis that transfer needs, is not named in any source.
INTENDED, UNKNOWN obligation not named | source: none; PRD 26 treats payment-related records as sensitive; OQ GOV2 privacy policy unanswered | certainty: none | may be changed by: the owner | 2026-09-23
refs: F-038, F-040, F-046, U-056, U-049
```

```
R-116 | kind: constraint | critical: yes | source tag: document (PRD 22) | status: UNKNOWN
The platform accepts LKR; which other card origins or currencies it accepts is not decided.
INTENDED, UNKNOWN beyond LKR | source: PRD 22 "Support for LKR and any additional currency requirements that are later approved"; OQ PAY2 unanswered | certainty: none | may be changed by: the owner | 2026-09-23
refs: F-038, F-082, U-027
```

```
R-117 | kind: functional | critical: no | source tag: document (PRD 22) | status: ASSUMED
The selected gateway supports refunds for shop orders (and admissions fees in M3) where the policy allows them.
INTENDED, ASSUMED as stated | source: PRD 22 "Refund support where needed for shop or admission policies" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, F-049, F-007, U-030
```

### Funds and campaigns (F-039)

```
R-118 | kind: business rule | critical: yes | source tag: owner (guardrails) and document (OQ FUN2 default) | status: ASSUMED
Every donation belongs to exactly one explicit fund, even when that fund is Unrestricted.
INTENDED, ASSUMED as stated | source: guardrails "Every donation belongs to an explicit fund, even when that fund is Unrestricted"; OQ FUN2 recommended default; A-010 | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-039, F-040, AC-063, U-033, A-010
```

```
R-119 | kind: functional | critical: no | source tag: document (PRD 17, PRD 9.1) | status: ASSUMED
Authorised fundraising staff can create permanent funds and time-limited campaigns with a story, target, dates, fund classification and donation settings.
INTENDED, ASSUMED as stated | source: PRD 17 "Create permanent funds and time-limited campaigns"; PRD 9.1 Campaigns row | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-039, AC-065
```

```
R-120 | kind: business rule | critical: yes | source tag: document (PRD 17) | status: UNKNOWN
Which funds are restricted from launch (for example Zakat, bursary, endowment, specific projects) is not decided.
INTENDED, UNKNOWN list of restricted funds | source: PRD 17 "restricted categories such as Zakat, bursary, endowment or specific projects when configured"; OQ FUN2 unanswered | certainty: none | may be changed by: the owner | 2026-09-23
refs: F-039, U-033
```

```
R-121 | kind: never-event | critical: yes | source tag: owner (guardrails) and document (PRD 19) | status: ASSUMED
Iman Academy money and Trust money are never combined in one fund, one receipt, one report total or one export row set, until the owner confirms the legal treatment.
INTENDED, ASSUMED as stated | source: guardrails "Iman Academy and the Trust are never financially commingled until the owner confirms the legal treatment (open questions FUN1 and GOV4)"; PRD 19 "Must not assume financial or legal commingling" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-039, F-044, F-053, F-054, AC-064, U-032, U-051
```

```
R-122 | kind: never-event | critical: yes | source tag: document (PRD 17, PRD 26.1, PRD 30) | status: ASSUMED
A recorded donation's fund never changes without an audit event naming who, when, the old fund, the new fund and the reason. (Whether such a change is allowed at all is U-054.)
INTENDED, ASSUMED as stated | source: PRD 17 "Record ... donation allocation"; PRD 26.1 audit trails for high-impact actions; PRD 30 Auditability | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-039, AC-067, U-054
```

```
R-123 | kind: functional | critical: no | source tag: document (PRD 17) | status: ASSUMED
Each campaign's public target and progress display can be switched on or off.
INTENDED, ASSUMED as stated | source: PRD 17 "Allow campaign targets and progress display to be enabled or disabled"; OQ FUN4 default "configurable per campaign" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-039, AC-066, U-035, A-012
```

```
R-124 | kind: business rule | critical: no | source tag: document (PRD 17) | status: UNKNOWN
Which donations count toward a campaign's displayed progress (confirmed only, or also pending or pledged bank transfers) is not decided.
INTENDED, UNKNOWN counting rule | source: none; PRD 17 names progress display only | certainty: none | may be changed by: the owner | 2026-09-23
refs: F-039, U-060
```

```
R-125 | kind: constraint | critical: yes | source tag: document (OQ GOV3 default) | status: ASSUMED
A campaign, fund page or product is published only after at least one authorised reviewer approves it through the configurable workflow.
INTENDED, ASSUMED as stated | source: OQ GOV3 recommended default; PRD 9.2 | certainty: low | may be changed by: the owner | 2026-09-23
refs: F-039, F-045, F-024, U-050, A-020
```

```
R-126 | kind: constraint | critical: no | source tag: document (PRD 25.2) | status: ASSUMED
Fund classifications, public targets and recurring-payment availability are configuration values, changed without redeployment.
INTENDED, ASSUMED as stated | source: PRD 25.2 Fundraising row | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-039, F-023, AC-105
```

### Donations (F-040)

```
R-127 | kind: functional | critical: yes | source tag: document (PRD 17) | status: ASSUMED
A visitor can make a one-time online donation to a chosen fund or campaign through the selected gateway without creating an account.
INTENDED, ASSUMED as stated | source: PRD 17 "Accept one-time online payments through the selected payment gateway"; no-account part is default A-025 | certainty: medium (low for the no-account part) | may be changed by: the owner | 2026-09-23
refs: F-040, AC-068, U-059, A-025
```

```
R-128 | kind: functional | critical: yes | source tag: document (PRD 17) | status: ASSUMED
Each donation records its fund allocation, gateway transaction reference and payment status.
INTENDED, ASSUMED as stated | source: PRD 17 | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-040, AC-068
```

```
R-129 | kind: business rule | critical: yes | source tag: document (PRD 17, OQ FUN5 default) | status: ASSUMED
A donor's identity is private by default; public recognition happens only when the donor explicitly opts in.
INTENDED, ASSUMED as stated | source: PRD 17 "Support donor privacy choices for any public recognition"; OQ FUN5 default "private by default with explicit opt-in" | certainty: low | may be changed by: the owner | 2026-09-23
refs: F-040, AC-069, U-036, A-011
```

```
R-130 | kind: never-event | critical: yes | source tag: document (PRD 17) | status: ASSUMED
A donor's name or donation amount never appears on a public page unless that donor opted in for that donation.
INTENDED, ASSUMED as stated | source: PRD 17; OQ FUN5 default | certainty: low | may be changed by: the owner | 2026-09-23
refs: F-040, AC-069
```

```
R-131 | kind: never-event | critical: yes | source tag: owner (guardrails) and document (PRD 24.3) | status: ASSUMED
No donor or buyer name, email, phone, address or payment detail is ever sent to an analytics service.
INTENDED, ASSUMED as stated | source: guardrails "Real applicant or donor data never appears in ... analytics events"; PRD 24.3 "Prefer privacy-conscious analytics" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-040, F-046, F-034, AC-070
```

```
R-132 | kind: business rule | critical: yes | source tag: document (OQ PAY4) | status: UNKNOWN
Who bears gateway charges on donations and shop purchases (absorbed, in the price, or optionally added by the payer) is not decided.
INTENDED, UNKNOWN fee treatment | source: OQ PAY4 unanswered; Clar L5, M5 unanswered | certainty: none | may be changed by: the owner | 2026-09-23
refs: F-040, F-046, U-029
```

```
R-133 | kind: constraint | critical: yes | source tag: document (OQ FUN7) | status: UNKNOWN
The donation terms, Zakat wording, privacy wording and restricted-fund policy text shown to donors are not supplied; the obligation behind them is for the owner to name.
INTENDED, UNKNOWN wording and obligation | source: OQ FUN7 "final legal/religious wording should be approved before launch" | certainty: none | may be changed by: the owner | 2026-09-23
refs: F-040, F-041, F-044, U-038
```

```
R-134 | kind: never-event | critical: yes | source tag: document (OQ FUN7) | status: ASSUMED
Placeholder legal, Zakat, donation-terms or receipt wording never appears on the production site.
INTENDED, ASSUMED as stated | source: OQ FUN7 "the system can provide placeholders, but final legal/religious wording should be approved before launch"; A-026 | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-040, F-041, AC-106, A-026
```

```
R-135 | kind: functional | critical: yes | source tag: document (PRD 22) | status: ASSUMED
After paying, the donor sees whether the donation is confirmed, pending, failed or cancelled.
INTENDED, ASSUMED as stated | source: PRD 22 "Clear failure, cancelled and pending payment states" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-040, AC-071
```

### Receipts (F-041)

```
R-136 | kind: business rule | critical: yes | source tag: document (PRD 17) | status: ASSUMED
A donor acknowledgement or receipt is issued only after the donation is confirmed.
INTENDED, ASSUMED as stated | source: PRD 17 "Generate donor acknowledgements and receipts after confirmed payment" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-041, AC-072
```

```
R-137 | kind: never-event | critical: yes | source tag: document (PRD 17, PRD 33) | status: ASSUMED
One confirmed donation never produces two official receipts, and an unconfirmed donation never produces one.
INTENDED, ASSUMED as stated | source: PRD 17; PRD 33 "duplicate-safe" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-041, AC-072, AC-053
```

```
R-138 | kind: constraint | critical: yes | source tag: document (OQ FUN3) | status: UNKNOWN
The content of an official donation receipt, its legal issuer, registration details, numbering and any tax or charity wording are not supplied; the obligation is for the owner to name.
INTENDED, UNKNOWN receipt content and issuer | source: OQ FUN3 "legal name, registration details and required wording must be confirmed"; Clar M3 unanswered | certainty: none | may be changed by: the owner | 2026-09-23
refs: F-041, AC-073, U-034
```

```
R-139 | kind: functional | critical: yes | source tag: document (PRD 19) | status: ASSUMED
Receipt templates and receipt rules can differ by legal entity, so a Trust donation uses the Trust's template and issuer.
INTENDED, ASSUMED as stated | source: PRD 19 "May have separate donation funds, templates and receipt rules if required" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-041, F-044, AC-074
```

```
R-140 | kind: functional | critical: no | source tag: document (PRD 3.3) | status: ASSUMED
A reissued or corrected receipt keeps the earlier version.
INTENDED, ASSUMED as stated | source: PRD 3.3 "No silent overwrite" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-041
```

### Bank transfer (F-042)

```
R-141 | kind: functional | critical: yes | source tag: document (PRD 17) | status: UNKNOWN
If bank transfer is retained, donors see bank-transfer instructions for the fund's legal entity and may upload payment evidence.
INTENDED, UNKNOWN whether retained | source: PRD 17 "if retained as a donation method" | certainty: none | may be changed by: the owner | 2026-09-23
refs: F-042, U-053
```

```
R-142 | kind: business rule | critical: yes | source tag: document (PRD 17) | status: UNKNOWN
How a bank-transfer donation becomes confirmed, and who may confirm it, is not decided; an uploaded evidence file alone never confirms it.
INTENDED, UNKNOWN confirmation rule | source: PRD 17; conflicts with guardrails R-101 (finding G-01) | certainty: none | may be changed by: the owner | 2026-09-23
refs: F-042, AC-075, U-053
```

```
R-143 | kind: constraint | critical: yes | source tag: document (PRD 21.3, PRD 26.2) | status: ASSUMED
Payment evidence files are private: never in the public media library, never reachable without authorisation, and not visible to content roles.
INTENDED, ASSUMED as stated | source: PRD 26.2 "Sensitive files are not placed in the public media library"; PRD 21.3 "Authorise file access through the application" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-042, AC-076
```

### Recurring (F-043)

```
R-144 | kind: constraint | critical: yes | source tag: document (PRD 17.1) | status: ASSUMED
Recurring donations exist only if the selected gateway offers a tokenised or mandate mechanism, and the platform holds only the gateway's token or mandate reference.
INTENDED, ASSUMED as stated | source: PRD 17.1 | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-043, AC-077, U-028
```

```
R-145 | kind: never-event | critical: yes | source tag: design (derived from PRD 17.1 and guardrails fail-closed) | status: UNKNOWN
A recurring donation is never charged after the donor has cancelled it. (How a donor cancels, and at which frequencies donors can give, is U-028.)
INTENDED, UNKNOWN pending PAY3 | source: none directly; derived as a safety guard | certainty: low | may be changed by: the owner | 2026-09-23
refs: F-043, AC-078, U-028
```

### Trust (F-044)

```
R-146 | kind: functional | critical: no | source tag: document (PRD 19) | status: ASSUMED
trust.iman.academy serves a distinct Trust public experience with its own navigation tree, content, funds, templates and receipt rules, from the same platform.
INTENDED, ASSUMED as stated | source: PRD 19 | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-044, F-037, AC-079, U-051
```

```
R-147 | kind: never-event | critical: yes | source tag: document (PRD 19) and owner (guardrails) | status: ASSUMED
A donation made on the Trust surface is never recorded against an Iman Academy fund or legal entity, and a donation made on iman.academy is never recorded against a Trust fund, unless the owner decides otherwise under FUN1 and GOV4.
INTENDED, ASSUMED as stated | source: PRD 19; guardrails | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-044, AC-080, U-032, U-051
```

```
R-148 | kind: constraint | critical: yes | source tag: document (PRD 26.2) | status: ASSUMED
Trust staff receive admissions or shop permissions only when separately granted.
INTENDED, ASSUMED as stated | source: PRD 26.2 "Trust staff only receive the admissions or shop permissions they separately require" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-044, F-022, AC-081
```

```
R-149 | kind: constraint | critical: yes | source tag: document (PRD 19, PRD 34) | status: UNKNOWN
The legal and accounting separation between Iman Academy and the Trust (receiving entity, merchant account, receipt issuer) is not confirmed.
INTENDED, UNKNOWN legal treatment | source: PRD 19 "exact legal and operational separation is still to be confirmed"; PRD 34 Trust legal separation row; OQ FUN1, GOV4 unanswered | certainty: none | may be changed by: the owner | 2026-09-23
refs: F-044, F-038, U-032, U-051
```

### Shop (F-045 to F-051)

```
R-150 | kind: functional | critical: no | source tag: document (PRD 18) | status: ASSUMED
Shop managers can publish products with SKU, title, description, images, price, status and category, grouped into merchandise, books or publications and later categories.
INTENDED, ASSUMED as stated | source: PRD 18 Catalogue and Products rows | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-045, AC-082, U-039
```

```
R-151 | kind: functional | critical: no | source tag: document (PRD 18, OQ SHOP4 default) | status: ASSUMED
Products can have size, colour, edition or similar variants when configured, and the buyer's chosen variant is recorded on the order.
INTENDED, ASSUMED as stated | source: PRD 18 Variants row; OQ SHOP4 default | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-045, AC-083, A-014
```

```
R-152 | kind: functional | critical: no | source tag: document (PRD 18) | status: ASSUMED
Checkout works for guests or signed-in buyers, as configured.
INTENDED, ASSUMED as stated (signed-in mode UNKNOWN, U-059) | source: PRD 18 Checkout row | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-046, AC-085, U-059
```

```
R-153 | kind: never-event | critical: yes | source tag: document (OQ PAY4 default, PRD 33) | status: ASSUMED
A buyer or donor is never charged an amount different from the final total shown before paying.
INTENDED, ASSUMED as stated | source: OQ PAY4 default "show the payer a clean final amount"; PRD 33 | certainty: low | may be changed by: the owner | 2026-09-23
refs: F-046, F-040, AC-084, A-024
```

```
R-154 | kind: constraint | critical: yes | source tag: document (OQ SHOP8 default) | status: ASSUMED
Checkout shows the return, exchange, cancellation and refund policy, and the order stores the policy version the buyer accepted. (The policy content is U-046.)
INTENDED, ASSUMED as stated | source: OQ SHOP8 default "display a clear policy at checkout and store the policy version accepted with the order" | certainty: low | may be changed by: the owner | 2026-09-23
refs: F-046, AC-086, U-046, A-018
```

```
R-155 | kind: constraint | critical: yes | source tag: document (OQ SHOP7) | status: UNKNOWN
The invoice, tax, receipt and consumer-sales wording required for shop purchases is not supplied; the obligation is for the owner to name.
INTENDED, UNKNOWN | source: OQ SHOP7 "should be confirmed with the Academy accounts/legal adviser before production"; Clar N7 unanswered | certainty: none | may be changed by: the owner | 2026-09-23
refs: F-046, F-048, U-045
```

```
R-156 | kind: functional | critical: no | source tag: document (PRD 18) | status: ASSUMED
The shop keeps stock on hand, reserved, sold and adjustment records, and each adjustment records who, when and why.
INTENDED, ASSUMED as stated | source: PRD 18 Inventory row; PRD 30 Auditability | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-047, AC-089
```

```
R-157 | kind: never-event | critical: yes | source tag: document (OQ SHOP9 default) | status: ASSUMED
For a product configured as strictly quantity-tracked, confirmed orders never exceed the stock available.
INTENDED, ASSUMED as stated | source: OQ SHOP9 default "configurable per product"; PRD 18 | certainty: low | may be changed by: the owner | 2026-09-23
refs: F-047, AC-088, U-047, A-017
```

```
R-158 | kind: business rule | critical: yes | source tag: document (PRD 18) | status: UNKNOWN
When stock is reserved during checkout, and when an unpaid reservation is released, is not decided.
INTENDED, UNKNOWN reservation timing | source: PRD 18 names "reserved" only | certainty: none | may be changed by: the owner | 2026-09-23
refs: F-047, U-055
```

```
R-159 | kind: failure expectation | critical: yes | source tag: owner (guardrails fail-closed) | status: ASSUMED
If a payment is confirmed for an order whose items can no longer be supplied, the order is held as a visible exception for the shop manager; it is never silently cancelled and never silently fulfilled.
INTENDED, ASSUMED as stated | source: guardrails "Money paths fail closed" | certainty: low | may be changed by: the owner | 2026-09-23
refs: F-047, F-048, AC-088
```

```
R-160 | kind: functional | critical: no | source tag: document (PRD 18, PRD 25.2) | status: ASSUMED
Orders move through pending payment, paid, processing, ready, fulfilled, cancelled and refunded; the status rules are configuration; every transition records who and when.
INTENDED, ASSUMED as stated | source: PRD 18 Orders row; PRD 25.2 Shop "order status rules"; PRD 30 Auditability | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-048, AC-091
```

```
R-161 | kind: functional | critical: no | source tag: document (PRD 18) | status: ASSUMED
Pickup and delivery methods can be enabled independently. (Which methods, and for which destinations, is U-040.)
INTENDED, ASSUMED as stated | source: PRD 18 Fulfilment row; OQ SHOP2 default "configurable by product and destination" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-048, AC-092, U-040, A-016
```

```
R-162 | kind: never-event | critical: yes | source tag: document (PRD 18, PRD 22) | status: ASSUMED
An order is never moved to processing, ready or fulfilled while its payment is not confirmed.
INTENDED, ASSUMED as stated | source: PRD 18 Orders row order; PRD 22 | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-048, AC-090
```

```
R-163 | kind: functional | critical: yes | source tag: document (PRD 18, PRD 22, OQ PAY5 default) | status: ASSUMED
A refund is recorded against its order with amount, reason, actor, time and gateway reference, and the order shows refunded.
INTENDED, ASSUMED as stated | source: PRD 18; PRD 22; OQ PAY5 default "gateway dashboard initially" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-049, AC-094, U-030, A-013
```

```
R-164 | kind: never-event | critical: yes | source tag: design (derived from PRD 22 and guardrails) | status: ASSUMED
The total refunded on an order or donation never exceeds the amount confirmed as paid for it.
INTENDED, ASSUMED as stated | source: PRD 22; guardrails fail-closed | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-049, AC-093
```

```
R-165 | kind: business rule | critical: yes | source tag: document (PRD 22) | status: UNKNOWN
Whether donations can be refunded at all, whether partial refunds are allowed, and who may record them, is not decided.
INTENDED, UNKNOWN | source: PRD 22 mentions refunds for "shop or admission policies" only | certainty: none | may be changed by: the owner | 2026-09-23
refs: F-049, U-054
```

```
R-166 | kind: functional | critical: yes | source tag: document (OQ SHOP5 default) | status: ASSUMED
Discount rules are off unless an authorised person enables them; when off, no discount can be applied at checkout.
INTENDED, ASSUMED as stated | source: OQ SHOP5 default "enable them only when needed" | certainty: low | may be changed by: the owner | 2026-09-23
refs: F-050, AC-095, U-043, A-015
```

```
R-167 | kind: functional | critical: yes | source tag: document (OQ SHOP6 note) | status: ASSUMED
If digital publications are sold, access is bound to the buyer's account or order through secure download links.
INTENDED, ASSUMED as stated | source: OQ SHOP6 note | certainty: low | may be changed by: the owner | 2026-09-23
refs: F-051, U-044
```

```
R-168 | kind: never-event | critical: yes | source tag: document (PRD 21.3, PRD 26.2) | status: ASSUMED
A paid digital publication file is never reachable without an authorised order or account.
INTENDED, ASSUMED as stated | source: PRD 21.3 "Authorise file access through the application before providing protected downloads" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-051, AC-096
```

### Sponsorship, settlement, reporting, notifications (F-052 to F-055)

```
R-169 | kind: functional | critical: no | source tag: document (OQ FUN6 default) | status: ASSUMED
A corporate sponsor can submit an enquiry and staff can record a pledge; no payment is requested until terms and amount are agreed.
INTENDED, ASSUMED as stated | source: OQ FUN6 default "support enquiry and pledge first, then payment when terms and amount are agreed" | certainty: low | may be changed by: the owner | 2026-09-23
refs: F-052, AC-097, U-037, A-027
```

```
R-170 | kind: functional | critical: yes | source tag: document (OQ PAY6 default) | status: ASSUMED
An authorised user can export, per period and legal entity, each transaction's ID, donation or order reference, gross amount, gateway fee if available, net settlement, status and settlement date.
INTENDED, ASSUMED as stated (field set is the recommended minimum; recipient and format UNKNOWN) | source: OQ PAY6 default | certainty: low | may be changed by: the owner | 2026-09-23
refs: F-053, AC-098, U-031, A-023
```

```
R-171 | kind: constraint | critical: yes | source tag: document (PRD 4.2, PRD 20) | status: ASSUMED
The settlement export is a one-way file handoff; the website keeps no receivable balances, ledger postings or bank reconciliation, and any automated feed to the operations application needs a separate approved integration scope.
INTENDED, ASSUMED as stated | source: PRD 4.2 out of scope "Internal receivables", "Banking and bank reconciliation workflows", "Internal accounting or finance operations"; PRD 20 "Future SSO or cross-application data exchange requires a separate approved integration scope" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-053, AC-099
```

```
R-172 | kind: functional | critical: no | source tag: document (PRD 18, PRD 17) | status: ASSUMED
Staff can see basic sales, payment, stock and fulfilment reports in the shop admin, and donation totals by fund, campaign and legal entity.
INTENDED, ASSUMED as stated | source: PRD 18 Reporting row; fundraising part inferred from PRD 17 allocation (no PRD line names a fundraising report) | certainty: medium (low for fundraising part) | may be changed by: the owner | 2026-09-23
refs: F-054, AC-100
```

```
R-173 | kind: constraint | critical: no | source tag: document (PRD 17) | status: ASSUMED
Fundraising administration stays separate from the independent school operations application.
INTENDED, ASSUMED as stated | source: PRD 17 "Keep fundraising administration separate from the independent school operations application" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-039, F-053, AC-099
```

```
R-174 | kind: functional | critical: no | source tag: document (PRD 22, PRD 23) | status: ASSUMED
Donors and buyers receive template-based emails when their donation or order payment is confirmed, fails, or their order changes status, with templates specific to each module.
INTENDED, ASSUMED as stated | source: PRD 23 "Template-based email for ... donations and shop orders"; PRD 22 "Module-specific receipt and acknowledgement logic" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-055, AC-101
```

```
R-175 | kind: constraint | critical: no | source tag: document (OQ GOV1 default) | status: UNKNOWN
Transaction emails are sent from institutional role addresses; which addresses is not decided.
INTENDED, UNKNOWN addresses | source: OQ GOV1 default "role addresses such as web@, donations@ and shop@" | certainty: none | may be changed by: the owner | 2026-09-23
refs: F-055, U-048, A-019
```

```
R-176 | kind: constraint | critical: no | source tag: document (PRD 23) | status: ASSUMED
Transaction and receipt templates can be edited only by permitted roles, and every edit keeps the earlier version.
INTENDED, ASSUMED as stated | source: PRD 23 "role-restricted editing and version history for sensitive messages" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-055, F-041, AC-102
```

### Cross-cutting

```
R-177 | kind: NFR | critical: yes | source tag: document (PRD 5.1, PRD 26.2) and owner (guardrails) | status: ASSUMED
class: security (authorisation) | required level: donor, buyer and payment records are readable only by roles granted them; content, admissions and Trust roles do not receive them by default; enforced on the server | measurement method: automated privilege tests in E1 calling every donor, order and payment endpoint directly as each non-granted role | proved by: eng-test, with eng-review
Donor and buyer data sit in their own permission compartment.
INTENDED, ASSUMED as stated | source: PRD 5.1 "Sensitive access must be enforced on the server"; PRD 26.2; guardrails "Authorisation is enforced on the server for every protected record" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-040, F-046, F-048, F-022, AC-103
```

```
R-178 | kind: constraint | critical: yes | source tag: document (PRD 26.1, PRD 30) | status: ASSUMED
An audit event is written for every refund recorded, fund change, manual payment status change, bank-transfer verification, and change to payment, fundraising or shop configuration.
INTENDED, ASSUMED as stated | source: PRD 26.1 "Audit trails for high-impact actions such as ... configuration change"; PRD 30 Auditability | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, F-039, F-042, F-049, F-027, AC-104
```

```
R-179 | kind: NFR | critical: yes | source tag: document (PRD 30) | status: UNKNOWN
class: availability | required level: UNKNOWN for donation and checkout; PRD 30 sets 99.9 percent for "the public site and admissions service" only | measurement method: UNKNOWN | proved by: per eng-architect decision-checklists section 3
The availability target for donation and checkout journeys is not stated.
INTENDED, UNKNOWN | source: PRD 30 Availability row | certainty: none | may be changed by: the owner | 2026-09-23
refs: F-038, F-040, F-046, U-058
```

```
R-180 | kind: NFR | critical: yes | source tag: document (PRD 26.3) | status: UNKNOWN
class: privacy and retention | required level: UNKNOWN | measurement method: UNKNOWN | proved by: per eng-architect decision-checklists section 3
Retention periods for donation, payment, receipt, order and payment-evidence records are not set.
INTENDED, UNKNOWN | source: PRD 26.3 "production values must be set only after the Academy confirms its policy and obtains appropriate legal or privacy review"; Clar R3 unanswered | certainty: none | may be changed by: the owner | 2026-09-23
refs: F-038 to F-055, U-057
```

```
R-181 | kind: failure expectation | critical: yes | source tag: document (PRD 22) | status: ASSUMED
When the gateway is unreachable or returns failure or cancellation, the payer sees that the payment did not complete, no record shows paid, and the payer can try again without a duplicate paid record.
INTENDED, ASSUMED as stated | source: PRD 22 "Clear failure, cancelled and pending payment states"; PRD 33 | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, F-040, F-046, AC-060
```

```
R-182 | kind: failure expectation | critical: yes | source tag: document (PRD 22) and owner (guardrails) | status: ASSUMED
A payment that stays pending (no confirmation arrives) remains visible to authorised staff as pending and is never shown to the payer as successful. (The period after which staff are alerted is UNKNOWN; eng-telemetry asks.)
INTENDED, ASSUMED as stated | source: PRD 22; guardrails | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, AC-107
```

```
R-183 | kind: NFR | critical: no | source tag: document (PRD 30) | status: ASSUMED
class: accessibility | required level: WCAG 2.2 AA (PRD 30 "for public and admissions journeys"; donation and checkout are public journeys) | measurement method: automated checks plus manual keyboard and screen-reader review (PRD 29 Accessibility row) in E1 | proved by: eng-uiux specifies, eng-test automates, eng-verify checks by hand
Donation and checkout journeys meet WCAG 2.2 AA.
INTENDED, ASSUMED as stated | source: PRD 30; PRD 29 | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-040, F-046, AC-108
```

```
R-184 | kind: constraint | critical: yes | source tag: document (PRD 22) | status: ASSUMED
The payment service built in Milestone 2 serves the Milestone 3 admissions application fee through the same interface.
INTENDED, ASSUMED as stated | source: PRD 22 "The selected gateway must support the website use cases for admissions fees, fundraising and shop checkout" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, F-063, AC-109
```

```
R-185 | kind: constraint | critical: yes | source tag: document (PRD 4.2, PRD 20) | status: ASSUMED
The payment service takes no school fee payments and keeps no fee balances; only donations, shop orders and (from M3) admissions application fees.
INTENDED, ASSUMED as stated | source: PRD 4.2 "The existing school fee collection tracker" out of scope; PRD 20; PRD 22 use cases | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-038, AC-110
```

```
R-186 | kind: functional | critical: no | source tag: document (PRD 24.3) | status: ASSUMED
Donation conversion and shop conversion are measured without any personal field.
INTENDED, ASSUMED as stated | source: PRD 24.3 "Measure ... donation conversion, shop conversion" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-040, F-046, F-034, AC-070
```

```
R-187 | kind: functional | critical: no | source tag: document (PRD 5) | status: ASSUMED
A shop manager role manages catalogue, orders and fulfilment; which department holds it is configuration.
INTENDED, ASSUMED as stated | source: PRD 5 Shop manager row; OQ SHOP3 "We will create roles rather than hardcode named people" | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-048, F-022, U-041
```


---


## Additions after the independent review of 2026-09-23

R-304 | kind: functional | critical: yes | source tag: design | status: ASSUMED
Authorised finance and fundraising staff see every payment that is pending too long, failed, mismatched against its order or donation, or whose webhook was rejected, with the action taken on each.
ASSUMED | source: proposal from drafting finding G-12, serving R-105 and R-182 | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-086, AC-185

R-305 | kind: functional | critical: yes | source tag: document | status: ASSUMED (owner-documented)
Each donation links to a donor record, and a donor's name appears publicly only when the donor explicitly opted in to public recognition.
ASSUMED | source: PRD 17 ("Support donor privacy choices for any public recognition"), PRD 25.1 (Donor), Open Questions FUN5 default | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-087, U-036, AC-190
