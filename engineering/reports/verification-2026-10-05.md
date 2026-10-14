# Verification report: F-001 project map against the reworded AC-001; F-028 slice 1 enquiry forms on staging

```
schema: 1
version: 1
status: proposed 2026-10-05
based-on: REQUIREMENTS engineering/requirements/m0-m1.md (R-060, AC-001, R-088, AC-038, AC-039); DECISIONS D-091, D-042, D-010, D-092, A-050
refs: F-001, AC-001, R-060, D-091, D-042, D-010, D-052, F-028, R-088, R-054, AC-038, AC-039, D-092, A-050, U-007, U-008, U-013, U-094
supersedes: none
```

## 1. F-001 project map (AC-001), candidate fb25bee

The verification of 2026-10-03 (reports/verification-2026-10-03.md section 2, check 6) failed AC-001 against its text, not the system. The owner chose to reword AC-001 to the map as built (D-091, commit 09ec356: engineering/decisions.md, engineering/requirements/m0-m1.md, engineering/features/m0-foundations.md; no code changes).

Fresh-context verifier at fb25bee, in a throwaway clone: VERIFIED.

| # | Check | Result |
| --- | --- | --- |
| 1 | Two builds with an uncommitted file present | `project-map: 19 workflows, 107 screens, 321 files, 1048 connections, 101 commits, 0 broken references -> map/ (486 notes)` both times; `diff -r` empty, byte-identical; the uncommitted file appears nowhere in map/. PASS |
| 2 | One note per committed file | 321 notes in map/files; 932 tracked files less 485 under map/, 4 under .obsidian/ and 122 generated harness files (.claude/.workspace-link.json and the 121 it lists, tools/project-map/build.mjs:128-131) = 321. PASS |
| 3 | One note per screen and per workflow | screens 107 of 107 SCR- rows in engineering/ux/screens.md; workflows 19 of 19. PASS |
| 4 | Change logs, hub and connections | map/changes/2026-09.md and 2026-10.md; map/Home.md present. A link (tools/project-map/README.md:7 to engineering/ux/screens.md) and an import (src/collections/AuditEvents.ts:8 to src/modules/access/payload-access.ts) both appear in their file notes. PASS |
| 5 | `node --test tools/project-map/build.test.mjs` | 8 of 8 pass. PASS |
| 6 | Scope | 09ec356 touched only its three engineering records; fb25bee only map/. PASS |

Not checked: the Obsidian canvases beyond what build.test.mjs exercises; the 1,048 connections one by one (counts from the tool's summary, two spot-checked); graph.json (D-052, outside AC-001).

AC-001: PASS. F-001: Verified.

## 2. F-028 slice 1, enquiry and contact forms, candidate d1c8cc4

Built in 912c00c (D-092, A-050), with the review fixes e42c945 (finding 1, HIGH: the rate limit trusted a header the visitor can forge; now only the header the environment names, `IADP_CLIENT_IP_HEADER`, default `none`) and 1a5247f (re-review, MEDIUM: the restore target also refuses `none`; staging finding: a required field left out of the request said "Invalid input"). Review finding 2 (LOW, open forms of every site listed by the public REST API) is accepted in D-092. Local checks: lint, typecheck, format; 476 of 476 tests (39 files), 28 of them new (src/modules/cms/forms.test.ts 16; tests/int/forms.int.test.ts 11; src/modules/system/env.test.ts 1). The AC-039 integration test failed with the limit disabled (`expected 200 to be 429`), then passed with it restored. No new package.

Deployed to staging as 34aeb59 with 1 new migration (20261005_125735_forms; 17 of 17 run), then as d1c8cc4 with none. Setup by engineering/work/verify-f028/zz-f028-setup.ts (git-ignored), run in the worker container: an administrator step added `cms.forms.manage` to the existing publisher role (an existing role keeps its permissions until an administrator edits it); the synthetic publisher made the form "Contact us" (key verify-enquiry, id 1) with today's four Contact Form 7 fields (A-050), a mailbox of enquiries-synth@example.test, the Enquiry handler role, and a placeholder notice marked as one; a synthetic enquiry handler was created; the synthetic author, reviewer and publisher published the page /verify-0510-contact (id 76) holding the form, through the workflow. Synthetic values only; staging has no proxy in front, so it runs with `IADP_CLIENT_IP_HEADER=none`.

| # | Check on staging | Result |
| --- | --- | --- |
| 1 | Health | `/`, `/admin`, `/sitemap.xml`, `/robots.txt`, `/verify-0510-contact` 200; app iadp-app:d1c8cc4 Ready, worker iadp-migrate:d1c8cc4. PASS |
| 2 | The page | the four labels, the placeholder notice, "How we use your details" and the hidden field are in the HTML; the mailbox is not (0 matches). PASS |
| 3 | A valid submission over HTTP | 200 with the form's confirmation text. PASS |
| 4 | Refusals | missing and malformed values 400 with a message per field (after 1a5247f: "Enter your name.", "Enter an email address, such as name@example.com.", "Enter message."); an extra field 400; an unknown form 404; GET 405. PASS |
| 5 | Bot traps | the hidden field filled, a token used under 3 seconds after the page was shown, and a forged token: each answered 200 with the confirmation, and none stored. PASS |
| 6 | AC-039 on staging | 5 valid submissions accepted, the 4 later ones each with a different forged X-Real-IP; the 6th refused 429 with nothing stored. A forged header gives no fresh allowance. Staging cannot show "another source unaffected" without a proxy; tests/int/forms.int.test.ts shows it with the header trusted. PASS (with that scope) |
| 7 | The database | 5 submissions of 5 accepted sends, each with the 4 fields, notice version 1, a 64-character source hash, all one source; nothing from checks 4 and 5. PASS |
| 8 | AC-038, stored and queued | 5 of 5 outbox messages to enquiries-synth@example.test, template forms.submission-received, subject "New enquiry: Contact us", each linking to its submission, with no answer in subject or body (tests/int/forms.int.test.ts). The worker attempted each: `blocked`, `not-on-allowlist`, as staging allows only listed recipients. PASS for queueing; delivery to a real mailbox NOT RUN |
| 9 | AC-038, the work queue and the compartment | the handler's queue lists 5 of 5 new; the publisher's lists 0; the handler reads 5, the publisher is refused (Forbidden). PASS |

AC-039: PASS (automated, and the forged-header half on staging). AC-038: PASS for stored, queued and in the role's queue; two parts NOT RUN: the email reaching a real mailbox (staging's allowlist and no real address, as for F-026), and the confirmation seen in a real browser (no browser driver on this PC, and the hour's allowance on staging was spent by check 6; the API returns the confirmation and the component renders it in place).

Fresh-context verifier at 9ef93a1: VERIFIED for checks 1 to 6 and the code side of check 6, with checks 7 to 9 not reproduced. Reproduced: `pnpm run ci:local` 476 of 476 tests (39 files), lint, typecheck and format clean; 28 new tests (16, 11, 1) counted from the diff, none removed; the four commits touch only src/, tests/, engineering/ and .env.example, and package.json and the lockfile are unchanged; the five addresses 200 with both images at d1c8cc4; the page's labels, hidden field and placeholder notice present and the mailbox absent; an unknown form 404 and GET 405; staging's app sets no `IADP_CLIENT_IP_HEADER`, so `sourceAddress` returns one source before reading any header. Not reproduced: the database figures of checks 7 to 9. The check script was not in the worker container (the redeploy to d1c8cc4 replaced the container it had been copied into, which the brief did not account for), and copying and running it from the verifier was refused by the session's permission classifier; that step was not retried by any other route. Checks 7 to 9 therefore rest on this session's own run (L0) and the integration tests, until a run that may write into the worker container repeats them.

## 3. For the owner

- F-028 is on staging and cannot go to production until three answers: the real mailbox for enquiries (U-007; recommended a role address such as admissions@iman.academy), the privacy notice text (U-008, F-035), and the data-protection obligations with how long enquiries are kept (U-013). Production also needs the proxy to set the visitor's address (DS-2, F-003): the application refuses to start without it.
- Defaults taken (A-050, D-092), each yours to change: the email says an enquiry arrived and links to it, without the message; the visitor gets an on-screen confirmation, not an email; bot checks need no outside provider (U-094 stays open); 5 submissions an hour per visitor.
- Existing publisher roles need `cms.forms.manage` added by an administrator before publishers can edit forms; new installations get it by default.
