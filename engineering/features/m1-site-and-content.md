schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T07:49Z
status: proposed
based-on: requirements/cross-cutting.md@1, requirements/m0-m1.md@1, reports/audit-2026-09-23.md, ux/current-site-audit.md
writer: eng-scope (INTENDED facet)

# Features: Milestone 1, public site and content (Version 1)

Version 1 is Milestone 1: the public website and CMS that let WordPress be retired (PRD 31). Primary journey J1: a prospective parent discovers the Academy and sends an enquiry. J2: staff publish content through the configured workflow. J3: cutover with no lost URL. The journeys are in scope.md section 13. Records are compact: attributes 1 to 13 on one line each.

```
F-008 | name: Design system: tokens and Academy components | state: In progress (tokens and the S1 components built 2026-09-24; U-006, U-019, U-025 answered by D-056, D-057, D-059) | hold: none
class: MVP or Version 1 | critical: no | journey step: J1.1 to J1.4 (every public page)
source: PRD 8; D-009; ux/current-site-audit.md; ux/tokens-proposed.md (proposed, not approved)
1 user: visitors, parents, content staff | ASSUMED
2 problem: 44 raw colours, 30 font sizes, 43 to 48 h1 per page and no token layer make the current look impossible to maintain | ASSUMED (ux audit section 6)
3 value: the recognisable Academy look, accessible and consistent, without a page builder | DECIDED (D-009)
4 trigger: any page render | ASSUMED
5 workflow: tokens approved by the owner, components built, used by every template | ASSUMED
6 expected result: AC-009, AC-010, AC-011 | ASSUMED
7 dependencies: needs U-006 (soft for tokens, blocking for the navigation component), U-025 (blocking, open: owner approval of tokens-proposed.md), F-002 (blocking)
  domains touched: dependency: touched, component and icon libraries (Font Awesome Pro licence, U-019) | data: none | delivery: none | observability: none | rollout: none
8 business rules: R-067, R-068, R-023, R-008 | ASSUMED
9 acceptance criteria: AC-009, AC-010, AC-011
10 MVP status: Version 1, every step of J1 renders through it | ASSUMED
11 future status: not deferred
12 risk: an adjusted accent colour changes the brand feel; the owner signs off (U-025) | ASSUMED
13 uncertainty: U-006, U-019, U-025
refs: R-067, R-068, R-023, AC-009, AC-010, AC-011, U-006, U-019, U-025
built: tokens in src/app/(frontend)/globals.css (D-056; breakpoints A-047), Nunito Sans (DP-041) and Lucide (DP-049), components src/components/site/ (header with the Admissions call to action of D-057, footer, hero, text, call to action, quote, statistics), tests src/components/site/site.test.tsx (one h1, AC-010; contrast of every token pair used, AC-011 in part). Not yet: the rest of the R-067 component list (with S3), the four-section menu (F-009), the automated accessibility scan and owner review against the baseline screenshots (AC-009, AC-011; Playwright and axe, DP-025 and DP-026, not yet accepted).
```

```
F-009 | name: Site shell: navigation, footer, global settings and banners | state: Implemented (2026-09-27 on dev-ahmed: site-settings collection per site with drafts and versions, published by holders of cms.navigation.manage (D-080); defaults seeded at start-up with the four sections and the Admissions call to action of D-057, 42 of the 45 links of today's menu at today's addresses (the 3 featured stories arrive with F-012) and the Academy's address and section numbers; header with dropdown panels that follow their buttons, a tabbed full-width menu on small screens, skip link, timed banner, footer; page titles use the settings' suffix; AC-013 and the service half of AC-012 proved by tests; independent review findings fixed 2026-09-27 (drafts and history limited to the sites a person manages, the directions link kept); verified on staging 2026-09-28 at c9ab568 (reports/verification-2026-09-28.md: AC-012 and AC-013 pass on the running system; the menu checked by hand in a real browser, working, with design changes wanted later; the not-found page without the shell is routed to F-031, SCR-025)) | hold: none (U-006 answered by D-057)
class: MVP or Version 1 | critical: yes | journey step: J1.1
source: PRD 7.2, PRD 9.1; D-009; ux/current-site-audit.md section 2.6
1 user: visitors; staff who edit menus | ASSUMED
2 problem: the current menu is built by the page builder, every menu link costs a redirect, and the footer shows another school's demo text | ASSUMED (audit 3.3, 5.4; ux 2.6)
3 value: the familiar four-category menu and tabbed mobile menu, correct links, a truthful footer, editable without a developer | ASSUMED
4 trigger: every page view; a staff edit | ASSUMED
5 workflow: staff edit navigation and settings, publish, cache refreshes | ASSUMED
6 expected result: AC-012, AC-013 | ASSUMED
7 dependencies: needs F-008 (blocking), F-010 (blocking), F-022 (blocking: who may edit), U-006 (blocking, open), F-033 (soft), F-037 (soft: separate navigation tree for the Trust)
  domains touched: data: touched, navigation and settings records | delivery: none | dependency: none | observability: none | rollout: none
8 business rules: R-069 | ASSUMED
9 acceptance criteria: AC-012, AC-013
10 MVP status: Version 1, J1.1 | ASSUMED
11 future status: not deferred. Structural: the navigation carries a site dimension so the Trust can have its own tree (F-037)
12 risk: an IA change the owner did not intend loses the familiar structure (critical for J1) | ASSUMED
13 uncertainty: U-006
refs: R-069, AC-012, AC-013, U-006
```

```
F-010 | name: Pages built from structured blocks | state: Verified (AC-014 PASS, reports/verification-2026-09-26.md; slice S1 part 4) | hold: none
class: MVP or Version 1 | critical: no | journey step: J1.2, J2.1
source: PRD 8, PRD 9.1, PRD 28.1 step 6
1 user: content staff; visitors | ASSUMED
2 problem: 44 of 72 pages are free-form page-builder canvases (audit section 4) that cannot be governed | ASSUMED
3 value: consistent pages that staff can edit safely | ASSUMED
4 trigger: staff create or edit a page | ASSUMED
5 workflow: choose blocks, fill content and SEO fields, submit to the workflow (F-024) | ASSUMED
6 expected result: AC-014 | ASSUMED
7 dependencies: needs F-008 (blocking), F-020 (blocking), F-024 (blocking), F-030 (soft), F-019 (soft)
  domains touched: data: touched, page records | delivery: none | dependency: none | observability: none | rollout: none
8 business rules: R-070 | ASSUMED
9 acceptance criteria: AC-014
10 MVP status: Version 1, J1.2 and J2.1 | ASSUMED
11 future status: not deferred
12 risk: a block library too small forces awkward pages; too large brings back free layout | ASSUMED
13 uncertainty: none open
refs: R-070, AC-014
built: src/collections/Pages.ts, the approved blocks src/modules/cms/blocks.ts (text, call to action, quote, statistics; rich text limited to structure), public rendering src/app/(frontend)/[[...slug]]/page.tsx, site by host src/modules/cms/site.ts. AC-014 tested (blocks, no code, JSON, HTML, CSS or style field; links are site paths or https). Security review 2026-09-24: Payload's rich-text link check accepted javascript: links, which the default renderer outputs; links now follow the same rule as call-to-action links (site paths or https), checked when the workflow publishes (Payload saves drafts without validation) and again at render, where an unsafe stored link becomes "#". The re-review found the same hole through Lexical's autolink node, whose url Payload renders whatever its link type says: automatic links are off and every autolink address is checked at render. Two simultaneous creations could share an address: a unique database index on (site, slug) now refuses the second. All tested. Not yet: media and images (F-020), SEO extras and redirects (F-030, F-031), draft preview.
```

```
F-011 | name: Programmes | state: On staging (2026-10-06, db2c081, A-052; AC-015 PASS on a synthetic programme, the four imported ones wait for their facts) | hold: none
class: MVP or Version 1 | critical: no | journey step: J1.2
source: PRD 7.2, PRD 9.1; audit section 11 (four programme pages exist under /en/explore/)
1 user: prospective parents | ASSUMED
2 problem: programme facts are buried in builder pages | ASSUMED
3 value: parents find the right year group and the next step | ASSUMED
4 trigger: a parent opens a programme | ASSUMED
5 workflow: staff maintain programme records; the site renders cards and pages | ASSUMED
6 expected result: AC-015 | ASSUMED
7 dependencies: needs F-010 (blocking), F-008 (blocking), F-028 (soft: the call to action)
  domains touched: data: touched | delivery: none | dependency: none | observability: touched, J1 is critical | rollout: none
8 business rules: R-071 | ASSUMED
9 acceptance criteria: AC-015
10 MVP status: Version 1, J1.2 | ASSUMED
11 future status: not deferred
12 risk: low | ASSUMED
13 uncertainty: none open
refs: R-071, AC-015, A-052
```

```
F-012 | name: News and stories | state: Implemented (2026-09-28 on dev-ahmed, D-082: stories on the editorial workflow and scheduling, with display date, author attribution, category, tags, summary, body blocks, up to 3 related stories and search fields; publisher-managed categories and tags, audited and never deleted; category and tag listings at /en/news-and-stories/category/[slug] and /tag/[slug], 12 to a page; articles at /en/news-and-stories/stories/[slug]; the story-list block turns a page into the index or a story collection (SCR-009, SCR-010); 19 integration tests, 9 component tests and 2 block checks; the featured image waits for F-020, the legacy columns for F-032 and the old addresses for F-031, so AC-016 closes with those; independent review 2026-09-28 (approve with findings): the story routes' addresses refused for pages, the story list's pickers limited to the page's site, the step endpoint's error reply made consistent; page size and list counts kept as D-082 defaults; verified on staging 2026-09-28 at 1a7d8c1, reports/verification-2026-09-28.md section 6; AC-016 waits for F-031 and F-032) | hold: none
class: MVP or Version 1 | critical: no | journey step: J2.1, J3.2
source: PRD 9.1; audit: 28 posts, 5 categories, 7 tags
1 user: parents, alumni, the community; content staff | ASSUMED
2 problem: 28 posts and their URLs must survive the move | ASSUMED
3 value: stories stay findable and new ones follow the workflow | ASSUMED
4 trigger: a story is published or read | ASSUMED
5 workflow: draft, review, schedule, publish | ASSUMED
6 expected result: AC-016 | ASSUMED
7 dependencies: needs F-010 (blocking), F-024 (blocking), F-025 (blocking), F-031 (blocking for AC-016)
  domains touched: data: touched | delivery: none | dependency: none | observability: none | rollout: none
8 business rules: R-072, R-044 | ASSUMED
9 acceptance criteria: AC-016
10 MVP status: Version 1, needed for J3 (existing content) | ASSUMED
11 future status: not deferred
12 risk: a lost post URL costs search ranking (critical through R-044) | ASSUMED
13 uncertainty: whether the 4 empty tags are kept (U-005)
refs: R-072, AC-016, U-005
```

```
F-013 | name: Events | state: On staging (2026-10-06, 2ea3ccf, A-055; AC-017 PASS) | hold: none
class: MVP or Version 1 | critical: no | journey step: J3.2 (an events page exists today)
source: PRD 9.1; audit 5.8 (a static events page, no calendar plugin)
1 user: parents, the community | ASSUMED
2 problem: events are a static page that goes stale | ASSUMED
3 value: dated events that retire themselves | ASSUMED
4 trigger: an event is created or ends | ASSUMED
5 workflow: staff create the event, it lists as upcoming, then as past | ASSUMED
6 expected result: AC-017 | ASSUMED
7 dependencies: needs F-010 (blocking), F-024 (blocking), F-025 (soft)
  domains touched: data: touched | delivery: none | dependency: none | observability: none | rollout: none
8 business rules: R-073 | ASSUMED
9 acceptance criteria: AC-017
10 MVP status: Version 1: PRD 9.1 names it a core type, and today's page must have a home | ASSUMED
11 future status: event registration and payment are not in scope (Clarification O5 unanswered, not carried into v0.2)
12 risk: low | ASSUMED
13 uncertainty: none open
refs: R-073, AC-017, A-055
```

```
F-014 | name: People profiles | state: On staging (2026-10-06, db2c081, A-053; AC-018 PASS) | hold: none
class: MVP or Version 1 | critical: no | journey step: J3.2 (educators, board and trustees pages exist)
source: PRD 9.1; audit section 11
1 user: parents; staff | ASSUMED
2 problem: profiles live inside builder pages with no visibility control | ASSUMED
3 value: one record per person, shown only where allowed | ASSUMED
4 trigger: staff add or hide a profile | ASSUMED
5 workflow: maintain the record, set visibility, place it in listings | ASSUMED
6 expected result: AC-018 | ASSUMED
7 dependencies: needs F-010 (blocking), F-020 (blocking)
  domains touched: data: touched, personal data of staff (name, image, biography) | delivery: none | dependency: none | observability: none | rollout: none
8 business rules: R-074, R-010 | ASSUMED, UNKNOWN for R-010
9 acceptance criteria: AC-018
10 MVP status: Version 1, existing content needs it | ASSUMED
11 future status: not deferred
12 risk: publishing a staff member who asked not to be shown | ASSUMED
13 uncertainty: U-013 (staff personal data obligations)
refs: R-074, AC-018, U-013, A-053
```

```
F-015 | name: Testimonials with consent state | state: Proposed | hold: Needs Decision (U-095)
class: MVP or Version 1 | critical: yes | journey step: J1.2, J3.2
source: PRD 9.1; audit (a testimonials page exists)
1 user: prospective parents; content staff | ASSUMED
2 problem: a quote published without consent harms a family and the Academy | ASSUMED
3 value: testimonials that are safe to show | ASSUMED
4 trigger: staff publish a testimonial | ASSUMED
5 workflow: record the quote and the consent state, then publish | ASSUMED
6 expected result: AC-019 | ASSUMED
7 dependencies: needs F-010 (blocking), F-024 (blocking), U-095 (blocking, open: publication rule)
  domains touched: data: touched, consent state | delivery: none | dependency: none | observability: none | rollout: none
8 business rules: R-075 | UNKNOWN (U-095)
9 acceptance criteria: AC-019 (applies only if U-095 decides to block)
10 MVP status: Version 1: a never-event class (consent) and existing content | ASSUMED
11 future status: not deferred
12 risk: publication without consent (critical) | ASSUMED
13 uncertainty: U-095, whether a testimonial without recorded consent may be published, and how consent for migrated testimonials is recorded
refs: R-075, AC-019, U-095
```

```
F-016 | name: Galleries with photo-consent metadata | state: Proposed | hold: Needs Decision (U-083)
class: MVP or Version 1 | critical: yes | journey step: J3.2 (a 100-image gallery exists)
source: PRD 9.1, PRD 9.3; Clarification B5: "We have a consent form for this, this could be an ad-on in the enrollment process."
1 user: content staff; parents | ASSUMED
2 problem: student photos are published today with no consent signal in the system | ASSUMED
3 value: staff can see whether each image is cleared | ASSUMED
4 trigger: an album is built or published | ASSUMED
5 workflow: upload, caption, set or link consent, publish cleared images | ASSUMED
6 expected result: AC-020 | ASSUMED
7 dependencies: needs F-020 (blocking), F-010 (blocking), U-083 (blocking the publication rule, open), F-072 (soft: consent records come from enrolment in Milestone 3)
  domains touched: data: touched, consent metadata on images of children | delivery: none | dependency: none | observability: none | rollout: none
8 business rules: R-076, R-047 | ASSUMED
9 acceptance criteria: AC-020
10 MVP status: Version 1: existing gallery content plus a critical consent constraint | ASSUMED
11 future status: structural: image consent links to the Milestone 3 consent record (do not preclude)
12 risk: a child's image published against the family's wishes (critical) | ASSUMED
13 uncertainty: U-083 blocking or flag-only, and how today's paper consents are recorded
refs: R-076, R-047, AC-020, U-083
```

```
F-017 | name: Publications catalogue | state: On staging (2026-10-06, 53cdf41, A-056; AC-021 PASS) | hold: none
class: MVP or Version 1 | critical: no | journey step: J3.2 (a publications page exists)
source: PRD 9.1, PRD 18
1 user: parents, the community | ASSUMED
2 problem: publications are a static page | ASSUMED
3 value: a catalogue that the Milestone 2 shop can sell from without re-entry | ASSUMED
4 trigger: staff add a publication | ASSUMED
5 workflow: record, publish; sale off until Milestone 2 | ASSUMED
6 expected result: AC-021 | ASSUMED
7 dependencies: needs F-010 (blocking), F-020 (blocking); downstream F-045, F-051
  domains touched: data: touched | delivery: none | dependency: none | observability: none | rollout: none
8 business rules: R-077 | ASSUMED
9 acceptance criteria: AC-021
10 MVP status: Version 1: PRD 9.1 core type, existing content | ASSUMED
11 future status: structural: a publication can later link to a product and a protected download (do not preclude)
12 risk: low | ASSUMED
13 uncertainty: none open
refs: R-077, AC-021, A-056
```

```
F-018 | name: Documents and downloads library | state: On staging (2026-10-06, 7098613, A-054; AC-022 PASS) | hold: none
class: MVP or Version 1 | critical: no | journey step: J1.3 (admissions documents), J3.2
source: PRD 9.1, PRD 3.3; audit 5.2 (one PDF application form linked)
1 user: parents; staff | ASSUMED
2 problem: documents are loose files with no version or effective date | ASSUMED
3 value: the current version at a stable link, with history kept | ASSUMED
4 trigger: staff publish or replace a document | ASSUMED
5 workflow: upload, set category, effective date and visibility, publish; a new version keeps the old | ASSUMED
6 expected result: AC-022 | ASSUMED
7 dependencies: needs F-020 (blocking), F-024 (blocking)
  domains touched: data: touched, versioned file references | delivery: none | dependency: none | observability: none | rollout: none
8 business rules: R-078 | ASSUMED
9 acceptance criteria: AC-022
10 MVP status: Version 1, J1.3 (the application form and policies) | ASSUMED
11 future status: structural: the file-reference model carries versions and storage zones for the private admissions documents of Milestone 3 (do not preclude)
12 risk: low | ASSUMED
13 uncertainty: whether the PDF application form stays in use until Milestone 3 (U-005)
refs: R-078, AC-022, A-054
```

```
F-019 | name: Arabic and right-to-left content | state: On staging (2026-10-06, 8940c77, A-057; AC-023 PASS) | hold: none
class: MVP or Version 1 | critical: no | journey step: J1.2
source: D-008; PRD 8; inventory: 16 of 115 URLs carry Arabic text today, a reused hadith block (engineering/migration/url-inventory.csv, column has_arabic_text)
1 user: visitors reading Arabic, including Quranic and hadith text | DECIDED
2 problem: Arabic today has no language or direction markup (ux audit section 7) | ASSUMED
3 value: correct, accessible Arabic beside English | DECIDED
4 trigger: an editor adds an Arabic block | ASSUMED
5 workflow: choose the Arabic block, enter text, publish | ASSUMED
6 expected result: AC-023 | ASSUMED
7 dependencies: needs F-008 (blocking: Arabic typeface token, U-019 font licence), F-010 (blocking)
  domains touched: dependency: touched, Arabic and Quranic fonts | data: none beyond content | delivery: none | observability: none | rollout: none
8 business rules: R-079, R-006 | DECIDED
9 acceptance criteria: AC-023
10 MVP status: Version 1: existing Arabic content must render correctly | DECIDED
11 future status: full Arabic pages or a language switcher are not required (D-008); structural: content fields can be made localisable later without a new model (do not preclude)
12 risk: incorrect rendering of Quranic text is a religious-content risk; the Academy's qualified person checks it | ASSUMED
13 uncertainty: U-019 (font licences)
refs: R-079, AC-023, A-057, U-019
```

```
F-020 | name: Media library | state: Verified on staging 2026-10-01 (reports/verification-2026-10-01.md) under D-086 (proposed: a disk volume until F-006, no image public until a person says whether it shows a student, consent recorded by publishers; amended by D-089: pages publish and an unready image stays hidden until ready, only publishers answer "shows a student", AC-024 amended); WebP copies at four widths since 2026-10-01 (D-087, report section 4); not yet: the CDN (F-006, reports/media-cdn-options-2026-10-01.md), checking the 1,200 imported images (content review) | hold: none
class: MVP or Version 1 | critical: yes | journey step: J1.2, J2.1, J3.2
source: PRD 9.3, PRD 21.2, PRD 26.2; audit: 863 media items
1 user: content staff; visitors | ASSUMED
2 problem: 204 of 216 sampled images have the alt text "Image"; no consent reference exists | ASSUMED (ux audit section 6)
3 value: fast, accessible, consent-aware images | ASSUMED
4 trigger: an upload; a page render | ASSUMED
5 workflow: upload, alt text, consent reference where a student appears, optimise, deliver by CDN | ASSUMED
6 expected result: AC-024, AC-010 | ASSUMED
7 dependencies: needs F-006 (blocking), F-022 (blocking)
  domains touched: data: touched, media records and consent references | dependency: touched, storage provider | delivery: touched, CDN | observability: none | rollout: none
8 business rules: R-080, R-045 | ASSUMED
9 acceptance criteria: AC-024
10 MVP status: Version 1 | ASSUMED
11 future status: not deferred
12 risk: a sensitive file placed in public media (critical, R-045) | ASSUMED
13 uncertainty: none open
refs: R-080, R-045, AC-024, A-061
built (2026-10-19): the image-check screen SCR-108 at /admin/media-worklist (A-061): src/modules/cms/admin/MediaWorklistView.tsx, MediaWorklist.tsx and MediaWorklistLink.tsx; GET /api/media-worklist in src/payload.config.ts through src/modules/cms/media-worklist-staff.ts; the reading shared with the CSV script in src/modules/cms/media-worklist-load.ts; tests src/modules/cms/media-worklist.test.ts and tests/int/media-worklist.int.test.ts. Not on staging yet.
```
