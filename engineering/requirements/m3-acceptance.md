schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T07:55Z
status: proposed
based-on: PRD v0.3, Open Questions v0.2, Clarification Questions v0.1, requirements/cross-cutting.md@1; drafted in WF-001 by a scope drafting helper and placed by the scope writer
writer: eng-scope

# Acceptance criteria: Milestone 3: admissions and enrolment

Acceptance criteria for F-056 to F-077. Status tags: ASSUMED (owner-documented) and ASSUMED (PRD) become DECIDED when the owner approves this scope version; UNKNOWN carries a U-. Citations: "PRD 17" is PRD v0.3 section 17, "OQ FUN2" is Open Questions v0.2, "Clar C4" is Clarification Questions v0.1.
## C. Acceptance criteria

Status reads DECIDED (source, D-033) where the requirement is the owner's answer or a PRD statement and no D- exists yet; the scope writer attaches the D- id. Test data in every criterion is synthetic (R-286).

AC-112 | req: R-188 | check: automated | risk: medium | critical: no | status: DECIDED (Clarification C3, D-033)
Given the configuration enables email and password and disables Google sign-in, when a new parent opens the sign-up page, then email and password is offered, Google sign-in is not, and an account can be created with no Google account (R-191).
refs: F-056, R-188, R-191

AC-113 | req: R-189 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 10.2)
Given a signed-in parent whose primary email is not verified, when the parent tries to upload a document or submit an application, then the action is refused with a request to verify the email, and no document version or submission is stored.
refs: F-056, R-189

AC-114 | req: R-190 | check: automated | risk: medium | critical: no | status: DECIDED (Clarification C6, D-033)
Given a child linked to two guardians with separate accounts, when both sign in at the same time from different browsers, then each session works independently and each sees the child according to their own permissions.
refs: F-056, F-057, R-190

AC-115 | req: R-192 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 5, 26.1)
Given two households A and B, when a parent of A requests any record or file of B directly by its identifier through every read and write endpoint, then every request is refused by the server and no data of B is returned.
refs: F-056, F-057, R-192

AC-116 | req: R-194 | check: automated | risk: medium | critical: no | status: DECIDED (Clarification D5, D-033)
Given a household with one guardian's details entered, when the parent starts applications for two children, then the guardian details appear on both applications without being entered again, and a correction to them shows on both unsubmitted applications.
refs: F-057, F-058, R-194

AC-117 | req: R-195 | check: automated | risk: high | critical: yes | status: DECIDED (Clarification C4, D-033); category list UNKNOWN (U-079)
Given an additional guardian granted category X and not category Y for a child, when that guardian opens the child's application, then data in category X is shown and data in category Y is neither shown nor returned by the server.
refs: F-057, R-195, U-079

AC-118 | req: R-196 | check: automated | risk: high | critical: yes | status: DECIDED (Clarification C5, D-033)
Given two legal parents linked to a child with no restriction recorded, when the child's household address is set to one parent only, then the other parent keeps the same access as before.
refs: F-057, R-196

AC-119 | req: R-198 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 10.3); scope of restriction UNKNOWN (U-071)
Given a restriction recorded against guardian G for child C with an effective time T, when G requests C's restricted information, documents or final PDF after T, then the server refuses every request, and G receives no notification carrying that information after T.
refs: F-057, R-198, U-071

AC-120 | req: R-199 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 12)
Given a guardian relationship, when a staff member records or lifts a restriction or a parent changes a sharing choice, then an audit event exists naming the actor, the change and the time, and it cannot be edited through the application.
refs: F-057, R-199

AC-121 | req: R-201 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 12, 33)
Given one account with three children, when the parent starts an application for each, then three applications exist, each with its own status, review history and decision, and an action on one does not change the others.
refs: F-058, R-201

AC-122 | req: R-202 | check: automated | risk: medium | critical: no | status: ASSUMED (owner-documented, PRD 11.2)
Given academic year N is active and year N+1 is configured open for applications, when a parent starts an application, then the parent can choose year N+1 and a grade available for it.
refs: F-058, R-202

AC-123 | req: R-204 | check: automated | risk: medium | critical: no | status: DECIDED (Clarification D1, D-033)
Given the academic-year boundary configured as September to August, when an administrator changes a year-group's availability for a year, then parents see the change on their next page load with no redeployment, and applications can be started on any date the configuration allows (rolling admissions, R-203).
refs: F-058, R-203, R-204

AC-124 | req: R-205 | check: real-system | risk: high | critical: no | status: DECIDED (Clarification E1, PRD 33, D-033)
Given an administrator with form-edit permission on staging, when they add a required field, reorder two sections, preview the new version and activate it, then new applications show the change with no code deployment between the edit and the change (R-210, R-287).
refs: F-059, R-205, R-210, R-287

AC-125 | req: R-206 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 13.1)
Given the form administration interface and its server endpoints, when an administrator attempts to delete or rename the application id, child identity key, household link, workflow state or an audit field, then the server refuses the change.
refs: F-059, R-206

AC-126 | req: R-207 | check: automated | risk: medium | critical: no | status: ASSUMED (owner-documented, PRD 13.1)
Given a field configured to be required only when nationality is not Sri Lankan, when a parent selects Sri Lankan, then the field is hidden and not required, and when the parent selects another nationality, then it is shown and required on the server too.
refs: F-059, R-207

AC-127 | req: R-208 | check: automated | risk: medium | critical: no | status: ASSUMED (owner-documented, PRD 13.2)
Given a parent part-way through section 3, when the browser is closed and the parent signs in again, then the answers already entered are present and the parent resumes at section 3; and a request that bypasses the browser with an invalid value is rejected by the server with a field-level error (R-211). Accessibility of the same flow is checked against WCAG 2.2 AA (R-212).
refs: F-059, R-208, R-211, R-212

AC-128 | req: R-209 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 13.2)
Given an application submitted under form version 3, when version 4 is activated with a field removed and another relabelled, then the submitted application still shows version 3 and all its stored answers unchanged.
refs: F-059, R-209

AC-129 | req: R-213 | check: automated | risk: medium | critical: no | status: ASSUMED (owner-documented, PRD 14.1)
Given a checklist rule requiring a visa document only for a non-Sri Lankan applicant, when two applications differ only in nationality, then only the non-Sri Lankan one lists the visa document.
refs: F-060, R-213

AC-130 | req: R-214 | check: automated | risk: medium | critical: no | status: DECIDED (Clarification E2, D-033)
Given any new application, when its checklist is generated, then proof of income is a required item.
refs: F-060, R-214

AC-131 | req: R-215 | check: automated | risk: medium | critical: no | status: DECIDED (Clarification E2, D-033); "same time" window UNKNOWN (U-077)
Given two children of one household whose applications fall within the configured "same time" window, when one proof of income is uploaded and linked to both, then both checklists show the proof item satisfied by that one document.
refs: F-060, R-215, U-077

AC-132 | req: R-216 | check: automated | risk: medium | critical: no | status: DECIDED (Clarification E2, D-033)
Given a proof of income provided on date D and a freshness period configured as one year, when a sibling's application is started one year or more after D, then the proof item is Missing and asks for a new document; and when the period is changed in configuration, the new value applies without redeployment.
refs: F-060, R-216

AC-133 | req: R-217 | check: automated | risk: high | critical: yes | status: DECIDED (Clarification E7, PRD 33, D-033)
Given a document item with version 1 uploaded, when the parent uploads version 2 before submission and version 3 after submission, then versions 1, 2 and 3 all remain stored and retrievable by authorised staff, versions 1 and 2 show Superseded, and no storage object of an earlier version was deleted or changed.
refs: F-060, R-217, R-219

AC-134 | req: R-218 | check: automated | risk: medium | critical: no | status: ASSUMED (owner-documented, PRD 14.2)
Given a document item, when it moves through Missing, Uploaded, Replacement requested, Uploaded and Accepted, then at each step it shows exactly one of the PRD 14.2 states, and the record shows which version was accepted.
refs: F-060, R-218

AC-135 | req: R-220 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 26.1); limits UNKNOWN (U-084)
Given the configured accepted types and maximum size, when a parent uploads a disallowed type or an oversized file, or the storage write fails, then the parent sees a failure message and the checklist item does not show Uploaded (R-293).
refs: F-060, R-220, R-293, U-084

AC-136 | req: R-221 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 26.2)
Given an uploaded admissions document, when the public media library is listed and the document's storage location is requested without a signed-in authorised session, then the document is absent from the library and every unauthenticated request is refused (also covers R-226 for anonymous access).
refs: F-061, R-221, R-226

AC-137 | req: R-222 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 21.3)
Given staff member S authorised for a document at time T1, when S's role is removed at T2 and S requests the same download again, then the second request is refused, and an administrative access log entry exists for the first (R-225).
refs: F-061, R-222, R-225

AC-138 | req: R-223 | check: inspection | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 21.3)
Given the deployed storage configuration, when the admissions, Trust, public content and backup zones are inspected, then they are separate zones owned by the institution's account and none is owned by an individual staff account.
refs: F-061, R-223

AC-139 | req: R-230 | check: automated | risk: high | critical: yes | status: DECIDED (Clarification E8, PRD 14.5, D-033)
Given a complete application, when the parent types their name and confirms the declaration, then a signature record is stored with the signer's account identity, timestamp, declaration version and submission context, and a typed name is accepted without any upload (R-229).
refs: F-062, R-229, R-230

AC-140 | req: R-231 | check: automated | risk: medium | critical: no | status: ASSUMED (owner-documented, PRD 11.1)
Given an application with one required field empty, when the parent tries to submit, then submission is refused on the server and the missing field is named.
refs: F-062, R-231

AC-141 | req: R-232 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 10.4)
Given the server does not respond to a submission request, when the parent views the application, then it is not shown as Submitted; and when the parent retries after the server had in fact stored the first request, then exactly one submission exists.
refs: F-062, R-232

AC-142 | req: R-234 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 22)
Given a fee payment returned as successful by the browser redirect only, when no server-to-server verification or signed webhook has confirmed it, then the application fee state is not Paid; and when a valid signed webhook arrives, then it becomes Paid with the amount stored in minor units and currency LKR (R-236).
refs: F-063, R-234, R-236

AC-143 | req: R-235 | check: automated | risk: high | critical: yes | status: DECIDED (platform-guardrails.md, PRD 33, D-033)
Given one confirmed fee payment, when the same signed webhook is delivered three times and a webhook with a mismatched amount arrives, then exactly one payment is recorded and the mismatched one is held as a visible error, not as Paid.
refs: F-063, R-235

AC-144 | req: R-294 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 22)
Given a fee payment that ends pending, failed or cancelled, when the parent and a reviewer view the application, then both see a not-paid state naming which one, and the parent can start a new payment attempt.
refs: F-063, R-294

AC-145 | req: R-237 | check: automated | risk: medium | critical: no | status: DECIDED (Clarification D9, PRD 33, D-033)
Given a submitted application, when a reviewer requests a replacement document with an instruction, then the item shows Replacement requested, the parent sees the instruction in the application area, and the parent can upload a new version while other structural fields stay locked (R-241).
refs: F-064, R-237, R-241

AC-146 | req: R-238 | check: automated | risk: high | critical: yes | status: DECIDED (Clarification E6, PRD 33, D-033)
Given a user without the waive permission, when that user tries to waive a required document through the interface or the server, then the waiver is refused; and given a reviewer, when the reviewer waives with an empty reason, then the waiver is refused.
refs: F-064, R-238

AC-147 | req: R-239 | check: automated | risk: high | critical: yes | status: DECIDED (Clarification E6, PRD 26.1, D-033)
Given a reviewer waives a document with a reason, when the audit log is read, then an event records the reviewer, the item, the reason and the time, and the item shows Waived with that reason.
refs: F-064, R-239

AC-148 | req: R-240 | check: real-system | risk: medium | critical: no | status: DECIDED (PRD 15.2, Clarification F1, D-033)
Given the default admissions workflow on staging, when an administrator disables the Assessment scheduling stage for one grade and assigns the Decision review transition to a different role, then new applications for that grade skip the stage and only the new role can perform the transition, with no deployment (R-288).
refs: F-064, R-240, R-288

AC-149 | req: R-242 | check: automated | risk: medium | critical: no | status: ASSUMED (owner-documented, PRD 15.3)
Given one assessment type set to self-booking and another to staff-assigned, when a parent opens each, then only the self-booking type offers available slots to the parent, and the staff-assigned type shows the appointment only after staff assign it.
refs: F-065, R-242

AC-150 | req: R-243 | check: automated | risk: low | critical: no | status: ASSUMED (owner-documented, PRD 15.3)
Given a booked appointment, when staff record a reschedule, a cancellation and a no-show on three appointments, then each shows its state in the history, and a reminder is sent at the configured time before each remaining appointment using the active template.
refs: F-065, R-243

AC-151 | req: R-245 | check: automated | risk: medium | critical: no | status: ASSUMED (owner-documented, PRD 15.2); content UNKNOWN (U-062)
Given two scorecard templates configured for two grades, when an assessor records an assessment for an applicant in each grade, then each uses its grade's template and stores scores, observations and a recommendation.
refs: F-066, R-245, U-062

AC-152 | req: R-247 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 3.3)
Given any application, when every scheduled job, import and automated rule in the system has run, then no decision exists that lacks an authorised person as actor; and every recorded decision has an audit event with that person and time (R-254).
refs: F-067, R-247, R-254

AC-153 | req: R-248 | check: automated | risk: medium | critical: no | status: ASSUMED (owner-documented, PRD 15.2)
Given the outcome "deferred" disabled and "conditional" relabelled in configuration, when an approver records a decision, then "deferred" is not offered and "conditional" shows its new label.
refs: F-067, R-248

AC-154 | req: R-249 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 5.1, 15.2)
Given second approval configured for "rejected" and separation of reviewer and approver switched on, when the reviewer of an application records "rejected", then the decision stays pending until a different authorised person approves it, and the reviewer cannot give that approval.
refs: F-067, R-249

AC-155 | req: R-251 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 15.2, 34); value UNKNOWN (U-066)
Given the offer acceptance period set in configuration to a value P, when an offer is issued, then its response deadline is computed from P; and when P is changed, offers issued afterwards use the new value with no redeployment, and the parent can accept or decline before the deadline (R-252).
refs: F-067, R-251, R-252, U-066

AC-156 | req: R-255 | check: automated | risk: medium | critical: no | status: DECIDED (Clarification D3, PRD 33, D-033)
Given a fresh installation, when an administrator views grade capacity, then the defaults read 18 per class, one boys class and one girls class, 36 per grade; and when they change a class to 20, then remaining capacity reflects 20 with no redeployment and the change is audited (R-257).
refs: F-068, R-255, R-257

AC-157 | req: R-256 | check: automated | risk: medium | critical: no | status: ASSUMED (owner-documented, PRD 16.2)
Given a grade intake set to wait-pool only, when an approver records an outcome, then an accepted offer cannot be issued for that intake and the wait-pool outcome is available; and staff see the remaining capacity and wait-pool count for it.
refs: F-068, R-256, R-257

AC-158 | req: R-258 | check: automated | risk: high | critical: yes | status: DECIDED (Clarification D4, PRD 33, D-033); timestamp definition UNKNOWN (U-076)
Given three applicants placed in the wait pool with ordering timestamps t1 < t2 < t3, when the wait pool is listed, then they appear in the order t1, t2, t3, and each ordering timestamp is shown unchanged from when it was recorded.
refs: F-068, R-258, U-076

AC-159 | req: R-259 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 16.3)
Given a wait-pool entry, when a user without the priority permission, or with it but no reason, tries to change its position, then the change is refused; and a permitted change with a reason is audited and leaves the original ordering timestamp unchanged.
refs: F-068, R-259

AC-160 | req: R-261 | check: automated | risk: medium | critical: no | status: DECIDED (Clarification D9, PRD 33, D-033)
Given an application in the internal stage Eligibility or admissions review with an open replacement request, when the parent views it, then the parent sees the mapped external status (default Under Review) and the pending request in the application area (R-263), while staff see the internal stage.
refs: F-069, R-261, R-263

AC-161 | req: R-262 | check: automated | risk: medium | critical: no | status: ASSUMED (owner-documented, PRD 15.2)
Given an application with internal notes, a scorecard and an approver recorded, when the parent's status view and its server responses are inspected, then none of those items is present.
refs: F-069, R-262

AC-162 | req: R-264 | check: automated | risk: high | critical: yes | status: DECIDED (Clarification E9, PRD 33, D-033); waived-item rule UNKNOWN (U-081)
Given an application with every required item accepted except one document in Uploaded, when every completion trigger runs, then no final PDF exists; and when that document is accepted, then exactly one final PDF is generated.
refs: F-070, R-264, U-081

AC-163 | req: R-265 | check: inspection | risk: medium | critical: no | status: ASSUMED (owner-documented, PRD 14.5)
Given a generated final PDF for a synthetic application, when it is opened, then it shows the application id, all form values, the declaration and signature record, the checklist summary, the relevant timestamps and a generated-on date.
refs: F-070, R-265

AC-164 | req: R-267 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 16.4); event UNKNOWN (U-067)
Given the enrolment transition configured to require an accepted offer and a completed consent step, when staff attempt it for an application missing the consent step, then it is refused naming the missing step; and when the steps are complete it succeeds and the application shows Enrolled.
refs: F-071, R-267, U-067

AC-165 | req: R-269 | check: inspection | risk: high | critical: yes | status: DECIDED (D-006, D-033 for this criterion)
Given the enrolled student record as built, when its fields and screens are inspected, then it holds no fee balance, receivable, HR or operational portal function.
refs: F-071, R-269

AC-166 | req: R-270 | check: automated | risk: high | critical: yes | status: DECIDED (Clarification B5, D-033); forms UNKNOWN (U-072)
Given the photo consent step enabled for enrolment with consent form version 2 active, when a parent records a choice, then the choice is stored against the student with form version 2 and time, and disabling the step in configuration removes it from new enrolments.
refs: F-072, R-270, U-072

AC-167 | req: R-271 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 9.3); block or flag UNKNOWN (U-083)
Given a gallery image linked to a student whose consent is not approved, when a content editor opens the image, then the editor sees that the image is not cleared for publication.
refs: F-072, F-016, R-271, U-083

AC-168 | req: R-275 | check: automated | risk: low | critical: no | status: DECIDED (Clarification D7, D-033)
Given enquiry registration switched off, when a visitor opens the Admissions area, then no registration entry point exists; and when switched on, it appears with no redeployment.
refs: F-073, R-275

AC-169 | req: R-276 | check: automated | risk: high | critical: yes | status: DECIDED (Clarification E5, D-033)
Given a rejected and a withdrawn application with documents, when the retention job runs with no retention values set, then every document and version of both applications is still stored.
refs: F-074, R-276

AC-170 | req: R-278 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 26.3) and ASSUMED (R-279)
Given a document whose configured retention period has elapsed, when an authorised person approves its deletion, then the file is removed, an audit event records who approved it and when, and that audit event survives the deletion; and no document is removed without such an approval (R-279).
refs: F-074, R-278, R-279

AC-171 | req: R-280 | check: real-system | risk: low | critical: no | status: DECIDED (Clarification A6, D-033)
Given a supported mobile browser on staging, when a signed-in parent chooses install, then the admissions experience installs and opens to the signed-in application area.
refs: F-075, R-280

AC-172 | req: R-281 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 10.4)
Given a parent who viewed an uploaded document and their application in the installed app, when they sign out and the client storage and caches are inspected, then no document content and no personal record remain.
refs: F-075, R-281

AC-173 | req: R-282 | check: automated | risk: medium | critical: no | status: ASSUMED (owner-documented, PRD 32)
Given 30 synthetic applications in mixed states, when a reviewer opens the admissions queue, then each application appears once with its state, missing items and next action, and the counts per state add up to 30 of 30.
refs: F-076, R-282

AC-174 | req: R-283 | check: not-testable | risk: high | critical: yes | status: UNKNOWN (U-087)
Not testable until the owner names which roles may export sensitive admissions data. Once named: given a role without export permission, when it requests an export, then the export is refused.
refs: F-076, R-283, U-087

AC-175 | req: R-284 | check: automated | risk: medium | critical: no | status: ASSUMED (A-033)
Given a submitted application for grade 3 in year N, when authorised staff transfer it to grade 4 with a reason and the configured approval is given, then it shows grade 4, its history records the transfer and reason, its submitted answers and wait-pool timestamp are unchanged, and its checklist is re-evaluated for grade 4 (R-285).
refs: F-077, R-284, R-285

AC-176 | req: R-226 | check: automated | risk: high | critical: yes | status: DECIDED (PRD 26.2, Clarification E3, D-033)
Given users holding only a content, Trust or shop role, when they request a proof-of-income file, a medical field or a learning-support field of any application through every endpoint, then every request is refused; and a user granted only the proof-of-income compartment can read proof of income but not medical fields (R-227).
refs: F-060, F-061, R-226, R-227

AC-177 | req: R-228 | check: automated | risk: high | critical: yes | status: DECIDED (Clarification E4, D-033)
Given an admissions reviewer without the medical and learning-support compartment, when the reviewer opens an application, then ordinary admissions data is shown and medical and learning-support data is neither shown nor returned by the server; and granting the compartment through administration shows it with no deployment.
refs: F-060, R-228

AC-178 | req: R-286 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 24.3)
Given a full synthetic application journey with unique marker values in every personal field and document, when the application logs, error reports and outgoing analytics payloads for that journey are searched for the markers, then none is found (0 of N marker values).
refs: F-056, F-058, F-062, R-286

AC-179 | req: R-289 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 25.3)
Given a checklist rule change with an effective date in the future, when an application is started before and another after that date, then each uses the rule in force on its date, and the change is audited with who made it.
refs: F-059, F-068, R-289

AC-180 | req: R-292 | check: automated | risk: medium | critical: no | status: ASSUMED (owner-documented, PRD 23)
Given the email provider rejects a remediation request email, when the parent signs in, then the request is shown in the application area, and staff can see that the email failed.
refs: F-069, R-292

AC-181 | req: R-296 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 10.1)
Given an admissions reviewer with an open session, when an administrator suspends the account, then the reviewer's next request to any admissions record or file is refused; and a role the owner names as privileged cannot be used without MFA (R-297, U-085).
refs: F-064, F-056, R-296, R-297, U-085

### PRD 33 admissions criteria coverage

| PRD 33 criterion | AC-M3 |
| --- | --- |
| Privileged staff accounts use MFA (admissions roles) | AC-181 |
| An applicant can create a household, add multiple children and reuse shared information where permitted | AC-116, AC-121, AC-131 |
| Application fields and policy parameters can be changed through authorised administration without a code redeployment | AC-124, AC-132, AC-155, AC-156, AC-179 |
| A reviewer can flag missing information, request a new or different document, and waive a requirement only with a recorded reason | AC-145, AC-146, AC-147 |
| Uploading a new document never silently deletes the previous version | AC-133 |
| Parents see simplified admissions status while staff retain the detailed internal workflow | AC-160, AC-161 |
| Continuous rolling admissions with a September to August academic-year model | AC-122, AC-123 |
| Default capacity of 18 per class and 36 per grade can be changed as configuration | AC-156 |
| Wait-pool order supports the current first-come rule and preserves the ordering timestamp | AC-158, AC-159 |
| A final application PDF is generated only when the configured completion and acceptance conditions are met | AC-162 |
| Payments are gateway-verified and duplicate-safe (applied to the admission fee) | AC-142, AC-143 |

11 of 11 admissions-related PRD 33 criteria are covered.

---


## Additions after the independent review of 2026-09-23

AC-182 | req: R-301 | check: automated | risk: high | critical: yes | status: ASSUMED (owner-documented, PRD 14.4)
Given a submitted application holding a place, when the parent withdraws it, then its status becomes Withdrawn, its documents and history remain visible to authorised staff, the place returns to capacity, and the action is audited.
refs: F-083

AC-184 | req: R-303 | check: automated | risk: medium | critical: no | status: ASSUMED (owner-documented, PRD 11.2, 25.2)
Given an authorised administrator, when they close a year group's application window in configuration, then the start-application flow no longer offers that year group, without a deployment, and the change is audited.
refs: F-085
