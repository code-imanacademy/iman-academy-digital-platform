# Verification report: F-028 database checks reproduced; F-033 operations application link on staging

```
schema: 1
version: 1
status: proposed 2026-10-06
based-on: REQUIREMENTS engineering/requirements/m0-m1.md (R-088, AC-038, AC-039, R-093, AC-045); DECISIONS D-092, A-050, A-051, D-006
refs: F-028, AC-038, AC-039, D-092, A-050, F-033, R-093, R-007, AC-045, A-051, U-010, F-023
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

## 3. For the owner

- AC-045: PASS on staging, except the click in a real browser.
- U-010 is still yours: the real address of the operations application, the words of the link, and who it is for. Until you give them, no link shows anywhere; staging is cleared back to that state.
- The link is in the footer, not the header (A-051); say if you want it more visible.
