# Legal and policy texts: drafts (F-035)

```
schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-10-15
status: DRAFT, not reviewed, not for publication
based-on: D-095, R-095, AC-047, F-035, SCR-023, A-050, D-092, D-063, D-072, D-077, D-094, D-096, A-060
refs: U-008, U-013, U-007, U-022, U-094, F-084, F-028, F-034
```

These are the first drafts of the website's privacy policy, terms of use and cookie policy, and of the short privacy notice shown on the enquiry form. The owner decided (D-095) that they are written for the new platform and updated as each feature that collects or shares data is built. The old site had none: no privacy, terms or cookie page is among the 184 rows of `engineering/migration/url-inventory.csv`.

| File | Becomes | Address (SCR-023) |
| --- | --- | --- |
| [privacy-policy.md](privacy-policy.md) | a page | /en/legal/privacy |
| [terms-of-use.md](terms-of-use.md) | a page | /en/legal/terms |
| [cookie-policy.md](cookie-policy.md) | a page | /en/legal/cookies |
| [enquiry-privacy-notice.md](enquiry-privacy-notice.md) | the Privacy notice field of the enquiry form (src/collections/Forms.ts) | shown above the form's Send button |

## Before any of these is published

1. **Review.** None of this text is legal advice. The owner's adviser reviews every text before it reaches production (D-095; the reviewer is still to be named).
2. **The law and retention (U-013).** Which law applies, how long each kind of data is kept, and whether data may be held by providers outside Sri Lanka. Every place that waits on this is marked `[TO CONFIRM: U-013]`.
3. **The Academy's details.** The legal name of the institution, its postal address and the contact address for privacy requests (U-007). Marked `[TO CONFIRM: ...]`.
4. **Review markers.** The `(P1)` to `(P14)` markers in the texts point at the facts table below, for the reviewer. They are removed when a text is entered as a page.
5. **Versions.** Each published text carries a version and its approval reference (AC-047). The enquiry form records the notice version each visitor saw, with their submission (`noticeVersion`, src/collections/FormSubmissions.ts).

## Facts the drafts rely on, and where each is true today

Update this table, and the drafts, whenever one of these changes. A statement in a draft that is not in this table is a finding to fix.

| # | Fact | Where it is true |
| --- | --- | --- |
| P1 | The enquiry form asks for a name and an email (required), a subject and a message. | A-050; the form's fields are configuration (src/collections/Forms.ts `formFields`) |
| P2 | An enquiry is stored on the platform's own server and read only by staff who handle enquiries for that site. | src/collections/FormSubmissions.ts (the enquiry compartment, `enquiries.handle`) |
| P3 | Staff are told by email that an enquiry arrived, with a link, without its contents. | A-050; src/modules/notify/templates.ts (the new-enquiry template: "No personal data") |
| P4 | Website email is sent through the Academy's Google Workspace, from no-reply@iman.academy. | D-063, D-072, D-077 |
| P5 | Nothing is deleted from enquiries until the retention period is decided. | src/collections/FormSubmissions.ts header; U-013 |
| P6 | For spam protection the server keeps a keyed hash of the sender's network address with each enquiry, not the address itself, and limits each source to 5 enquiries an hour. No outside bot-check service is used. | src/modules/cms/form-guard.ts; D-092; A-050 |
| P7 | The public site sets no cookies for visitors. Checked on staging 2026-10-15: no Set-Cookie on the home page, a content page or the contact page. | reports/verification-2026-10-15.md (this check); the session cookie below is staff only |
| P8 | Staff who sign in get a session cookie, needed for signing in: it lasts at most 7 days, and privileged roles confirm a second factor every 12 hours. | src/modules/identity/auth.ts (`session.expiresIn`); src/modules/identity/payload-strategy.ts |
| P9 | No analytics, advertising or tracking runs on the site. | U-022 open; F-034 not built |
| P10 | No third-party scripts, fonts or embeds load on public pages: fonts are served by the site itself, videos and Instagram reels are links that open the other site. | src/app/(frontend)/globals.css (@fontsource); D-096; to-payload.ts `video-as-link` |
| P11 | Testimonials are published only with the contributor's consent recorded, and taken down when it is withdrawn. | D-094, A-059 |
| P12 | Photos of students are shown only once a publisher has recorded whether they show a student, and a consent where they do. | D-089 |
| P13 | Staff accounts and every change to content, roles and configuration are recorded in an audit log. | D-021; src/modules/audit/audit.ts |
| P14 | The site is hosted on a server the Academy rents (a VPS); the provider is not yet chosen. | D-064, U-018 |

## Not covered yet, added when built

Donations, the shop and admissions (Milestones 2 and 3) collect payment, identity, family and children's data. Each adds its own section, or its own terms (U-049), before it goes live. Analytics (U-022) changes the cookie policy. A bot-check service (U-094) or a content delivery network changes the privacy policy's list of providers. The personal data request form (SCR-026, F-084) changes how requests are made.
