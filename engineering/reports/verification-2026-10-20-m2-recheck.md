# Verification report: re-check of the Milestone 2 payment-confirmation fix (commit 6c230fc, D-099) and the payment exceptions view (commit 5554a76, F-086, R-304, AC-185)

```
schema: 1
version: 1
status: proposed 2026-10-20
based-on: engineering/decisions-architecture.md D-099 (line 348); engineering/decisions.md A-067 to A-069; engineering/requirements/m2-acceptance.md AC-052 (line 20), AC-053 (26), AC-058 (56), AC-059 (62), AC-064 (94), AC-066 (106), AC-068 (120), AC-072 (146), AC-074 (158), AC-185 (422); engineering/release-runbook.md staging steps 8 and 10 (lines 135, 137); engineering/reports/verification-2026-10-20-m2.md (prior FAILED finding)
refs: F-038, F-040, F-041, F-086, D-098, D-099, A-067, A-068, A-069, AC-052, AC-053, AC-058, AC-059, AC-064, AC-066, AC-068, AC-072, AC-074, AC-185, platform-guardrails.md
supersedes: none
```

Session: Claude Code verifier, fresh context, 2026-10-20. Target: the running staging application at `http://localhost:3100` (main site) and Host `trust.localhost:3100` against `http://127.0.0.1:3100` (the Trust site). Repository `C:\Users\ahmed\Documents\Code\iman-academy-digital-platform`, branch `dev-ahmed`, HEAD `83dfd0385276137ad7683d629ec2a4f30f68df4b` (confirmed by `git log -1`). Container `iman-academy-digital-platform-app-1` is image `iadp-app:83dfd03`, up 12 minutes at the start of this session (`docker ps`), matching the claim's deployed tag. Database `iadp_staging` in container `iman-academy-digital-platform-db-1`, queried only with `docker exec -i iman-academy-digital-platform-db-1 sh -c 'psql -U "$POSTGRES_USER" -d iadp_staging -At'` on stdin. Donor details used were all synthetic: names "Synthetic Donor A" to "Synthetic Donor D", emails `synthetic.a@example.test` to `synthetic.d@example.test`. Before this session, `donations` held 5 rows (the prior FAILED session's five attempts, all `awaiting-payment`, last created 2026-10-20 09:37:42 UTC) and `receipts` held 0 rows platform-wide; the shared hourly rate-limit bucket (`forms.rate-limit-per-hour`, a 1-hour window, `src/modules/fundraising/donate.ts` lines 31 and 108-120) was confirmed empty at the first donation of this session (10:41:46 UTC, 64 minutes after the last prior attempt). This session made exactly 4 donations, as the budget allowed. `git status --porcelain -uall` was clean before and after; the only file this session wrote in the repository is this report. No `.env` or secret file was read; no credential value appears below.

## Headline finding

The defect recorded in D-099 ("No handler for donation payments") is fixed on this build. All four donation attempts in this session reached the gateway's `/choose` step without a 500, and three of them (items 1-3) were confirmed and produced exactly one receipt and one outbox message each, on the correct legal entity for the fund's site. `docker compose --profile staging logs app --since 15m` was grepped for `-i "no handler"` three times across the session (after item 1's double-confirm, and again as a final check after item 4); all three greps returned 0 matching lines. The session's first request, as the brief anticipated, was a page fetch (`GET /`), and the first donation confirmed cleanly.

## Checks

| # | Check | Status | Command | Observed |
| --- | --- | --- | --- | --- |
| 1a | Main site, demo-general-fund (fund id 1), 1,500.50 LKR, choose Pay, then POST choose a second time for the same reference: no 500 | PASS | `POST /api/donate` (fund=1, amount=1,500.50) to 303 at `/dev-gateway/PUWQT5DYSB6P9ES2B`; `POST /dev-gateway/PUWQT5DYSB6P9ES2B/choose -d outcome=confirmed` twice | Both posts answered `HTTP/1.1 303 See Other` to `/payments/return/PUWQT5DYSB6P9ES2B`. Neither was a 500. |
| 1b | No "No handler" in the app log | PASS | `docker compose --profile staging logs app --since 15m` grepped case-insensitively for "no handler" | 0 lines matched. |
| 1c | Result page says Thank you | PASS | `curl -i -L http://localhost:3100/payments/return/PUWQT5DYSB6P9ES2B`, followed to `/en/donate/result?ref=PUWQT5DYSB6P9ES2B` | Final `HTTP 200`; page text contains "Thank you". |
| 1d | Donation confirmed, amount_minor 150050 | PASS | SQL select against donations id=6 | `6, DSVWUE4Y2HXZT, confirmed, 150050, LKR` |
| 1e | Payment confirmed | PASS | SQL select against payments id=6 | `6, PUWQT5DYSB6P9ES2B, confirmed, donation, 6, 150050, LKR` |
| 1f | Exactly 1 payment_events row of type confirmed | PASS | SQL select against payment_events where payment_id=6 | Three rows: created, checkout-started, and one confirmed row at 2026-10-20 10:42:09.495 UTC. Exactly one confirmed row. |
| 1g | Exactly 1 receipts row, number IA-YYYY-NNNNNN | PASS | SQL select against receipts where donation_id=6 | `1, 6, IA-2026-000001, 1` - exactly one row, matches the format. |
| 1h | Exactly 1 outbox_messages row, idempotency_key fundraising.receipt:6 | PASS | SQL select against outbox_messages where idempotency_key = fundraising.receipt:6 | `119, fundraising.receipt:6, Your donation receipt IA-2026-000001 from Iman Academy, synthetic.a@example.test, email` - exactly one row. |
| 1i | dev_gateway_charges exactly 1 row | PASS | SQL select against dev_gateway_charges where reference=PUWQT5DYSB6P9ES2B | `6, PUWQT5DYSB6P9ES2B, confirmed` - exactly one row (the second choose post did not add a second charge; the provider de-dupes an already-settled charge). |
| 2a | Trust site (Host trust.localhost:3100), demo-trust-fund (fund id 3), 2,500 LKR, Pay | PASS | `POST http://127.0.0.1:3100/api/donate -H Host:trust.localhost:3100` (fund=3, amount=2500) to 303 at the Trust gateway page; `POST .../choose -d outcome=confirmed` to 303 at the return path; followed to the result page | Final HTTP 200, body contains "Thank you". SQL: donation 7 confirmed, amount_minor 250000, site_id 2, entity_id 2; payment 7 confirmed, entity_id 2. |
| 2b | Receipt number starts IAT-, entity key trust | PASS | SQL select against receipts where donation_id=7; legal_entities id=2 | `2, 7, IAT-2026-000001, 2`; entity 2's key is trust. |
| 2c | Outbox subject mentions Iman Academy Trust | PASS | SQL select against outbox_messages where idempotency_key=fundraising.receipt:7 | `120, fundraising.receipt:7, Your donation receipt IAT-2026-000001 from Iman Academy Trust, synthetic.b@example.test` |
| 3a | Library campaign (fund id 2) raised figure before donation | PASS (baseline) | `curl http://localhost:3100/en/support-us/give/demo-library-campaign`, grepped for the LKR figures and aria-valuenow | Page shows "raised of" ... "0.00 LKR" against a target of "500,000.00 LKR"; aria-valuenow="0". |
| 3b | Donate 1,000 LKR, Pay, re-read the page: raised rose by exactly 1,000.00 LKR | PASS | `POST /api/donate` (fund=2, amount=1000) to the gateway, `POST .../choose -d outcome=confirmed`, followed to the result page ("Thank you"); then re-fetched the campaign page | Donation 8 confirmed, amount_minor 100000. Library page after: raised figure now "1,000.00 LKR", target still "500,000.00 LKR". 0.00 to 1,000.00 is a rise of exactly 1,000.00 LKR. (aria-valuenow stayed "0", since 1,000 over 500,000 rounds to 0 percent in the progress bar's integer display; the brief's check is the stated LKR figure, not the bar's rounded percentage.) |
| 4a | Main site, demo-general-fund, 700 LKR, choose Leave pending | PASS | `POST /api/donate` (fund=1, amount=700) to the gateway page, whose "Leave pending" option has value=pending (src/app/(frontend)/dev-gateway/[reference]/page.tsx line 29); `POST .../choose -d outcome=pending` | 303 responses throughout; no 500. |
| 4b | Forged webhook: that reference, outcome confirmed, amountMinor 70000, currency LKR, a made-up eventId, header x-iadp-dev-signature of 64 zeros: expect 400 | PASS | `curl -i -X POST http://localhost:3100/api/payments/webhook/development -H "x-iadp-dev-signature: <64 zeros>"` with a JSON body naming the reference, outcome confirmed, amountMinor 70000, currency LKR | `HTTP/1.1 400 Bad Request`. |
| 4c | Payment still pending, attention true | PASS | SQL select against payments where reference=PFO5CKEW4RXO3I18B | `9, PFO5CKEW4RXO3I18B, pending, 70000, LKR, t` (attention column true) |
| 4d | A payment_events row webhook-rejected, detail signature | PASS | SQL select against payment_events where payment_id=9 | Rows: created, checkout-started, and `webhook-rejected, webhook, signature, 2026-10-20 10:44:05.641 UTC`. |
| 4e | Donation still awaiting-payment, 0 receipts | PASS | SQL select against donations id=9; receipts where donation_id=9 | `9, awaiting-payment, 70000`; receipt count 0. |
| 4f | GET /admin/payment-exceptions: 200 or a login redirect, not 500 | PASS | `curl -i http://localhost:3100/admin/payment-exceptions` | HTTP 200 (the Payload admin SPA shell, served signed out; body contains the admin login strings, including the text Login, and the client-side i18n bundle, not a 500 page). This session held no signed-in session, so the exceptions screen itself, which needs payments.read, was not opened; only the route's non-500 answer was checked, as the brief asked. |
| 5 | GET /payments/return/<donation 4's reference> directly: still pending, no receipt | PASS | `curl -i -L http://localhost:3100/payments/return/PFO5CKEW4RXO3I18B`, followed to the result page | Final HTTP 200; page text contains "pending", not "Thank you". Receipt count for donation 9 already shown as 0 above (AC-052). |

## The runbook's automated checks (release-runbook.md staging steps 8 and 10)

| # | Check | Status | Command | Result |
| --- | --- | --- | --- | --- |
| 6 | SEO check (AC-041, F-030), step 8 | PASS | `IADP_IMAGE_TAG=83dfd03 docker compose --profile staging run --rm -e IADP_SEO_BASE=http://app:3000 -e SITE_URL_MAIN=http://localhost:3100 migrate pnpm seo:check` | Exit 0. "pages with a title, meta description and canonical URL: 3 of 3"; "published addresses in the sitemap: 3 of 3"; "listed addresses that are not published: 0 of 3"; "addresses listed twice: 0"; "AC-041: PASS". |
| 7 | Browser suite, step 10 | PASS | `pnpm test:browser` | Exit 0. "8 passed (19.0s)": AC-011 (0 violation rules, 5 addresses scanned on each of desktop and phone, 0 contrast pairs undecided), the low-contrast and unlabelled-field negative check, Arabic and Quranic right-to-left rendering, and the contact-enquiry submission (confirmation shown: "Message sent" and "Thank you. We have received your message and will reply soon."). This run submitted one synthetic contact enquiry per project pass, as the named check itself does and the brief allows. |

## Before and after counts (iadp_staging, platform-wide)

| Table | Before this session | After this session | Change | Explanation |
| --- | --- | --- | --- | --- |
| donations | 5 | 9 | plus 4 | One row per donation attempt (items 1 to 4). |
| receipts | 0 | 3 | plus 3 | One per confirmed donation (items 1, 2, 3); item 4 was left pending and its forged webhook was rejected, so it has none. |
| payment_events | 13 | 25 | plus 12 | 3 events per donation (created, checkout-started, outcome) times 4 donations. |
| outbox_messages | 118 | 122 | plus 4 | 3 receipt emails (items 1 to 3) plus 1 contact-enquiry notification from `pnpm test:browser`'s two enquiry submissions (desktop and phone), which share one idempotency key and so produced one outbox row, not two. |
| dev_gateway_charges | 5 | 9 | plus 4 | One per donation attempt; the repeated choose post in item 1 did not add a second row (de-duped by the development provider). |

## What this does not prove

- This re-check used the development gateway only (A-067), as the prior session did; it says nothing about a real provider's webhook or verification call.
- AC-059's "exactly one successful charge" was exercised only as approximated in the brief (one dev_gateway_charges row after two identical choose posts for one reference), not the stricter AC-059 wording (submit payment twice in quick succession and after pressing Back on a real gateway sandbox).
- AC-053's "five more webhook deliveries and a repeated verification call" was not replayed in this session; only the double choose post (item 1) and the one forged, signature-rejected webhook (item 4) were sent. The prior session's AC-054 (a forged webhook against a pending payment, rejected) is covered again here by item 4, with the same result.
- AC-064 ("no single total or row set includes both entities") was not exercised through a report or settlement export; this session only confirmed that the Trust donation's row carries entity_id 2 and a receipt numbered IAT-, distinct from the Academy donation's entity_id 1 and IA- receipt.
- AC-185's admin-screen half (a signed-in payments.read user actually seeing the rejected payment listed with its reason) was not exercised, per the brief's own narrowing: only GET /admin/payment-exceptions's non-500 answer, signed out, was checked. Whether the exceptions view itself lists payment 9 with reason "signature" was not observed.
- AC-066's "general fund shows no progress" sub-clause, and AC-069 (recognition), AC-060 (declined and cancelled), AC-070 (analytics events), AC-073 (receipt template wording) and the other Milestone 2 acceptance criteria not named in this session's brief, were not re-checked; the prior session (verification-2026-10-20-m2.md) reported some of these as PASS before the defect was found, and nothing in this session's scope re-ran them.
- Shop, admissions and every module outside the payments and fundraising core were not checked.
- Only 4 donations were made, matching the stated budget; no further donation can be made against this staging instance until the hourly window clears again (the next clear is no earlier than roughly 11:44 UTC, one hour after this session's last donation attempt at 10:43:54 UTC; the webhook POST and the admin GET do not consume a donation attempt).
- Credentials, .env and any secret file were not read; no value from them appears above.

## Findings

- The defect recorded in D-099 is fixed on this build: four donation attempts across both sites, including a deliberate double-POST of the confirmation step (item 1) and a forged webhook (item 4), produced zero occurrences of "No handler for donation payments" in the application log, where the prior session's identical reproduction steps had produced it deterministically, every time.
- No scope deviation: git status --porcelain -uall was empty both before and after this session; the only file this session wrote is this report.
- No donor or donation data used in this session appears above beyond the synthetic names and @example.test addresses this session's own brief specified.
- Two small, non-blocking observations, neither a finding against the claim: (a) the /admin/payment-exceptions route's actual listing behaviour for a signed-in finance user was out of this session's scope, as the brief itself narrowed it to a non-500 check; (b) the two browser-suite enquiry submissions produced one outbox row rather than two, which is a dedupe behaviour of the notification path, not of anything this session's donations touched.
