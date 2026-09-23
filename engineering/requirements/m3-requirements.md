schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T07:55Z
status: proposed
based-on: PRD v0.3, Open Questions v0.2, Clarification Questions v0.1, requirements/cross-cutting.md@1; drafted in WF-001 by a scope drafting helper and placed by the scope writer
writer: eng-scope

# Requirements: Milestone 3: admissions and enrolment

Requirement records for F-056 to F-077. Status tags: ASSUMED (owner-documented) and ASSUMED (PRD) become DECIDED when the owner approves this scope version; UNKNOWN carries a U-. Citations: "PRD 17" is PRD v0.3 section 17, "OQ FUN2" is Open Questions v0.2, "Clar C4" is Clarification Questions v0.1.
## B. Requirement records

Provenance date: owner answers in Clarification v0.1 and PRD v0.3 statements carry the documents' date, 2026-08-09. Records authored in this draft carry 2026-09-23. "may be changed by: the owner" throughout unless stated.

### Accounts and identity (F-056)

R-188 | kind: functional | critical: no | source tag: owner | status: DECIDED
An applicant parent or guardian can create an account and sign in with email and password, a passwordless email code or link, or Google sign-in, each method enabled or disabled by configuration.
INTENDED, DECIDED | source: the owner, Clarification C3 "combination"; PRD 10.2 "Support a combination of email/password, passwordless email code or link, and Google sign-in where configured." | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-056, AC-112, U-073

R-189 | kind: constraint | critical: yes | source tag: document (PRD 10.2) | status: ASSUMED (owner-documented)
The primary email of an applicant account is verified as owned by the account holder before any sensitive applicant action (upload, submission, signature, payment).
INTENDED, ASSUMED (owner-documented) | source: PRD 10.2 "Verify primary email ownership before sensitive applicant actions." The list of sensitive actions in brackets is ASSUMED (design) | certainty: high for the rule, medium for the list | may be changed by: the owner | 2026-08-09
refs: F-056, AC-113

R-190 | kind: functional | critical: no | source tag: owner | status: DECIDED
Two or more guardians of the same child can each hold their own independently logged-in account.
INTENDED, DECIDED | source: the owner, Clarification C6 "Yes."; PRD 10.2 "Support multiple independently logged-in guardians for the same child." | certainty: high | 2026-08-09
refs: F-056, F-057, AC-114

R-191 | kind: constraint | critical: no | source tag: document (PRD 5.1, 21.1) | status: ASSUMED (owner-documented)
No applicant or guardian needs a Google account to use any admissions function.
INTENDED, ASSUMED (owner-documented) | source: PRD 5.1 "Access must not depend on the user having a Google Workspace account."; PRD 21.1 Google sign-in "Not the only login method." | certainty: high | 2026-08-09
refs: F-056, AC-112

R-192 | kind: never-event | critical: yes | source tag: document (PRD 3.3, 5, 26.1) | status: ASSUMED (owner-documented)
An applicant or guardian account never reads or changes a household, child, application or document record outside the records its relationship permits, whatever request it sends to the server.
INTENDED, ASSUMED (owner-documented) | source: PRD 5 "Own household, children and applications."; PRD 3.3 Least privilege; PRD 26.1 "Server-side authorisation for every protected record and file."; platform-guardrails.md | certainty: high | 2026-08-09
refs: F-056, F-057, AC-115

R-193 | kind: NFR | critical: yes | source tag: document (PRD 26.1) | status: ASSUMED (owner-documented); required level UNKNOWN
Applicant sign-in, account recovery and public admissions forms have rate limiting and bot protection.
class: security | required level: UNKNOWN (no threshold in any source; eng-architect proposes, the owner approves) | measurement method: UNKNOWN | proved by: eng-test, with eng-review on design and diff
INTENDED, ASSUMED (owner-documented) | source: PRD 26.1 "Secure session handling, account recovery and rate limiting." "Bot protection for public forms and authentication endpoints." | certainty: high for the need | 2026-08-09
refs: F-056

### Household, guardians and sharing (F-057)

R-194 | kind: functional | critical: no | source tag: owner | status: DECIDED
Household, guardians, children and applications are separate related records, and guardian details entered once are linked to every child of the household they apply to.
INTENDED, DECIDED | source: the owner, Clarification D5 "Parent details and supporting documents for each child is presented only once and each child detail is entered after."; PRD 12 | certainty: high | 2026-08-09
refs: F-057, F-058, AC-116

R-195 | kind: business rule | critical: yes | source tag: owner | status: DECIDED
Each additional guardian's access is set per information category, and the categories a guardian can see are those the parents decide.
INTENDED, DECIDED | source: the owner, Clarification C4 "Yes. Build a customizable information sharing. Whatever the parents decide will be accessible to the guardians."; PRD 10.2, 12 "Access can be configured by information category for each guardian relationship." | certainty: high for the rule; the categories are UNKNOWN (U-079) | 2026-08-09
refs: F-057, AC-117, U-079

R-196 | kind: business rule | critical: yes | source tag: owner | status: DECIDED
Each legal parent or guardian keeps access to their child's information unless a documented legal restriction or an approved Academy restriction is recorded; the child living with one parent does not by itself remove the other.
INTENDED, DECIDED | source: the owner, Clarification C5 "A child is joint property in the eyes of the academy. The child may live with a specific parent doesn't mean only that parent is entitled to information about the child."; PRD 10.3; Open Questions ADM11 "preserving the Academy policy of access for both parents by default" | certainty: high | 2026-08-09
refs: F-057, AC-118, U-071

R-197 | kind: constraint | critical: yes | source tag: document (PRD 10.3, 34) | status: UNKNOWN
The exact guardian-access policy wording and the evidence process for recording a restriction are confirmed before production.
INTENDED, UNKNOWN | source: PRD 10.3 "The exact policy wording and evidence process must be confirmed before production."; PRD 34 "Confirm final policy and evidence process with appropriate advisers."; Open Questions ADM11 | certainty: low | 2026-08-09
refs: F-057, U-071

R-198 | kind: never-event | critical: yes | source tag: document (PRD 10.3) | status: ASSUMED (owner-documented)
A guardian with a recorded restriction for a child never reads that child's restricted information after the restriction's effective time, including through documents, notifications or the final PDF.
INTENDED, ASSUMED (owner-documented) | source: PRD 10.3 "unless a documented legal restriction or approved Academy restriction is recorded"; PRD 26.1; the scope of "restricted information" (all or some categories) is UNKNOWN, U-071 | certainty: medium | 2026-09-23
refs: F-057, AC-119, U-071

R-199 | kind: functional | critical: yes | source tag: document (PRD 12) | status: ASSUMED (owner-documented)
Every change to a guardian relationship, a sharing choice or a restriction writes an audit event naming who changed it and when.
INTENDED, ASSUMED (owner-documented) | source: PRD 12 "Changes to guardian relationships or restrictions are audited."; platform-guardrails.md "Waivers, decisions, role changes and configuration changes write an audit event." | certainty: high | 2026-08-09
refs: F-057, F-027, AC-120

R-200 | kind: business rule | critical: yes | source tag: owner | status: UNKNOWN
Whether one parent's sharing choice may limit what the other legal parent sees, when no restriction is recorded.
INTENDED, UNKNOWN | source: conflict between Clarification C4 "Whatever the parents decide will be accessible to the guardians." and Clarification C5 (quoted in R-196); see G finding 2 | certainty: low | 2026-09-23
refs: F-057, U-079

### Children and applications (F-058)

R-201 | kind: functional | critical: yes | source tag: document (PRD 12) | status: ASSUMED (owner-documented)
One account can create applications for several children, and each child keeps a separate application, review history, assessment result and decision.
INTENDED, ASSUMED (owner-documented) | source: PRD 12; PRD 33 "An applicant can create a household, add multiple children and reuse shared information where permitted."; the owner, Clarification D5 "Yes." | certainty: high | 2026-08-09
refs: F-058, AC-121

R-202 | kind: functional | critical: no | source tag: document (PRD 11.1, 11.2) | status: ASSUMED (owner-documented)
A parent chooses the academic year and grade or year group for each application, including a future academic year while another is active.
INTENDED, ASSUMED (owner-documented) | source: PRD 11.1 step 4; PRD 11.2 "The system must support applying for a future academic year while another academic year is active." | certainty: high | 2026-08-09
refs: F-058, AC-122

R-203 | kind: business rule | critical: no | source tag: owner | status: DECIDED
The academic year runs from September to August, held as a configuration value.
INTENDED, DECIDED | source: the owner, Clarification D1 "Continuous rolling admission. Academic year boundary is Sept/Aug."; PRD 11.2; PRD 25.2 Admissions calendar row; D-007 | certainty: high | 2026-08-09
refs: F-058, F-023, AC-123

R-204 | kind: business rule | critical: no | source tag: owner | status: DECIDED
Admissions run continuously (rolling), and application windows, target academic years and year-group availability are configuration values.
INTENDED, DECIDED | source: the owner, Clarification D1 "Continuous rolling admission."; PRD 11.2 "Application windows, target academic year and year group availability remain configurable." Values UNKNOWN, U-090 | certainty: high | 2026-08-09
refs: F-058, AC-123, U-090

### Form engine (F-059)

R-205 | kind: functional | critical: no | source tag: owner | status: DECIDED
An administrator with the permission can add, remove, edit, reorder, require or conditionally display application fields without redeploying the application.
INTENDED, DECIDED | source: the owner, Clarification E1 "have a customizable backend where fields can be removed, edited and new fields can be added."; Clarification D6; PRD 13; PRD 33 | certainty: high | 2026-08-09
refs: F-059, AC-124

R-206 | kind: constraint | critical: yes | source tag: document (PRD 13.1, 25.3) | status: ASSUMED (owner-documented)
Protected core fields (application id, child identity key, household link, workflow state, timestamps, audit fields) cannot be deleted or freely edited through form or configuration administration.
INTENDED, ASSUMED (owner-documented) | source: PRD 13.1 "These are not freely deletable."; PRD 25.3; platform-guardrails.md "Protected core fields ... are never exposed as freely editable configuration." | certainty: high | 2026-08-09
refs: F-059, AC-125

R-207 | kind: functional | critical: no | source tag: document (PRD 13.1) | status: ASSUMED (owner-documented)
A field's visibility or requirement can depend on age, nationality, year group, sibling state, application type or another field's answer.
INTENDED, ASSUMED (owner-documented) | source: PRD 13.1 Rule-driven fields | certainty: high | 2026-08-09
refs: F-059, AC-126

R-208 | kind: functional | critical: no | source tag: document (PRD 8, 13.2) | status: ASSUMED (owner-documented)
The form is section-based with progress indication, autosave and resume, field-level error messages and repeatable items (such as previous schools and siblings).
INTENDED, ASSUMED (owner-documented) | source: PRD 13.2; PRD 8 "save-and-resume behaviour"; PRD 11.1 step 7 | certainty: high | 2026-08-09
refs: F-059, AC-127

R-209 | kind: never-event | critical: yes | source tag: document (PRD 13.2) | status: ASSUMED (owner-documented)
Publishing a new form version never changes the form version recorded on, or the answers stored for, an application already submitted.
INTENDED, ASSUMED (owner-documented) | source: PRD 13.2 "Existing submitted applications retain the form version under which they were submitted." | certainty: high | 2026-08-09
refs: F-059, AC-128

R-210 | kind: functional | critical: no | source tag: document (PRD 13.2) | status: ASSUMED (owner-documented)
An administrator can preview a new form version before it becomes active, and a form version can be tied to an academic year or an effective date.
INTENDED, ASSUMED (owner-documented) | source: PRD 13.2 | certainty: high | 2026-08-09
refs: F-059, AC-124

R-211 | kind: constraint | critical: yes | source tag: owner (D-002) | status: DECIDED (D-002)
Every application field rule enforced in the browser is also enforced on the server.
INTENDED, DECIDED | source: D-002, the owner's settled stack decision, which states the rule; also PRD 13.2 "Server-side validation"; D-002 "React Hook Form and Zod, with validation repeated on the server." | certainty: high | 2026-08-09
refs: F-059, AC-127

R-212 | kind: NFR | critical: no | source tag: document (PRD 30) | status: ASSUMED (owner-documented)
The admissions journeys meet WCAG 2.2 AA and are mobile-first.
class: accessibility | required level: WCAG 2.2 AA | measurement method: automated checks plus manual keyboard and screen-reader-oriented review of critical flows (PRD 29) | proved by: specified by eng-uiux, checked automatically by eng-test and by hand by eng-verify
INTENDED, ASSUMED (owner-documented) | source: PRD 30 Accessibility "Target WCAG 2.2 AA for public and admissions journeys."; Responsive support "mobile-first admissions forms" | certainty: high | 2026-08-09
refs: F-059, AC-127

### Documents (F-060)

R-213 | kind: functional | critical: no | source tag: document (PRD 14.1) | status: ASSUMED (owner-documented)
The document checklist of an application is built from configured rules by application type, nationality, grade or year group and policy version, and covers the current categories (identity, passport or visa, birth certificate, school reports, proof of income, medical or specialist evidence where required, vaccination information, other configured items).
INTENDED, ASSUMED (owner-documented) | source: PRD 14.1 | certainty: high | 2026-08-09
refs: F-060, AC-129

R-214 | kind: business rule | critical: no | source tag: owner | status: DECIDED
Proof of income is required for every application.
INTENDED, DECIDED | source: the owner, Clarification E2 "Every application."; PRD 14.1 "Proof of income is currently required for every application." | certainty: high | 2026-08-09
refs: F-060, AC-130

R-215 | kind: business rule | critical: no | source tag: owner | status: DECIDED
When two or more children of one household apply at the same time, one current proof of income may be linked to all their applications.
INTENDED, DECIDED | source: the owner, Clarification E2 "But when 2 or more children are enrolled at the same time, the can submit one proof for both."; PRD 14.1. The meaning of "at the same time" is UNKNOWN, U-077 | certainty: high for the rule, low for the window | 2026-08-09
refs: F-060, AC-131, U-077

R-216 | kind: business rule | critical: no | source tag: owner | status: DECIDED
When another child of the same household applies one year or more after the proof of income was provided, a new current proof is required by default, and the freshness period is a configuration value.
INTENDED, DECIDED | source: the owner, Clarification E2 "However if child of the same family joins after a year or more a new most current info is needed."; PRD 14.1 "This freshness period must be configurable." | certainty: high | 2026-08-09
refs: F-060, AC-132

R-217 | kind: never-event | critical: yes | source tag: owner | status: DECIDED
An uploaded admissions document is never deleted or overwritten by a later upload, before or after submission.
INTENDED, DECIDED | source: the owner, Clarification E7 "From the system perspective all documents are retained. New documents can be uploaded, not replacing or overwriting the old."; PRD 14.3; PRD 33 | certainty: high | 2026-08-09
refs: F-060, AC-133

R-218 | kind: functional | critical: no | source tag: document (PRD 14.2, 14.3) | status: ASSUMED (owner-documented)
Each checklist item shows one state (Missing, Uploaded, Accepted, Replacement requested, Additional information requested, Waived, Superseded), and the system records which version was accepted or rejected.
INTENDED, ASSUMED (owner-documented) | source: PRD 14.2; PRD 14.3 | certainty: high | 2026-08-09
refs: F-060, AC-134

R-219 | kind: functional | critical: no | source tag: owner | status: DECIDED
A parent may upload a newer version of a document before or after submission when the workflow permits it.
INTENDED, DECIDED | source: the owner, Clarification E7 "Yes."; PRD 14.3 | certainty: high | 2026-08-09
refs: F-060, AC-133

R-220 | kind: constraint | critical: yes | source tag: document (PRD 26.1) | status: ASSUMED (owner-documented); limits UNKNOWN
Uploads are checked for accepted file type and size before they are stored, and a rejected upload is never stored as a document version.
INTENDED, ASSUMED (owner-documented) | source: PRD 26.1 "Strict input validation and safe file upload handling." Accepted types and sizes UNKNOWN, U-084 | certainty: high for the need | 2026-08-09
refs: F-060, AC-135, U-084

### Private storage (F-061)

R-221 | kind: never-event | critical: yes | source tag: document (PRD 26.2, 21.3) | status: ASSUMED (owner-documented)
A sensitive admissions file is never placed in the public media library and is never retrievable through an unauthenticated URL.
INTENDED, ASSUMED (owner-documented) | source: PRD 26.2 "Sensitive files are not placed in the public media library."; PRD 21.3 | certainty: high | 2026-08-09
refs: F-061, AC-136

R-222 | kind: constraint | critical: yes | source tag: document (PRD 21.3, 26.1) | status: ASSUMED (owner-documented)
Every download of a protected file is authorised by the application on the server for that user and that file at the time of the request.
INTENDED, ASSUMED (owner-documented) | source: PRD 21.3 "Authorise file access through the application before providing protected downloads."; PRD 26.1 | certainty: high | 2026-08-09
refs: F-061, AC-137

R-223 | kind: constraint | critical: yes | source tag: document (PRD 21.3) | status: ASSUMED (owner-documented)
Admissions, Trust, public content and backup files are held in separate storage zones owned by the institution, never by an individual staff account.
INTENDED, ASSUMED (owner-documented) | source: PRD 21.3 "Use institution-owned Shared Drives rather than files owned by individual staff accounts." "Separate admissions, Trust, public content and backup storage zones." | certainty: high | 2026-08-09
refs: F-061, AC-138

R-224 | kind: constraint | critical: yes | source tag: document (PRD 21.1, 26.3) | status: UNKNOWN
Whether children's documents may be stored in Google Workspace given where that data is held, and under which obligations; UNKNOWN until the owner names the obligation.
INTENDED, UNKNOWN | source: PRD 21.1 Shared Drives row; PRD 26.3 "appropriate legal or privacy review"; no answer to Clarification P1 | certainty: low | 2026-09-23
refs: F-061, U-075

R-225 | kind: functional | critical: no | source tag: document (PRD 21.3) | status: ASSUMED (owner-documented)
Administrative access to sensitive document areas is logged.
INTENDED, ASSUMED (owner-documented) | source: PRD 21.3 "Log administrative access to sensitive document areas where appropriate." Which areas are "appropriate" is ASSUMED: all admissions document areas | certainty: medium | 2026-08-09
refs: F-061, AC-137

R-226 | kind: never-event | critical: yes | source tag: document (PRD 26.2) | status: ASSUMED (owner-documented)
A content, Trust or shop role never reads medical, learning-support or proof-of-income data or files without holding that compartment's own permission.
INTENDED, ASSUMED (owner-documented) | source: PRD 26.2 "Content staff do not gain access to admissions information by virtue of CMS access." "Trust staff only receive the admissions or shop permissions they separately require."; platform-guardrails.md "Content, Trust and shop roles receive none of them by default." | certainty: high | 2026-08-09
refs: F-060, F-061, F-022, AC-136, AC-176

R-227 | kind: business rule | critical: yes | source tag: owner | status: DECIDED
Which roles may view proof of income is configurable; the current intended viewers are admissions, finance and a concession committee.
INTENDED, DECIDED | source: the owner, Clarification E3 "All of the above. Once again these should be customizable."; PRD 14.1; PRD 26.2 "Proof-of-income access is independently configurable." | certainty: high | 2026-08-09
refs: F-060, F-022, AC-176, U-078

R-228 | kind: business rule | critical: yes | source tag: owner | status: DECIDED
Which roles may view medical and learning-support information is configurable, and that information is restricted separately from ordinary admissions data.
INTENDED, DECIDED | source: the owner, Clarification E4 "Customizable."; PRD 14.1; PRD 26.2 | certainty: high | 2026-08-09
refs: F-060, F-022, AC-177, U-078

### Signature and submission (F-062)

R-229 | kind: business rule | critical: yes | source tag: owner | status: DECIDED
A typed electronic signature is accepted for the admissions declaration.
INTENDED, DECIDED | source: the owner, Clarification E8 "Electronic Typed signature is fine."; PRD 14.5 | certainty: high | 2026-08-09
refs: F-062, AC-139

R-230 | kind: functional | critical: yes | source tag: document (PRD 14.5) | status: ASSUMED (owner-documented)
Each signature records the signer's identity, the timestamp, the declaration version and the submission context.
INTENDED, ASSUMED (owner-documented) | source: PRD 14.5 | certainty: high | 2026-08-09
refs: F-062, AC-139

R-231 | kind: business rule | critical: no | source tag: document (PRD 11.1) | status: ASSUMED (owner-documented)
An application can be submitted only when its required data is present.
INTENDED, ASSUMED (owner-documented) | source: PRD 11.1 step 8 "When required data is present, the parent signs electronically and submits." | certainty: high | 2026-08-09
refs: F-062, AC-140

R-232 | kind: failure expectation | critical: yes | source tag: document (PRD 10.4) | status: ASSUMED (owner-documented)
When the server has not confirmed a submission (network loss, timeout, server error), the parent sees that the application is not yet submitted and can retry, and a retry never creates a second submission.
INTENDED, ASSUMED (owner-documented) | source: PRD 10.4 "Sensitive submissions should only be considered complete after server confirmation."; "never creates a second submission" is ASSUMED (design) | certainty: medium | 2026-08-09
refs: F-062, AC-141

### Application fee (F-063)

R-233 | kind: business rule | critical: yes | source tag: owner | status: UNKNOWN
The application fee amount and the rules for reapplication, withdrawal, deferral and unsuccessful assessment.
INTENDED, UNKNOWN | source: the owner, Clarification D6 "Will provide details later."; Open Questions ADM1; PRD 34 "Model as configuration and confirm before Milestone 3 goes live." | certainty: low | 2026-08-09
refs: F-063, U-061

R-234 | kind: constraint | critical: yes | source tag: document (PRD 22) | status: ASSUMED (owner-documented)
The application fee is taken only through the internal payment interface with hosted or tokenised card entry, and counts as paid only after server-to-server verification or a signed, idempotent webhook.
INTENDED, ASSUMED (owner-documented) | source: PRD 22; platform-guardrails.md "Money paths fail closed" | certainty: high | 2026-08-09
refs: F-063, F-038, AC-142

R-235 | kind: never-event | critical: yes | source tag: document (platform-guardrails.md) | status: ASSUMED (owner-documented)
An application fee is never marked paid while its payment is unknown, mismatched or unverifiable, and one payment is never recorded twice.
INTENDED, DECIDED | source: platform-guardrails.md "An unknown, mismatched or unverifiable state is an error that stays visible, never a silent fallback to 'paid'."; PRD 30 Data integrity "Idempotent gateway webhook processing." | certainty: high | 2026-09-23
refs: F-063, AC-143

R-236 | kind: constraint | critical: yes | source tag: document (platform-guardrails.md) | status: ASSUMED (owner-documented)
Fee amounts are stored in the currency's minor units with an explicit currency code, LKR by default.
INTENDED, DECIDED | source: platform-guardrails.md; PRD 22 "Support for LKR" | certainty: high | 2026-09-23
refs: F-063, AC-142

### Review and remediation (F-064)

R-237 | kind: functional | critical: no | source tag: owner | status: DECIDED
A reviewer can flag a missing or insufficient detail or document and request more information or a new or different upload, with a reason or instruction the parent sees.
INTENDED, DECIDED | source: the owner, Clarification D9 "if a document or detail is missing, the application reviewer should be able to flag it and ask for more details to be submitted."; PRD 11.1 step 11; PRD 14.2; PRD 33 | certainty: high | 2026-08-09
refs: F-064, AC-145

R-238 | kind: business rule | critical: yes | source tag: owner | status: DECIDED
Only a reviewer may waive a required document, and a reason must be given when waiving.
INTENDED, DECIDED | source: the owner, Clarification E6 "Only a reviewer could waive a document giving a reason when the waive button is clicked."; PRD 14.2 Waived; PRD 33 | certainty: high | 2026-08-09
refs: F-064, AC-146, U-080

R-239 | kind: never-event | critical: yes | source tag: owner | status: DECIDED
A requirement is never set to Waived without a recorded reason and an audit event naming the reviewer.
INTENDED, DECIDED | source: Clarification E6 (quoted in R-238); PRD 26.1 "Audit trails for high-impact actions such as document waiver" | certainty: high | 2026-08-09
refs: F-064, AC-147

R-240 | kind: functional | critical: no | source tag: document (PRD 15.2) | status: ASSUMED (owner-documented)
Administrators can enable or disable workflow stages, define allowed transitions and set which roles may perform each transition, without code changes.
INTENDED, ASSUMED (owner-documented) | source: PRD 15.2; the owner, Clarification F1 "definable roles who can change what workflow and parameter"; D-007 | certainty: high | 2026-08-09
refs: F-064, F-024, AC-148

R-241 | kind: business rule | critical: no | source tag: document (PRD 15.1) | status: ASSUMED (owner-documented)
A submitted application is locked from ordinary structural edits by the applicant, while the applicant can still respond to review requests.
INTENDED, ASSUMED (owner-documented) | source: PRD 15.1 Submitted | certainty: high | 2026-08-09
refs: F-064, AC-145

### Scheduling (F-065)

R-242 | kind: functional | critical: no | source tag: document (PRD 15.3) | status: ASSUMED (owner-documented)
Assessment appointments support staff assignment and parent self-booking from approved available slots, with the mode chosen per intake or assessment type.
INTENDED, ASSUMED (owner-documented) | source: PRD 15.3 | certainty: high | 2026-08-09
refs: F-065, AC-149, U-065

R-243 | kind: functional | critical: no | source tag: document (PRD 15.3) | status: ASSUMED (owner-documented)
Reschedule, cancellation and no-show states are recorded, and reminders are template-driven with configurable timing.
INTENDED, ASSUMED (owner-documented) | source: PRD 15.3; PRD 23 "Reminder timing should be configurable." | certainty: high | 2026-08-09
refs: F-065, AC-150

R-244 | kind: functional | critical: no | source tag: document (PRD 15.3, 21.1) | status: ASSUMED (owner-documented)
Where enabled, appointment events can be placed on Google Calendar.
INTENDED, ASSUMED (owner-documented) | source: PRD 15.3 "Appointment events may integrate with Google Calendar."; PRD 23 | certainty: high | 2026-08-09
refs: F-065, U-073

### Scorecards (F-066)

R-245 | kind: functional | critical: no | source tag: document (PRD 15.1, 15.2) | status: ASSUMED (owner-documented)
An assessor records a configurable scorecard, observations and a recommendation, from a template that can vary by age or grade.
INTENDED, ASSUMED (owner-documented) | source: PRD 15.1 Assessment; PRD 15.2 "Assessment templates can vary by age or grade." | certainty: high | 2026-08-09
refs: F-066, AC-151

R-246 | kind: business rule | critical: no | source tag: owner | status: UNKNOWN
The assessment types, scorecard fields and reviewer roles by age or year group.
INTENDED, UNKNOWN | source: Open Questions ADM2; the owner, Clarification F1 "Create a customizable workflow as you understand based on an Academy's Business (K-12)." (a delegation to a configurable default, A-028, not a rule) | certainty: low | 2026-08-09
refs: F-066, U-062, A-028

### Decisions and offers (F-067)

R-247 | kind: never-event | critical: yes | source tag: document (PRD 3.3) | status: ASSUMED (owner-documented)
An admissions decision is never recorded without an authorised person performing it; no automated rule, timer or import records a decision.
INTENDED, ASSUMED (owner-documented) | source: PRD 3.3 "final admissions decisions remain authorised human actions."; platform-guardrails.md "An admissions decision is always recorded by an authorised person." | certainty: high | 2026-08-09
refs: F-067, AC-152

R-248 | kind: functional | critical: no | source tag: document (PRD 15.2) | status: ASSUMED (owner-documented)
Decision outcomes include accepted, conditional, wait pool, deferred, re-assess, declined and rejected, with configurable labels and availability.
INTENDED, ASSUMED (owner-documented) | source: PRD 15.2 | certainty: high | 2026-08-09
refs: F-067, AC-153

R-249 | kind: functional | critical: yes | source tag: document (PRD 5.1, 15.2) | status: ASSUMED (owner-documented)
A second approval can be required for selected outcomes by configuration, and where configured the person who reviews cannot also give the final approval.
INTENDED, ASSUMED (owner-documented) | source: PRD 15.2 "A second approval can be required for selected outcomes without code changes."; PRD 5.1 "reviewer versus final admissions approver where configured" | certainty: high | 2026-08-09
refs: F-067, AC-154

R-250 | kind: business rule | critical: yes | source tag: owner | status: UNKNOWN
Who may issue or approve each outcome (final offers, conditional offers, rejection, deferment, reassessment, wait pool), and the operational default for single or multi-step approval.
INTENDED, UNKNOWN | source: Open Questions ADM3; Clarification F2 (answered only by the general F1 statement); PRD 34 "Confirm operational default before launch." | certainty: low | 2026-08-09
refs: F-067, U-063

R-251 | kind: business rule | critical: yes | source tag: document (PRD 15.2, 34) | status: ASSUMED (owner-documented) for configurability; value UNKNOWN
The offer acceptance period is a configuration value and is never a fixed number in code.
INTENDED, ASSUMED (owner-documented) | source: PRD 15.2 "Offer acceptance periods must be configurable rather than hardcoded."; PRD 34 "Do not hardcode a fixed number of days."; value UNKNOWN (ADM6, U-066). OBSERVED current practice: the Clarification F6 question refers to "the current 5-working-day offer acceptance period"; the owner did not confirm it as a rule | certainty: high for configurability | 2026-08-09
refs: F-067, AC-155, U-066, A-031

R-252 | kind: functional | critical: no | source tag: document (PRD 15.1) | status: ASSUMED (owner-documented)
Offer details, conditions and response deadline are produced from templates, and the parent records acceptance or decline, after which required next steps are tracked.
INTENDED, ASSUMED (owner-documented) | source: PRD 15.1 Offer or conditional offer; Accepted or declined | certainty: high | 2026-08-09
refs: F-067, AC-155

R-253 | kind: business rule | critical: no | source tag: owner | status: UNKNOWN
How offer conditions are represented, cleared, expired and escalated.
INTENDED, UNKNOWN | source: Open Questions ADM4; Clarification F4 (no specific answer) | certainty: low | 2026-08-09
refs: F-067, U-064

R-254 | kind: functional | critical: yes | source tag: document (PRD 26.1) | status: ASSUMED (owner-documented)
Every admissions decision, offer, acceptance and decline writes an audit event naming the person and time.
INTENDED, ASSUMED (owner-documented) | source: PRD 26.1 "Audit trails for high-impact actions such as ... admissions decision"; PRD 30 Auditability | certainty: high | 2026-08-09
refs: F-067, F-027, AC-152

### Capacity and wait pool (F-068)

R-255 | kind: business rule | critical: no | source tag: owner | status: DECIDED
Default capacity is 18 students per class, with one boys class and one girls class per grade level, giving 36 per grade; all three are configuration values.
INTENDED, DECIDED | source: the owner, Clarification D3 "A grade level has 18 student per class one for boys and one for girls. Total 36 students"; PRD 16.1 "These figures must be configuration values and not hardcoded business logic."; D-007 | certainty: high | 2026-08-09
refs: F-068, AC-156

R-256 | kind: functional | critical: no | source tag: document (PRD 16.2) | status: ASSUMED (owner-documented)
Capacity is configurable by academic year, grade or year group, class or section and gender grouping, and each intake is in one state: open, wait-pool only or closed.
INTENDED, ASSUMED (owner-documented) | source: PRD 16.2 | certainty: high | 2026-08-09
refs: F-068, AC-157, U-068

R-257 | kind: functional | critical: yes | source tag: document (PRD 16.2) | status: ASSUMED (owner-documented)
Capacity changes take effect without redeployment and are audited, and admissions staff see remaining capacity and wait-pool count.
INTENDED, ASSUMED (owner-documented) | source: PRD 16.2 | certainty: high | 2026-08-09
refs: F-068, AC-156, AC-157

R-258 | kind: business rule | critical: yes | source tag: owner | status: DECIDED
The wait pool is ordered first come, by a defined and consistently recorded timestamp, and the priority method is configurable for future policy changes.
INTENDED, DECIDED | source: the owner, Clarification D4 "First come basis."; PRD 16.3; PRD 33 "Wait-pool order supports the current first-come rule and preserves the ordering timestamp." Which timestamp is UNKNOWN, U-076 | certainty: high for the rule | 2026-08-09
refs: F-068, AC-158, U-076

R-259 | kind: never-event | critical: yes | source tag: document (PRD 16.3) | status: ASSUMED (owner-documented)
A wait-pool position is never changed by hand without the permission, a recorded reason and an audit event, and the original ordering timestamp is never altered.
INTENDED, ASSUMED (owner-documented) | source: PRD 16.3 "Manual priority changes, if ever allowed, require permission, reason and audit history."; PRD 33 "preserves the ordering timestamp" | certainty: high | 2026-08-09
refs: F-068, AC-159, A-039

R-260 | kind: business rule | critical: yes | source tag: document (PRD 16.3) | status: UNKNOWN
Which event's timestamp orders the wait pool (for example account creation, submission, completeness, or fee payment).
INTENDED, UNKNOWN | source: PRD 16.3 "The timestamp used for ordering must be defined and consistently recorded." | certainty: low | 2026-08-09
refs: F-068, U-076

### Parent status (F-069)

R-261 | kind: business rule | critical: no | source tag: owner | status: DECIDED
Parents see simplified external statuses mapped from the internal workflow, while staff see the detailed internal workflow.
INTENDED, DECIDED | source: the owner, Clarification D9 "Simplified."; PRD 15.2 "Parents see simplified statuses such as Submitted, Under Review, Assessment, Decision and Complete"; PRD 25.2 Workflow "external status mapping"; PRD 33 | certainty: high | 2026-08-09
refs: F-069, AC-160, A-035

R-262 | kind: never-event | critical: no | source tag: document (PRD 15.2) | status: ASSUMED (owner-documented)
The parent status view never shows an internal stage name, internal note, scorecard or approver identity that the external status mapping does not expose.
INTENDED, ASSUMED (owner-documented) | source: PRD 15.2 "rather than all internal workflow detail"; PRD 11.1 step 13. The listed item types are ASSUMED (design) | certainty: medium | 2026-09-23
refs: F-069, AC-161

R-263 | kind: functional | critical: no | source tag: document (PRD 23) | status: ASSUMED (owner-documented)
Important applicant actions (remediation requests, appointments, decisions) appear inside the authenticated application area as well as by email.
INTENDED, ASSUMED (owner-documented) | source: PRD 23 "Important applicant actions should also appear inside the authenticated application area." | certainty: high | 2026-08-09
refs: F-069, F-026, AC-160

### Final PDF (F-070)

R-264 | kind: never-event | critical: yes | source tag: owner | status: DECIDED
A final application PDF is never generated for an application with any required form item or requested document that is not accepted (treatment of waived items: U-081).
INTENDED, DECIDED | source: the owner, Clarification E9 "It should be when all the requested documents and form is fully filled and accepted. Do not generate a pdf for partially completed applications."; PRD 14.5; PRD 33 | certainty: high | 2026-08-09
refs: F-070, AC-162, U-081

R-265 | kind: functional | critical: no | source tag: document (PRD 14.5) | status: ASSUMED (owner-documented)
The final PDF contains the application id, form values, declaration and signature record, document checklist summary, relevant timestamps and a generated-on date.
INTENDED, ASSUMED (owner-documented) | source: PRD 14.5 | certainty: high | 2026-08-09
refs: F-070, AC-163

R-266 | kind: business rule | critical: no | source tag: owner | status: UNKNOWN
Who receives the final PDF: the Academy only, or the Academy and the parent.
INTENDED, UNKNOWN | source: Clarification E9 asked "for the Academy and/or parent"; the owner's answer "Yes." does not choose | certainty: low | 2026-08-09
refs: F-070, U-082

### Enrolment (F-071)

R-267 | kind: constraint | critical: yes | source tag: document (PRD 16.4) | status: ASSUMED (owner-documented)
The enrolment transition is a configured transition that validates that the required admissions steps are complete, and no final enrolment rule is fixed in code.
INTENDED, ASSUMED (owner-documented) | source: PRD 16.4 "The data model must support a clear configured transition with validation that required admissions steps are complete. No final enrolment rule should be hardcoded" | certainty: high | 2026-08-09
refs: F-071, AC-164

R-268 | kind: business rule | critical: yes | source tag: owner | status: UNKNOWN
The event that makes an applicant an enrolled student, and how admission or student numbers are generated.
INTENDED, UNKNOWN | source: Open Questions ADM7; Clarification G1 "Refer to the answer F. ... We will look into specifics before we start the exact task."; PRD 16.4; PRD 34 | certainty: low | 2026-08-09
refs: F-071, U-067

R-269 | kind: constraint | critical: yes | source tag: owner | status: DECIDED
The enrolled student record holds no fee tracking, receivables, HR or broader student and parent operational portal functions, which belong to the separate operations application.
INTENDED, DECIDED | source: D-006; PRD 4.2 "Broader student and parent operational portals belonging to the independent school operations application."; PRD 20 | certainty: high | 2026-08-09
refs: F-071, AC-165, U-091

### Consent (F-072)

R-270 | kind: functional | critical: yes | source tag: owner | status: DECIDED
Student photo and media consent is captured as a configurable enrolment option or step.
INTENDED, DECIDED | source: the owner, Clarification B5 "We have a consent form for this, this could be an ad-on in the enrollment process."; PRD 4.1; PRD 9.3 | certainty: high | 2026-08-09
refs: F-072, AC-166

R-271 | kind: functional | critical: yes | source tag: document (PRD 9.3) | status: ASSUMED (owner-documented)
A public media record that shows a student can reference that student's approved consent state, so content staff can see whether the image is cleared for publication.
INTENDED, ASSUMED (owner-documented) | source: PRD 9.3; PRD 9.1 Galleries "photo consent metadata" | certainty: high | 2026-08-09
refs: F-072, F-016, AC-167

R-272 | kind: business rule | critical: yes | source tag: document (PRD 9.3) | status: UNKNOWN
Whether publishing an image of a student without an approved consent state is blocked, or only flagged to content staff.
INTENDED, UNKNOWN | source: PRD 9.3 says staff can "identify whether a student image is cleared for publication"; no source says publication is blocked | certainty: low | 2026-09-23
refs: F-072, F-016, U-083

R-273 | kind: business rule | critical: yes | source tag: owner | status: UNKNOWN
Which consent forms (student image and others) are digitised, and which policy versions are retained.
INTENDED, UNKNOWN | source: Open Questions ADM12 | certainty: low | 2026-08-09
refs: F-072, U-072

R-274 | kind: constraint | critical: yes | source tag: document (PRD 26) | status: UNKNOWN
The legal obligations for consent to use images of children; UNKNOWN until the owner names the obligation.
INTENDED, UNKNOWN | source: PRD 26 (children's personal information); no source names the obligation | certainty: low | 2026-09-23
refs: F-072, U-074

### Enquiry and orientation (F-073)

R-275 | kind: business rule | critical: no | source tag: owner | status: DECIDED
Enquiry or orientation registration is an optional feature an administrator enables or disables.
INTENDED, DECIDED | source: the owner, Clarification D7 "As an optional feature with a toggle, it could be enabled or disabled."; PRD 11.1 step 5 | certainty: high | 2026-08-09
refs: F-073, AC-168, U-086

### Retention (F-074)

R-276 | kind: business rule | critical: yes | source tag: owner | status: DECIDED
All admissions documents are retained by default, including those of rejected or withdrawn applications, and the retention period is a configuration value.
INTENDED, DECIDED | source: the owner, Clarification E5 "All documents, period customizable."; PRD 14.4 | certainty: high | 2026-08-09
refs: F-074, AC-169

R-277 | kind: constraint | critical: yes | source tag: document (PRD 14.4, 26.3) | status: UNKNOWN
The production retention values are set only from a legally reviewed Academy retention schedule; the values are UNKNOWN.
INTENDED, UNKNOWN | source: PRD 14.4 "A legally reviewed retention schedule must be finalised before production"; PRD 26.3; PRD 34; Open Questions ADM10 | certainty: low | 2026-08-09
refs: F-074, U-070

R-278 | kind: failure expectation | critical: yes | source tag: document (PRD 26.3) | status: ASSUMED (owner-documented)
When a record or document is archived or deleted under retention, the audit evidence that it existed and who acted on it remains.
INTENDED, ASSUMED (owner-documented) | source: PRD 26.3 "support retention, archive and deletion workflows without losing required audit evidence." What counts as "required" is UNKNOWN (U-070) | certainty: medium | 2026-08-09
refs: F-074, F-027, AC-170

R-279 | kind: never-event | critical: yes | source tag: design | status: ASSUMED
No admissions document version is deleted except by a retention or deletion workflow action that an authorised person approves and that writes an audit event.
ASSUMED | source: design, from PRD 14.3, 14.4, 26.3 and platform-guardrails.md "Documents are versioned and never overwritten or deleted by a new upload." | accepted by: pending the scope writer | depends on it: F-074, F-061 | revisit: ADM10 answer | 2026-09-23
refs: F-074, AC-170, A-032

### PWA (F-075)

R-280 | kind: functional | critical: no | source tag: owner | status: DECIDED
The authenticated admissions experience can be installed as a PWA from a supported browser.
INTENDED, DECIDED | source: the owner, Clarification A6 "Yes."; PRD 10.4; Open Questions section 1 | certainty: high | 2026-08-09
refs: F-075, AC-171

R-281 | kind: never-event | critical: yes | source tag: document (PRD 10.4) | status: ASSUMED (owner-documented)
The installed app never stores an admissions document or a personal record in a client-side cache that persists after sign-out.
INTENDED, ASSUMED (owner-documented) | source: PRD 10.4 "Do not cache sensitive documents or personal records in an insecure client-side manner." "after sign-out" is ASSUMED (the testable reading) | certainty: medium | 2026-08-09
refs: F-075, AC-172

### Queue and reporting (F-076)

R-282 | kind: functional | critical: no | source tag: document (PRD 32, 16.2) | status: ASSUMED (owner-documented)
Admissions staff can see each application's queue state, missing items and next action, and the remaining capacity and wait-pool count, without spreadsheets.
INTENDED, ASSUMED (owner-documented) | source: PRD 32 Review efficiency; PRD 16.2 | certainty: high | 2026-08-09
refs: F-076, AC-173

R-283 | kind: business rule | critical: yes | source tag: owner | status: UNKNOWN
Which roles may export sensitive admissions data (for example to a spreadsheet).
INTENDED, UNKNOWN | source: Clarification R4 (unanswered, and not carried into Open Questions v0.2) | certainty: low | 2026-09-23
refs: F-076, AC-174, U-087

### Transfer (F-077)

R-284 | kind: business rule | critical: no | source tag: owner | status: ASSUMED
Authorised staff can transfer an application to another year group or academic year, giving a reason, subject to a configurable approval.
ASSUMED | source: the owner delegated the design, Clarification D8 "Build the workflow from your understanding keeping room for changes." | accepted by: pending the owner (A-033) | depends on it: F-077 | revisit: Milestone 3 start | 2026-09-23
refs: F-077, AC-175, A-033

R-285 | kind: failure expectation | critical: no | source tag: design | status: ASSUMED
A transfer keeps the application's history, submitted answers and wait-pool timestamp, and re-evaluates its document checklist for the new target.
ASSUMED | source: design, from PRD 13.2 (form version retained) and PRD 16.3 (ordering timestamp) | accepted by: pending the owner (A-033) | depends on it: F-077 | revisit: Milestone 3 start | 2026-09-23
refs: F-077, AC-175, A-033

### Cross-cutting

R-286 | kind: never-event | critical: yes | source tag: document (PRD 24.3, platform-guardrails.md) | status: ASSUMED (owner-documented)
Real applicant, guardian or child data never appears in fixtures, logs, analytics events, error reports, screenshots or prompts to a model, and uploaded documents and sensitive admissions fields are never sent to an analytics service.
INTENDED, ASSUMED (owner-documented) | source: PRD 24.3 "Do not expose applicant personal data, uploaded documents or sensitive admissions fields to analytics services."; platform-guardrails.md | certainty: high | 2026-08-09
refs: F-056, F-058, F-062, F-067, AC-178

R-287 | kind: constraint | critical: yes | source tag: owner | status: DECIDED
Every admissions value the sources name as changeable (fees, capacity, deadlines, offer periods, freshness period, application windows, workflow stages and transitions, role permissions, form fields, checklist rules, external status mapping) is changed through authorised administration without a code change or redeployment.
INTENDED, DECIDED | source: the owner, Clarification D6 "All parameters and values should be customizable. Nothing hardcoded. Many of these figures keeps changing over time. No rebuild and redeployment, just adjust the parameter."; D-007; PRD 3.3, 25.2, 30 Configurability | certainty: high | 2026-08-09
refs: F-023, F-059, F-068, AC-124, AC-156

R-288 | kind: constraint | critical: yes | source tag: owner | status: DECIDED
Admissions permissions and approvals attach to roles and workflow states, never to a named person.
INTENDED, DECIDED | source: the owner, Clarification F1 "The system should be designed customizable and parameter passing of variables with definable roles who can change what workflow and parameter."; Clarification B3; D-007; PRD 3.3 | certainty: high | 2026-08-09
refs: F-022, F-064, F-067, AC-148

R-289 | kind: constraint | critical: yes | source tag: document (PRD 25.3) | status: ASSUMED (owner-documented)
A configuration change that affects live applications takes effect through a version or effective date, is audited, and can require a second approval where configured.
INTENDED, ASSUMED (owner-documented) | source: PRD 25.3 "Changes that affect live applications should use versioned configuration or effective dates where necessary." "High-impact configuration changes should be auditable and, where appropriate, require a second approval." | certainty: high | 2026-08-09
refs: F-023, F-059, F-068, AC-179

R-290 | kind: NFR | critical: yes | source tag: document (PRD 30) | status: ASSUMED (owner-documented) for availability; RTO and RPO UNKNOWN
The admissions service is available 99.9 percent of the time, excluding planned maintenance.
class: availability and recovery | required level: 99.9 percent availability (PRD 30); RTO UNKNOWN; RPO UNKNOWN | measurement method: UNKNOWN (measurement window and probe not stated) | proved by: the prover in eng-architect decision-checklists section 3; recovery rehearsal by eng-devsecops
INTENDED, ASSUMED (owner-documented) | source: PRD 30 Availability "Target 99.9 percent for the public site and admissions service, excluding planned maintenance." | certainty: medium (a PRD target not yet confirmed by the owner in an answer) | 2026-08-09
refs: F-056 to F-077, U-088

R-291 | kind: constraint | critical: yes | source tag: document (PRD 26, 26.3) | status: UNKNOWN
The legal obligations that apply to children's personal data and sensitive data (identity documents, proof of income, medical and learning-support information), including lawful basis, consent, and requests to access, correct or delete personal data; UNKNOWN until the owner names the obligation.
INTENDED, UNKNOWN | source: PRD 26 "Security and privacy must therefore be treated as core product requirements"; PRD 26.3 "appropriate legal or privacy review"; Clarification R1 and R5 unanswered | certainty: low | 2026-09-23
refs: F-056 to F-077, U-074

R-292 | kind: failure expectation | critical: no | source tag: document (PRD 23) | status: ASSUMED (owner-documented)
When an admissions email cannot be delivered, the request or decision it carried is still visible in the parent's application area and the failure is visible to staff.
INTENDED, ASSUMED (owner-documented) | source: PRD 23 "Important applicant actions should also appear inside the authenticated application area."; "visible to staff" is ASSUMED (design) | certainty: medium | 2026-08-09
refs: F-026, F-069, AC-180

R-293 | kind: failure expectation | critical: yes | source tag: document (PRD 10.4, 26.1) | status: ASSUMED (owner-documented)
An upload that fails validation or whose storage write is not confirmed is reported to the parent as failed, and the checklist item never shows Uploaded for it.
INTENDED, ASSUMED (owner-documented) | source: PRD 10.4 "only ... complete after server confirmation"; PRD 26.1 safe file upload handling | certainty: medium | 2026-08-09
refs: F-060, AC-135

R-294 | kind: failure expectation | critical: yes | source tag: document (PRD 22) | status: ASSUMED (owner-documented)
A fee payment in a pending, failed or cancelled state leaves the application in a visible not-paid state that the parent and staff can see, and the parent can retry.
INTENDED, ASSUMED (owner-documented) | source: PRD 22 "Clear failure, cancelled and pending payment states."; platform-guardrails.md | certainty: high | 2026-08-09
refs: F-063, AC-144

R-295 | kind: NFR | critical: no | source tag: document (PRD 30) | status: ASSUMED (owner-documented); level UNKNOWN
The admissions service supports several times the current admissions volume without architectural redesign.
class: performance (scalability) | required level: UNKNOWN (current admissions volume is not stated; U-093) | measurement method: UNKNOWN | proved by: eng-verify in a comparable environment
INTENDED, ASSUMED (owner-documented) | source: PRD 30 Scalability | certainty: low for the level | 2026-08-09
refs: F-056 to F-077, U-093

R-296 | kind: constraint | critical: yes | source tag: document (PRD 10.1) | status: ASSUMED (owner-documented)
Suspending an admissions staff account or removing a role takes effect immediately across admissions records and files.
INTENDED, ASSUMED (owner-documented) | source: PRD 10.1 "Account suspension and role removal must take effect immediately across protected areas." | certainty: high | 2026-08-09
refs: F-022, F-064, AC-181

R-297 | kind: constraint | critical: yes | source tag: owner | status: DECIDED for privileged roles; scope UNKNOWN
Privileged roles require MFA; which admissions roles count as privileged is UNKNOWN.
INTENDED, DECIDED | source: the owner, Clarification C7 "Yes."; PRD 5.1 "Privileged roles require MFA."; the admissions role list is UNKNOWN, U-085 | certainty: high for the rule | 2026-08-09
refs: F-021, F-022, F-056, AC-181, U-085

---


## Additions after the independent review of 2026-09-23

R-301 | kind: functional | critical: yes | source tag: document | status: ASSUMED (owner-documented)
A parent can withdraw an application, and authorised staff can withdraw one on a parent's request; a withdrawn application keeps its documents and history under the retention rules, releases any place it held, and cannot be resubmitted without a new application.
ASSUMED | source: PRD 14.4 ("documents from rejected or withdrawn applications"), Open Questions ADM1 (withdrawal fee rules); the behaviour on places and resubmission is a proposal | certainty: medium | may be changed by: the owner | 2026-09-23
refs: F-083, U-061, AC-182

R-303 | kind: functional | critical: no | source tag: document | status: ASSUMED (owner-documented)
Authorised administrators maintain the admissions calendar (academic-year boundary, application windows, target years, year-group availability) through configuration, with changes audited.
ASSUMED | source: PRD 11.2, PRD 25.2 (Admissions calendar) | certainty: high | may be changed by: the owner | 2026-08-09
refs: F-085, U-090, AC-184
