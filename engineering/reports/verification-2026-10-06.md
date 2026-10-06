# Verification report: F-028 database checks reproduced; F-033 operations link, F-011 programmes, F-014 people profiles, F-018 documents, F-013 events, F-017 publications and F-019 Arabic text on staging

```
schema: 1
version: 1
status: proposed 2026-10-06
based-on: REQUIREMENTS engineering/requirements/m0-m1.md (R-088, AC-038, AC-039, R-093, AC-045, R-071, AC-015, R-074, AC-018, R-078, AC-022, R-073, AC-017, R-077, AC-021, R-079, AC-023); DECISIONS D-092, A-050, A-051, D-006, A-052, A-053, A-054, A-055, A-056, A-057, D-059, D-060, D-073, D-068, D-070
refs: F-028, AC-038, AC-039, D-092, A-050, F-033, R-093, R-007, AC-045, A-051, U-010, F-023, F-011, R-071, AC-015, A-052, F-014, R-074, AC-018, A-053, F-032, D-073, U-013, F-018, R-078, AC-022, A-054, U-005, F-013, R-073, AC-017, A-055, F-017, R-077, AC-021, A-056, F-019, R-079, AC-023, A-057, U-019
supersedes: none
```

## 1. F-028 checks 7 to 9, reproduced on staging at d1c8cc4

The fresh verifier of 2026-10-05 could not reproduce checks 7 to 9 of reports/verification-2026-10-05.md section 2: the redeploy had replaced the worker container holding the check script. A new session (no context from the run of 2026-10-05) copied engineering/work/verify-f028/zz-f028-check.ts into `iman-academy-digital-platform-worker-1` (image iadp-migrate:d1c8cc4; `IADP_ENV` staging, `DATABASE_NAME` iadp_staging), ran it with `pnpm payload run`, and removed it afterwards (`ls /app/src/scripts` shows only the 14 scripts that ship with the image).

| # | Check | Result |
| --- | --- | --- |
| 7 | The database | `SUBMISSIONS 5`: ids 1 to 5, each status new, noticeVersion 1, fields name, email, subject, message, a 64-character source hash; `SOURCES [ 5 ]` (one source). Same as 2026-10-05. PASS |
| 8 | Stored and queued | 5 of 5 outbox messages to enquiries-synth@example.test, template forms.submission-received, subject "New enquiry: Contact us", each linking to its submission; each with one attempt, `blocked`, `not-on-allowlist`. Same as 2026-10-05. PASS for queueing; real-mailbox delivery still NOT RUN |
| 9 | Queue and compartment | `QUEUE handler 5 of 5 new`, `QUEUE publisher 0`, `READ handler 5 publisher Forbidden`. Same as 2026-10-05. PASS |

F-028 slice 1 now has every staging check reproduced outside the session that built it. What is still open is unchanged: real-mailbox delivery and the browser check of AC-038, and production's hold on U-007, U-008, U-013 and the proxy header.

## 2. F-033 operations application link, candidate cc2388c

The two configuration keys existed since F-023 (src/modules/config/keys.ts:28-50) but nothing showed the link. Now src/modules/cms/operations-link.ts reads them per site through the configuration service and the footer of every public page draws one link (A-051): the page route, story pages, story listings and the not-found screen, through src/modules/cms/public-context.ts and src/app/(frontend)/[[...slug]]/page.tsx. No address shows no link; an address that is not https shows none; an address with no words shows "Staff and parent portal" (U-010's recommendation). No migration, no new package, no operations data shown (R-007).

| # | Check | Result |
| --- | --- | --- |
| 1 | `pnpm run ci:local` | lint, typecheck and format clean; 482 of 482 tests (40 files), 6 new: src/modules/cms/operations-link.test.tsx 5, tests/int/config.int.test.ts 1. PASS |
| 2 | The tests can fail | with operationsLink returning a fixed address, the AC-045 integration test and one unit test failed (2 failed, 12 passed), then passed restored. PASS |
| 3 | AC-045 in the integration test | two administrators set the address to A, the link is A; set it to B, the link is B, with no deployment. PASS |
| 4 | Deploy | cc2388c built and started on staging (runbook N4), no new migration (17 of 17 already run); `/`, `/admin`, `/verify-0510-contact`, `/sitemap.xml`, `/robots.txt` 200, an unknown address 404; app iadp-app:cc2388c Ready, worker iadp-migrate:cc2388c. PASS |
| 5 | Before | no operations link in the HTML of the home page, the contact page or the not-found screen. PASS |
| 6 | AC-045 on staging | engineering/work/verify-f033/zz-f033-set.ts (git-ignored), run in the worker container: one synthetic administrator requested each change and a second approved it (config changes 3 to 5, all applied). Words "School portal", address https://ops-a.example.org/: after the 30-second cache, the contact page's footer held exactly one link to A. Address changed to https://ops-b.example.org/: the contact page and the home page each held exactly one link to B, with the same app container running throughout (no deployment, no restart). On the not-found screen the footer streams after the first HTML, and the link to B is in that streamed data. PASS, except the click in a real browser (no browser driver on this PC), NOT RUN |
| 7 | After | both values cleared by the same two-administrator route (changes 6 and 7); no link on any of the three addresses; the script removed from the worker (14 scripts, as shipped). PASS |

Fresh-context verifier at b194020: VERIFIED for the code, the six new tests (5 and 1, none removed), the scope of 9070faf (src/, tests/ and two records; no package, lockfile or migration), staging at cc2388c with the six addresses as above and no ops-a or ops-b link on any page, and A-051. `pnpm run ci:local` exit 0 with 482 of 482. Two of its four runs failed in tests/int/identity.int.test.ts and tests/int/outbox.int.test.ts (`relation ... already exists`, then `57P01`): those runs overlapped this session's pre-push CI on the same test database `iadp_test`, which tests/int/global-setup.ts drops and recreates. Two suites on one test database at once collide; that is a limit of the local setup, not of F-033. Not reproduced: the A-to-B change on staging (checks 6 and 7), which needs a script in the worker container.

## 3. F-011 programmes and F-014 people profiles, candidate db2c081

Built in 4aea09e (A-052, A-053) with two migrations, 20261006_092209_programmes and 20261006_123915_people, both additive. Independent reviews: F-011, request changes with one HIGH (a direct edit of a published programme could empty its facts); it does not hold: Payload carries the stored "published" status into a save that is not a draft, so the workflow guard refuses it as a publish, and a test now proves it. The LOW findings were taken: tests for a programme draft imported before programmes existed and for a programme with no order; the call to action's starting value stays in code, accepted in A-052. F-014, approve with findings: the people migration's down() dropped the table before its foreign key (fixed), and a sitemap assertion could not fail (replaced by a note: the sitemap lists no profiles while there are no profile pages). Local checks: lint, typecheck, format; 514 of 514 tests (44 files), 32 new (programmes.test.tsx 9, programmes.int.test.ts 10, people.test.tsx 4, people.int.test.ts 9; site.test.tsx updated). The publish check, the importer's programme marking and the profile visibility rule were each switched off once: their tests failed, then passed restored.

Two defects found on the way, both older than today's work, both fixed:

- A database could no longer be built from empty since F-028 (2026-10-05): 20260924_082217_roles_sites_audit seeded today's roles, whose forms permission does not exist at that point. It now seeds the roles as they stood on 2026-09-24 (012fe47). The new programmes migration gives the publisher role cms.forms.manage only where no role holds it, which is only a database built from empty; staging, whose publisher already has it, is unchanged (1 such row before and after).
- F-028's forms migration could not be rolled back: its down() dropped the tables before the foreign keys into them (37d4e56).

Migration proof on a scratch database with the iadp-migrate:db2c081 image (dropped afterwards; staging untouched): 19 of 19 up from empty; then each in its own batch, 19 rolled back one at a time to 0 tables and 0 enum types; 19 of 19 up again, then the identity tables and one start of the application. The schema then equals iadp_staging after its own release: 3,985 of 3,987 lines identical once the read grants of the owner's copy role (iadp_sync, set up per machine, not by migrations) are set aside; the 2 other lines are pg_dump's random session token.

| # | Check on staging | Result |
| --- | --- | --- |
| 1 | Deploy (runbook N4) | 2 new migrations, 17 already run; `/`, `/admin`, `/verify-0510-contact`, `/sitemap.xml`, `/robots.txt`, `/admin/collections/people` 200, an unknown address 404; app iadp-app:db2c081, worker iadp-migrate:db2c081. PASS |
| 2 | The import re-run (D-073) | package mounted read-only from outside the repository (D-068): pages 4 updated, 65 unchanged; stories 37 unchanged; media 1,200 already there. The four programme pages (en/explore/early-years, primary-years, middle-years, senior-years) are now programme drafts with no facts guessed. PASS |
| 3 | A programme without facts | engineering/work/verify-f011-f014/zz-f011-f014-setup.ts (git-ignored), run in the worker as the synthetic author, reviewer and publisher: the publish of a synthetic programme with no facts was refused ("A programme needs an age range or a year range, a curriculum summary before it is published."); its address answers 404. PASS |
| 4 | AC-015, a programme page | /verify-0610-programme 200 with the synthetic range, curriculum summary, both outcomes and "Apply for admission" linking to /en/explore/admissions-page; one h1. PASS for the mechanism on a synthetic programme; the four real programmes are NOT RUN until staff enter their facts and publish them through the content review |
| 5 | The programme list | /verify-0610-programmes shows exactly one card, the published synthetic programme; not the incomplete one or the four drafts. PASS |
| 6 | AC-018 | two published synthetic profiles in the Educators list, one shown and one hidden: /verify-0610-people shows only the shown one; the public API lists 1 profile (also with `draft=true`), the hidden one by id 404, the shown one 200, the versions endpoint 403; the sitemap lists no profile. PASS |
| 7 | Clean-up | the script removed from the worker (14 scripts, as shipped). The synthetic pages and profiles stay on staging as test content, as the F-028 contact page does. PASS |

Fresh-context verifier at 798061f: the substance VERIFIED, two items marked FAILED for this session's own errors, not the work. Reproduced: lint and format clean; `pnpm run test` 514 of 514 (44 files); the 32 new tests by count (9, 10, 4, 9), all new since a9a8e84; no package or lockfile change; both new migrations additive, with the conditional grant as described; the forms and people down() drop their foreign keys before their tables; ROLES_2026_09_24 word for word the roles of fda6846; staging at db2c081 with every address, text, count and refusal of checks 1 and 4 to 6; A-052 and A-053 as the code does. FAILED: (1) `pnpm run ci:local` stopped at typecheck because this session had begun F-018 in the same folder (four new, untracked files not yet registered) while the verifier ran: run the verifier on a clean tree; (2) this section first cited the map commits 19aa4b2 and db2c081 for the two fixes; the fixes are 012fe47 and 37d4e56, corrected above. Not reproduced: the scratch-database proof, the import figures and the rows behind the setup script.

## 4. F-018 documents and downloads, candidate 7098613

Built in 39b8141 (A-054) with one additive migration, 20261006_132249_documents, whose down() drops the foreign keys into its tables first. Independent review: approve with findings, none HIGH. Taken: a failure looking up a document's file is raised and logged, no longer answered as a plain 404; a test that staff of another site cannot add a version. Left to staging (checks 5 and 6): whether the public can reach a version through the API, its file address, or a document's `current` and `history`. Noted, not changed: the categories and the PDF-only rule are code (A-054), and a document whose site is changed keeps a current file that then answers 404 until staff choose another. Local checks: lint, typecheck, format; 527 of 527 tests (46 files), 13 new (documents.test.tsx 3, documents.int.test.ts 10; one message expectation in stories.int.test.ts updated). With the published-only read and the current-file rule switched off, the AC-022 test and the publish test failed, then passed restored. Migration proof on a scratch database with iadp-migrate:7098613 (dropped afterwards): 20 of 20 up from empty, 20 rolled back one at a time to 0 tables and 0 enum types, 20 of 20 up again.

| # | Check on staging | Result |
| --- | --- | --- |
| 1 | Deploy (runbook N4) | 1 new migration, 19 already run; `/`, `/admin`, `/verify-0510-contact`, `/verify-0610-programme`, `/verify-0610-people`, `/sitemap.xml`, `/robots.txt`, `/admin/collections/documents` 200; `/en/documents/no-such-doc` and an unknown page 404; app iadp-app:7098613, worker iadp-migrate:7098613. PASS |
| 2 | Version one | engineering/work/verify-f018/zz-f018-setup.ts (git-ignored), in the worker, as the synthetic author, reviewer and publisher: the document verify-0610-document with a synthetic PDF as version one, published. `/en/documents/verify-0610-document` 200, application/pdf, the body of version one; `content-disposition: inline; filename="verify-0610-document.pdf"`; `cache-control: public, max-age=0, must-revalidate`. PASS |
| 3 | AC-022 | version two uploaded and made current in a draft: the address still served version one. Published through the workflow: the address served version two. Both versions kept and listed for the author (2 of 2). PASS |
| 4 | The document list | /verify-0610-documents (a page with a Document list of Forms) links the document at its address with "In effect from" and "(PDF)" for screen readers. PASS |
| 5 | The versions, anonymously | `/api/document-files`, `/api/document-files/1`, `/api/document-files/file/verify-version-one.pdf`, `/api/document-files/file/verify-version-two.pdf`, `/api/document-files/versions`: 403 each. PASS |
| 6 | The document, anonymously | `/api/documents/1?depth=2` and the list: `current` is the version's id only (2), never the file or its name; no history. PASS |
| 7 | Clean-up | the script removed from the worker (14 scripts). The synthetic document and page stay on staging as test content. PASS |

## 5. F-013 events, candidate 2ea3ccf

Built in 0c56ca3 (A-055) with one additive migration, 20261006_162810_events, whose down() drops the foreign key into its tables first. The event's status field is `eventStatus`: a field named `status` clashed with the enum Payload's drafts already name `enum_events_status`, found when the test database was built. Independent review: approve with findings, none HIGH. Taken: an end that only followed the start moves with it when the start moves (it had stayed behind and stretched the event; a test now covers it); the page's five list loaders run at once instead of one after another. Noted in A-055, not changed: times are entered in the editor's computer's time zone, as for every date field of the platform. Local checks: lint, typecheck, format; 545 of 545 tests (48 files), 18 new (events.test.tsx 9, events.int.test.ts 9). With the upcoming list's end-date condition removed, the AC-017 test failed, then passed restored. Migration proof on a scratch database with iadp-migrate:2ea3ccf (dropped afterwards): 21 of 21 up from empty, 21 rolled back one at a time to 0 tables and 0 enum types, 21 of 21 up again.

| # | Check on staging | Result |
| --- | --- | --- |
| 1 | Deploy (runbook N4) | 1 new migration, 20 already run; `/`, `/admin`, `/verify-0610-programme`, `/verify-0610-people`, `/verify-0610-documents`, `/en/documents/verify-0610-document`, `/sitemap.xml`, `/admin/collections/events` 200; an unknown event address 404. PASS |
| 2 | AC-017 | engineering/work/verify-f013/zz-f013-setup.ts (git-ignored), in the worker, as the synthetic author, reviewer and publisher: one event that ended two hours before, one the next day, both with registration open, and /verify-0610-events with an Upcoming and a Past event list. In the rendered HTML the Upcoming list holds only the next day's event and the Past list only the ended one. PASS |
| 3 | The past event's address | `/en/news-and-stories/events/verify-0610-past-event` 200, marked "this event has taken place", with no Register link. PASS |
| 4 | The upcoming event | 200 with its Register link, one h1, and schema.org Event data. PASS |
| 5 | Sitemap | lists both events. PASS |
| 6 | The other lists, now loaded at once | /verify-0610-programmes, /verify-0610-people and /verify-0610-documents still show their synthetic programme, shown profile and document. PASS |
| 7 | Clean-up | the script removed from the worker (14 scripts). The synthetic events and page stay as test content. PASS |

## 6. F-017 publications catalogue, candidate 53cdf41

Built in 978435d (A-056) with one additive migration, 20261006_165857_publications, whose down() drops the foreign key into its tables first. Independent review: approve, no findings to fix; one note, kept as built: the Publication list block has no count, unlike the story and event lists, because the catalogue is small and the list shows it whole (up to 48). Local checks: lint, typecheck, format; 557 of 557 tests (50 files), 12 new (publications.test.tsx 6, publications.int.test.ts 6). With the ISBN check switched off, two tests failed, then passed restored. Migration proof on a scratch database with iadp-migrate:53cdf41 (dropped afterwards): 22 of 22 up from empty, 22 rolled back one at a time to 0 tables and 0 enum types, 22 of 22 up again.

| # | Check on staging | Result |
| --- | --- | --- |
| 1 | Deploy (runbook N4) | 1 new migration, 21 already run; `/`, `/admin`, `/verify-0610-events`, `/verify-0610-programmes`, `/verify-0610-documents`, `/sitemap.xml`, `/admin/collections/publications` 200; an unknown publication address 404. PASS |
| 2 | An invalid ISBN | engineering/work/verify-f017/zz-f017-setup.ts (git-ignored), in the worker, as the synthetic author: 978-0-306-40615-8 refused ("That is not a valid ISBN..."); its address 404. PASS |
| 3 | AC-021 | a synthetic publication with ISBN 978-0-306-40615-7, published through the workflow, stored as 9780306406157. Its page: one h1; the title, authors, "Second edition", 2024 and the ISBN shown; schema.org Book data; inside the page's main content, no buy, basket, cart, download, price or "add to" text and no button. PASS |
| 4 | List and sitemap | /verify-0610-publications links it once; the sitemap lists it. PASS |
| 5 | Clean-up | the script removed from the worker (14 scripts). The synthetic publication and page stay as test content. PASS |

## 7. F-019 Arabic and right-to-left text, candidate 8940c77

Built in 07b70e9 (A-057) with one additive migration, 20261006_172213_arabic_text (the block's tables for pages, stories, events and publications), and three font packages accepted by D-059 and D-060, pinned at 5.3.0 with lockfile integrity equal to the registry's and no transitive package (engineering/dependencies.md). Independent review: needs changes, none HIGH; all taken: ordinary Arabic is a paragraph and only Qur'anic text a quotation; the Arabic token falls back to sans-serif as tokens-proposed.md says; marks or digits alone are not Arabic text. Recorded in A-057, not changed: AC-023 names one Arabic font token, and the Qur'anic face is a second by D-059; the qualified reviewer's check of Qur'anic text is a human step of the content review. Local checks: lint, typecheck, format; 564 of 564 tests (51 files), 7 new (arabic.test.tsx 6, programmes.int.test.ts 1; site.test.tsx updated). With the language and direction removed from the renderer, three AC-023 tests failed, then passed restored. Migration proof on a scratch database with iadp-migrate:8940c77 (dropped afterwards): 23 of 23 up from empty, 23 rolled back one at a time to 0 tables and 0 enum types, 23 of 23 up again; the image build compiled the font stylesheet.

| # | Check on staging | Result |
| --- | --- | --- |
| 1 | Deploy (runbook N4) | 1 new migration, 22 already run; `/`, `/admin`, `/verify-0610-events`, `/verify-0610-publications`, `/sitemap.xml` 200. PASS |
| 2 | AC-023 | engineering/work/verify-f019/zz-f019-setup.ts (git-ignored), in the worker, as the synthetic author, reviewer and publisher: /verify-0610-arabic with an English quote, synthetic ordinary Arabic with a translation, and a short Qur'anic phrase. Rendered: `<html lang="en">`; the Arabic as `<p lang="ar" dir="rtl" class="font-arabic ...">`; its translation as `<figcaption lang="en" dir="ltr">`; the Qur'anic phrase as `<blockquote lang="ar" dir="rtl" class="font-quran ...">`; the English quote with no language or direction of its own. PASS |
| 3 | The faces | the page's stylesheets define `--font-arabic: "IBM Plex Sans Arabic", "Noto Naskh Arabic", sans-serif` and `--font-quran: "Amiri Quran", "Noto Naskh Arabic", serif`, with the three faces declared. PASS |
| 4 | No Arabic | a page whose Arabic block holds "Not Arabic" was refused at publish ("Layout > Block 1 (Arabic text) > Arabic text"); its address 404. PASS |
| 5 | Clean-up | the script removed from the worker (14 scripts). The synthetic pages stay as test content. PASS |

Not checked: how the faces look in a real browser (no browser driver on this PC); the fidelity of the Qur'anic face, which D-059 leaves to a qualified reviewer.

## 8. For the owner

- AC-045: PASS on staging, except the click in a real browser.
- Programmes (F-011): the four programme pages are now programmes, waiting for their facts. Staff fill in the age or year range, a curriculum summary and the call to action during the content review; a programme cannot be published without them. The Early Years text states "Ages 2-5"; the others need the Academy's own words.
- People (F-014): every profile starts hidden. Before anyone is shown, someone must confirm the person agrees (U-013 is still open). The Our Educators and Board of Directors pages are rebuilt by hand from their imported drafts, one profile per person.
- Documents (F-018): a document keeps one address while its file changes; every uploaded version is kept. The PDF application form from the old site is not uploaded yet: say whether it stays in use until online admissions (U-005).
- Events (F-013): the events page (/en/news-and-stories/events) is the imported draft; staff give it an Event list block, and events then leave the upcoming list on their own when they end. Registration happens wherever the event's link leads; the platform takes none.
- Publications (F-017): the catalogue page (/en/news-and-stories/publications) is the imported draft; staff give it a Publication list block and enter each book once. Nothing is for sale or download until the Milestone 2 shop.
- Arabic (F-019): staff add an "Arabic text" block wherever Arabic is needed, and mark verbatim Qur'anic text as such. Before Qur'anic text goes to production, a qualified reviewer checks the Amiri Quran face (D-059); you can still supply the Uthmani font licence instead (U-019).
- Two older defects were fixed today: a fresh database (production, restore rehearsals) could not be built since 5 October, and the forms release could not be rolled back.
- U-010 is still yours: the real address of the operations application, the words of the link, and who it is for. Until you give them, no link shows anywhere; staging is cleared back to that state.
- The link is in the footer, not the header (A-051); say if you want it more visible.
