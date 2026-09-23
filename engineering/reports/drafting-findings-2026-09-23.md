schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:48Z (no later than: first committed in 7fbd018; the exact creation time was not recorded, corrected 2026-09-23)
status: snapshot (written once; a later disposition is a new report that links back)
based-on: the "Findings for the scope writer" sections of the Milestone 2 and Milestone 3 drafts (WF-001), and review finding RF-L3 of the independent review of 2026-09-23

# Drafting findings and their dispositions

The two Milestone 2 and Milestone 3 drafting helpers raised 23 and 24 findings for the scope writer. The independent review (RF-L3) found them undisposed inside owner-facing files. Each now has a disposition: a record that carries it, or an explicit rejection. The original wording is summarised; the drafts remain in `engineering/work/drafts/` (not committed).

## Milestone 2 findings (G-01 to G-23)

| Finding | Summary | Disposition |
| --- | --- | --- |
| G-01 | Bank transfer cannot meet the payment-confirmation guardrail | Carried: C-002 and U-053 (owner) |
| G-02 | PRD 9.1 lists Campaigns and Products as CMS types and PRD 8 lists their components, but they are Milestone 2 | Carried: R-067 now says these components are built with Milestone 2, where their data exists; U-016 decides what Donate does in Milestone 1 |
| G-03 | Clarification A1 milestone order against PRD v0.3 | Carried: C-004, closed by D-005 |
| G-04 | Settlement handoff drifting toward a live feed to the operations application | Carried: R-171 (one-way export only); PRD 20 needs a separate scope for anything more |
| G-05 | Superseded Clarification text about fee tracking and HR | Rejected as scope: D-006; superseded by PRD v0.3 |
| G-06 | Support pages near the fee boundary (fee concession policy, financial aid) | Carried: migrate as content under U-005; no fee workflow (R-007) |
| G-07 | Gateway selection needs PAY1, PAY2, PAY3 and FUN1 first | Carried: F-007 dependency line (U-026, U-027, U-028, U-032) |
| G-08 | No availability target for donations and checkout | Carried: U-058 |
| G-09 | No retention for money records | Carried: U-057 |
| G-10 | No source for payment and cross-border rules | Carried: U-056, with U-013 for the platform |
| G-11 | Private file storage needed before Milestone 3 (payment evidence, paid downloads) | Carried: D-035 (a private zone from Milestone 2) and architecture section 16 |
| G-12 | No staff view of payment exceptions | New feature: F-086 |
| G-13 | No donor record or public-recognition display | New feature: F-087 |
| G-14 | Receipts (F-041) and notifications (F-055) overlap | Accepted boundary: F-041 owns the receipt document and its issuer rules; F-055 owns delivery of every transaction message |
| G-15 | Parent or student pricing needs an identity the platform lacks before Milestone 3 | Carried: U-043 (SHOP5); the recommendation stays "no audience pricing" until Milestone 3 |
| G-16 | Uniforms could drift into fee charging | Carried: U-039 (SHOP1); public sale only; charging to a school account is out of scope (R-007) |
| G-17 | No finance role | Carried: U-096 |
| G-18 | Donations should not launch without acknowledgements | Accepted: a Milestone 2 release condition; F-040 and F-041 go live together (scope.md section 24) |
| G-19 | Refund initiation from the website has no feature | Rejected for now: A-013 (gateway dashboard); additive scope through change control if PAY5 changes |
| G-20 | Recurring cancellation has a consumer-protection element | Carried: R-145 (UNKNOWN) and U-028 |
| G-21 | Legacy giving and endowments are not online payments | Accepted: migrate as content; endowment may become a restricted fund under U-033 |
| G-22 | Which actions need two-person approval | Carried: U-099 |
| G-23 | No instruction-shaped text in the sources | Noted; nothing to carry |

## Milestone 3 findings (1 to 24)

| Finding | Summary | Disposition |
| --- | --- | --- |
| 1 | No D- for the owner's admissions answers | Carried: D-033 adopts the owner's written Clarification answers; PRD-only statements retagged ASSUMED (RF-L1) |
| 2 | Guardian sharing, C4 against C5 | Carried: C-001 and U-079 |
| 3 | Student accounts (C2) against PRD 4.2 and ADM9 | Carried: F-080 and U-069; student sign-in is not in Milestone 3 |
| 4 | "At the same time" for a shared proof of income | Carried: U-077 |
| 5 | Waived items and the final PDF | Carried: U-081 |
| 6 | Waiver authority fixed to reviewers against configurable roles | Carried: U-080 |
| 7 | The 5-working-day offer period is observed practice, not a rule; a working-day period needs a calendar | Carried: A-031 (candidate default) and U-097 (non-working-day calendar) |
| 8 | Withdrawing an application | New feature: F-083 |
| 9 | Recognising the same child across applications | Carried: U-098 |
| 10 | Requests to see, correct, export or delete personal data | New feature: F-084 (Needs Decision, with U-013) |
| 11 | Admissions calendar administration has no owner | New feature: F-085 |
| 12 | The current admissions PDF, document list and consent form are not in the project | Carried: U-092 |
| 13 | Milestone 1 impact of consent on galleries | Carried: U-083, now in the Milestone 1 blocker list |
| 14 | Automatic wait-pool offers and offer expiry could record decisions without a person | Carried: R-247 and U-100 |
| 15 | Drift toward the operations application (student records, class allocation, concession management) | Rejected as scope: D-006; Milestone 3 stops at the enrolment transition (U-091) |
| 16 | Clarification A1 milestone order | Closed by D-005 |
| 17 | GOV5 blocks Milestone 1 Google sign-in too | Carried: U-073, now in the Milestone 1 blocker list |
| 18 | No measurement method, RTO or RPO for admissions | Carried: U-011, U-012, U-088 |
| 19 | Regulatory triggers | Carried: U-013, U-074 |
| 20 | Possible merges and splits | F-073, F-065 and F-066 kept; withdrawal and data requests created (F-083, F-084) |
| 21 | Finance and concession-committee viewers are not PRD 5 roles | Carried: U-096 |
| 22 | Vaccination information has no compartment | Carried: U-078 |
| 23 | No instruction-shaped text in the sources | Noted |
| 24 | "Searched" denominators were per draft | Noted: the index is recomputed from all records (features.md) |

47 of 47 findings dispositioned: 5 by new features (F-083 to F-087), 6 by five new questions (U-096 to U-100), 30 by existing records, 3 rejected as scope, 3 noted. U-095 (the testimonial consent rule) comes from review finding RF-L5, not from these drafts.
