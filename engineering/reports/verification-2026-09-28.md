# Verification report: F-009 site shell on staging, and the D-081 mail check

```
schema: 1
version: 1
status: proposed anchor c9ab568 2026-09-28
based-on: REQUIREMENTS engineering/requirements/m0-m1.md@c9ab568 (F-009 Implemented awaiting verification), DECISIONS D-057, D-080, D-081
refs: F-009, AC-012, AC-013, SCR-025, F-031, F-026, AC-036, R-052, D-081
supersedes: none
```

## 1. Run

| Field | Value |
| --- | --- |
| Called by | the session on the dev-ahmed PC, on the owner's instruction "continue with work" (2026-09-28) |
| Independence | L0: the session that deployed also verified; it did not build F-009 (built and reviewed 2026-09-27) |
| Candidate | c9ab568 (images `iadp-app:c9ab568`, `iadp-migrate:c9ab568`), deployed to staging this run; 1 new migration (20260927_073722_site_settings), 9 already run |
| System | staging on Ahmed Azim's PC, database `iadp_staging`, `http://127.0.0.1:3100` and `http://192.168.1.200:3100` |
| Accounts | synthetic only: `verify-publisher-synth@example.test` (publisher on main, holds cms.navigation.manage) and `verify-author-synth@example.test` (content-contributor on main) |
| Scripts | `engineering/work/verify-s2/zz-f009-menu.ts` (git-ignored), run in the worker container through `pnpm payload run` |

## 2. Results

| Id | Status | Evidence |
| --- | --- | --- |
| AC-012 | PASS for the pages the site shell renders; the not-found page is finding A | The publisher added "Verification link 2026-09-28" to the Explore section and published at 02:28:28Z through the platform's own access (`overrideAccess: false`). It appeared on `/` at the first poll, within 1 second, with no deployment (the page is `force-dynamic`, so there is no cache delay). It was removed at 02:29:57Z and was gone from `/` at the next request. The contributor's identical update was refused with 403. The audit log holds `site-settings.publish` for both publishes (02:28:28.175Z and 02:29:57.953Z), plus the one written when the defaults were seeded at start-up (02:27:23.478Z) |
| AC-013 | PASS (real system, in addition to the automated test) | The served home page holds "145 Kawdana Road" and the numbers 071 999 2020, 0716 111 666 and 0716 111 999, as `tel:0719992020`, `tel:0716111666` and `tel:0716111999` links. It holds 0 of 3 placeholder strings ("GDST", "agile minds", "Short and Sweet Headlines") |
| Shell markup | PASS (static) | One skip link to `#main` and one `<main id="main">`. `<nav aria-label="Primary">`. 5 disclosure buttons carry `aria-expanded="false"`. Every one of the 9 `aria-controls` targets exists exactly once (4 panels, 4 tab panels, 1 mobile menu). `/` and `/admin` answer 200 on both addresses; the page title is "Iman Academy" |
| Keyboard and pointer behaviour | PASS (by hand) | Ahmed Azim checked the menu in a real browser on 2026-09-28. It works; its design "could do with some changes in design to better fit what were looking for". Design changes are deferred, to be taken up later with eng-uiux |

Counts: PASS 4 of 4 rows, FAIL 0 of 4.

## 3. Findings

**Finding A: the not-found page has no menu or footer.** `/does-not-exist` answers 404 with Next's default not-found screen: 0 matches for "Our Founding", "145 Kawdana" or "Skip to". The catch-all page calls `notFound()` (`src/app/(frontend)/[[...slug]]/page.tsx`), and `src/app/(frontend)` has no `not-found.tsx`. This is the screen SCR-025 ("Page not found or gone", `engineering/ux/screens.md` line 44), which is planned under F-031 and F-030. It is not an F-009 defect, but it matters at cutover: a visitor who follows an old address that has no redirect lands on a page they cannot navigate from. Routed to F-031 (SCR-025), which should render the site shell.

**Finding B: the contributor's refused update left no audit event.** Payload's collection access refused it with 403 before any hook ran, so there is no refusal event. F-027 logs refusals of workflow transitions; whether a refused settings write should also be logged is open. Routed to F-027 as a question, not a defect.

## 4. Still open

- Keyboard and pointer behaviour of the menu, by hand in a real browser on `http://192.168.1.200:3100/`: Tab reaches the skip link first. Enter or Space on a section button opens its panel, and Escape closes it and returns focus to the button. Each panel sits under its own button. At phone width the menu button opens the full-width tabbed menu, and its tabs work with the arrow keys.
- Nothing further for the D-081 mail check: arrival of the 4 emails was confirmed on 2026-09-28 (section 5).

## 5. D-081 mail check: the real-inbox halves of AC-036 and R-052

Ahmed Azim added both test addresses to `EMAIL_ALLOWLIST` in `.env` by hand. App and worker were recreated at c9ab568, and each address was then found exactly once in the worker's `EMAIL_ALLOWLIST` (checked by count, the list not printed). `zz-mail-real-run.ts` created 2 accounts with the Google sign-in method, so no set-password email was sent: `no-reply+author@iman.academy` (id 8, content-contributor on main) and `no-reply+reviewer@iman.academy` (id 9, content-reviewer and publisher on main). Two pages were used: 4, which was submitted and then returned with a comment, and 5, which was approved, scheduled to publish at 03:20:00Z and edited after being scheduled.

| Message | To | Template | Subject | Worker outcome |
| --- | --- | --- | --- | --- |
| 11 | no-reply+reviewer | workflow.review-requested | Waiting for your review: Mail check 2026-09-28 notifications | sent, attempt 1, 03:19:11Z |
| 15 | no-reply+author | workflow.returned | Returned to you with a comment: Mail check 2026-09-28 notifications | sent, attempt 1, 03:19:11Z |
| 16 | no-reply+reviewer | workflow.review-requested | Waiting for your review: Mail check 2026-09-28 refusal | sent, attempt 1, 03:19:11Z |
| 20 | no-reply+reviewer | workflow.schedule-failed | Scheduled publish did not happen: Mail check 2026-09-28 refusal | sent, attempt 1, 03:20:19Z |

In the same window, the worker blocked 7 of 7 messages to the synthetic `@example.test` reviewers, and sent 4 of 4 to the allowlisted addresses. Schedule 4 (page 5) is `refused` with the stated reason "That step is not available from the current state.", and `/verify-2809-mail-refuse` answers 404. Both test accounts were suspended afterwards (ids 8 and 9, status `suspended`), and the scripts were removed from the container.

| Id | Status |
| --- | --- |
| AC-036, real-inbox half | PASS: sent (the SMTP server accepted both review-requested messages and the returned message) and received |
| R-052, schedule-failed email | PASS: sent (message 20 was accepted 19 seconds after the scheduled time) and received |

Arrival confirmed: Ahmed Azim reported on 2026-09-28 that 4 of 4 emails were received in the `no-reply@iman.academy` inbox ("4 emails recieved").
