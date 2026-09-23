schema: 1
version: 2
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:55Z
revised: 2026-09-23T10:09Z
status: proposed
based-on: scope.md@2 (sections 4, 6, 9), architecture.md@2 (sections 2, 9, 16), decisions-architecture.md (D-039 supersedes D-031; D-028; D-045 DECIDED), decisions.md (D-043), reports/review-delivery-2026-09-23.md, requirements/m0-m1.md@1 (R-094, R-095, AC-046, AC-047), requirements/cross-cutting.md@1 (R-022, R-028, R-041), features/m1-platform-and-cutover.md (F-034, F-035), open-questions/m0-m1.md@1 (U-008, U-013, U-022), telemetry.md@2 (TS-016), flags.md@2 (FL-001, FL-002)
writer: eng-feedback

# Analytics plan (ANALYTICS_PLAN)

The events that would measure Milestone 1's three questions (programme interest, enquiry conversion, content engagement) and give R-022 its field data. **Nothing here is collected yet, and nothing may be until three things are settled:** whether analytics runs at cutover at all (U-022), what the cookie and privacy texts allow (U-008, with the adviser under U-013), and which collector receives the events (D-039, the owner's choice). Until then this plan is a contract for how events are shaped, so that when they are switched on no personal field can slip in (R-028, AC-046).

The measures below have no targets. The owner's success measures (scope.md section 4) name no numeric value other than R-022's, and this plan invents none. Analytics are evidence for the owner's decisions; they never become a requirement on their own.

## Changes in version 2

Revision after the L2 review of 2026-09-23 (reports/review-delivery-2026-09-23.md). One line per finding this file addresses.

- RF-B1 (reporting side): analytics reporting reads through the read-only role of D-045, which is denied every secret-class column, and under option 1 sees only the event tables or their reporting view. Section 6.
- RF-B18: whether the Trust site is public is owned by flags.md FL-001; this file only measures `site = trust` while FL-001 is ON. Sections 3 and 6.
- RF-B23: device_class is mobile, tablet, desktop on every event here and in telemetry.md TS-016 (version 1 of telemetry.md had two values).
- RF-B24: "cookieless" is no longer attributed to D-039, which says nothing about cookies; it is this plan's own recommendation, and whether consent is needed stays with the adviser (U-013). Section 1.
- RF-B25: the claim that hour-rounded times make matching impossible is withdrawn; rounding reduces the risk, and low volume can still single out an event. Section 3 and question Q-F2.
- D-043: no host exists yet, so no collector can run anywhere but E0; nothing changes for the event contract.

## 1. Rules for every event

- **No personal field, ever.** No name, email, phone number, free-text form content, admissions field, IP address, full user agent, full referrer URL, URL query string, account id, or any identifier that follows a person between visits (R-028, AC-046). | ASSUMED (owner-documented, R-028)
- **No visitor identifier.** No cookie, local-storage id, fingerprint or session id. Every event stands alone. Measures are therefore aggregate ratios over a period, not per-visitor funnels. Linking events within one visit would need a pseudonymous id, which counts as personal; that is a decision for the owner with the adviser (Q-F3). | recommendation of this plan. D-039 says nothing about cookies (version 1 wrongly attributed "cookieless" to it); it leaves the collector to the owner and whether consent or a banner is needed to the adviser (U-013). This plan draws no legal conclusion: being cookieless does not by itself settle whether consent is needed
- **Staff areas emit nothing.** No event from the admin panel, sign-in pages or any authenticated route.
- **Server-side where possible.** An enquiry that was stored is counted by the server (it knows the outcome); the browser only reports what only the browser can see (a view, a click, Web Vitals).
- **The collector drops unknown fields.** Every event is validated against its schema on receipt; an event with any field not listed here is rejected whole, not trimmed.
- **The IP address the collector necessarily sees is never stored**, and no geolocation is derived from it.
- **One name, one meaning.** An event name is never reused for a different meaning.

## 2. Event catalogue

Every cell is filled or UNKNOWN with its question. Emitted-where and validated cells are empty until Develop and Verify act.

| Name | Refs | Purpose | Decision or question the data settles | Data class | Consent basis | Retention | Owner | Emitted where | Validated |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| page_view | F-034, R-094, AC-046 | count views of public pages by content type and item | which programmes and stories draw interest; the denominator of every other measure | none | UNKNOWN (U-008, U-013) | UNKNOWN (Q-F2) | UNKNOWN (Q-F1) | not yet | not yet |
| cta_click | F-034, R-094, F-033 | count clicks on the named calls to action | whether visitors find the admissions call to action (U-006), the application form, the giving page (U-016) and the operations link | none | UNKNOWN | UNKNOWN | UNKNOWN | not yet | not yet |
| document_download | F-034, F-018 | count downloads of public documents | which documents parents use, for example the application form until Milestone 3 replaces it | none | UNKNOWN | UNKNOWN | UNKNOWN | not yet | not yet |
| enquiry_submitted | F-034, F-028, R-094 | count enquiries that were stored, by form and by the template of the page the form sat on | enquiry conversion | none | UNKNOWN | UNKNOWN | UNKNOWN | server, at the moment the submission is stored | not yet |
| web_vital | R-022, TS-016 | field Core Web Vitals per template | whether R-022 holds for real visitors (INP can only be measured in the field) | none | UNKNOWN | UNKNOWN | UNKNOWN | not yet | not yet |

Not proposed, because no decision named so far needs them: scroll depth, time on page, search terms (F-029 is not in Version 1 unless U-022 says so), form-start or abandonment events, outbound link tracking beyond the named calls to action, campaign parameters. Each can be added when the owner names the decision it would support.

## 3. Payload fields

```
event:     page_view
field           | type                       | class | why the purpose needs it
site            | enum iman, trust           | none  | two sites are measured apart (D-023); trust occurs only while flags.md FL-001 is ON, the one owner of whether the Trust site is public
content_type    | enum page, programme, story, event, profile_listing, gallery, publication, document_page, listing, other | none | interest by type
content_key     | public content id or slug  | none  | which programme or story; public content only, never a draft or a hidden profile
path            | the canonical public path, no query string, no fragment | none | ties a view to the URL inventory after cutover
referrer_class  | enum search, social, direct, internal, other | none | how visitors arrive (J1.1) without storing the referrer URL
device_class    | enum mobile, tablet, desktop, from the viewport width | none | mobile share for R-024 and R-022, without the user agent
```

```
event:     cta_click
field           | type                       | class | why
site            | enum                       | none  | as above
cta_key         | enum admissions, enquire, application_form, giving_page, contact, operations_link | none | the call to action, from a closed list the owner confirms
page_template   | enum as content_type       | none  | where the click happened
```

```
event:     document_download
field           | type                       | class | why
site            | enum                       | none  |
document_key    | public document id         | none  | which document; public documents only
document_version| integer                    | none  | whether a new version changes use
```

```
event:     enquiry_submitted
field           | type                       | class | why
site            | enum                       | none  |
form_key        | form definition key        | none  | which form
page_template   | enum as content_type       | none  | which kind of page the enquiry came from
                  (no submission id, no field value, no time finer than the hour)
```

```
event:     web_vital
field           | type                       | class | why
site            | enum                       | none  |
template        | enum home, programme, news_post, contact, other | none | R-022 names these four templates
metric          | enum LCP, INP, CLS, TTFB   | none  |
value           | number (milliseconds, or unitless for CLS) | none |
device_class    | enum mobile, tablet, desktop | none | the same three values as page_view and telemetry.md TS-016
```

Times on every event are rounded to the hour at storage. This reduces how easily an event can be matched to a server log line or an enquiry by its timestamp; it does not prevent it. When traffic is low, one hour may hold a single enquiry_submitted for a form, and that event can then be matched to the stored submission by form and hour (review RF-B25: version 1 claimed matching was impossible, which nothing supports). The event still carries no personal field, so a match reveals only that the enquirer viewed or clicked something that hour. Whether that residual risk needs coarser times, suppression of small counts in reports, or nothing, is part of Q-F2 for the owner with the adviser. | recommendation, part of Q-F2

## 4. Measures

```
measure:      programme interest
definition:   page_view with content_type programme, per programme, over all programme page_views, per month
source:       page_view
supports:     which programme pages deserve content work; the owner names any further decision
```

```
measure:      enquiry conversion
definition:   enquiry_submitted (stored) per month over page_view of pages carrying the enquiry form or the admissions call to action in the same month; also enquiry_submitted by page_template
source:       enquiry_submitted, page_view
supports:     a baseline before Milestone 2 conversion tracking (U-022's recommendation); an aggregate ratio, not a per-visitor funnel
```

```
measure:      content engagement
definition:   page_view per story, event and gallery item in its first 30 days after publication (the window is a proposal the owner may change); document_download per document per month; cta_click over page_view per template
source:       page_view, document_download, cta_click
supports:     what content staff publish more of; no target
```

```
measure:      field Core Web Vitals (R-022)
definition:   75th percentile of web_vital value per template and metric over 28 days
source:       web_vital
supports:     R-022, telemetry.md TS-016
```

## 5. Consent test log

Only where the owner's regime requires consent, which is UNKNOWN until U-008 and U-013. The rows are filled in E0 or E1 with a synthetic visitor when the regime is known. Because no event carries an identifier, the expected result under denied and unknown consent is what the adviser says: either the same anonymous events, or none.

| Consent state | Event set exercised | Identifying events observed | Result | Evidence |
| --- | --- | --- | --- | --- |
| granted | all five | zero required (no event identifies) | not run | |
| denied | all five | zero required | not run | |
| unknown | all five | zero required | not run | |

## 6. Collector (vendor data-flow record)

```
collector:              UNKNOWN: D-039 leaves it to the owner. Option 1 (recommended by eng-architect): first-party event tables in the platform database with a small reporting view; no third party, no second service. Option 2: a self-hosted analytics service beside the application; a second deployable, which the platform guardrails allow only with a decision record and the owner's approval
key mode:               none until chosen; E0 and E1 use a local sink
region and retention:   the platform's own host under option 1; retention UNKNOWN (Q-F2)
data classes sent:      none (section 3)
access roles:           UNKNOWN; recommended: system administrator and a reporting role. At the database, reporting connects as the read-only role of D-045, which is denied every secret-class column; under option 1 the reporting view exposes the event tables only, so reporting cannot read identity or submission data through it (review RF-B1)
key names:              none under option 1
auto-collection:        autocapture off | session replay off | IP enrichment off
excluded screens:       every authenticated route, sign-in, forms' field contents
owner acts done:        none
status:                 designed; BLOCKED for real traffic until U-022, U-008 and the collector choice
```

Option 1 needs event tables. They are not in migration-plan.md version 2 because U-022 has not enabled analytics; when it does, eng-architect adds them to the data model and eng-data writes the MG- record.

## 7. Experiments

None. No experiment is proposed for Milestone 1. The active audience is unknown (U-014), and an experiment is an FL- record with the owner's rollout D-.

## 8. Findings and questions for the owner (proposed, U- ids assigned by the decision-log writer)

- **Q-F1. Who owns the analytics events** (answers questions about them, approves new ones)? Recommendation: the system administrator role. Alternative: a content or communications role once one exists.
- **Q-F2. How long are events kept, and at what time precision?** Recommendation: 25 months of aggregate events, times rounded to the hour, so a year-on-year comparison is possible, and reports that show counts per form per hour only above a minimum count the owner sets (no value proposed here; section 3 explains the residual matching risk). The adviser confirms under U-013.
- **Q-F3. Should events ever be linked within one visit** (to see which pages lead to an enquiry)? Recommendation: no, for Milestone 1: aggregate ratios answer the Milestone 1 questions, and a visit identifier is personal data. Revisit for Milestone 2 donation and shop conversion with the adviser.

Existing questions that block collection: U-022 (analytics at cutover or later), U-008 (cookie and privacy texts), U-013 (obligations), and the collector choice of D-039. AC-046's privacy test can be written and run now against the schemas above (test-strategy.md), before any collector exists.
