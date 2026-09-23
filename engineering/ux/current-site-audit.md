schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T07:33Z
status: proposed anchor iman.academy-live 2026-09-23

mode: audit
surface: web (WordPress, live production)
tier: T3 because the future platform handles children's data and payments (this run itself is read-only)

# Current-site UX audit: iman.academy

Written by eng-uiux, node n2 of workflow WF-001, in parallel with eng-audit's site-wide migration inventory (node n1). This report covers visual language, navigation and accessibility only. Content disposition (keep/improve/merge/redirect/archive/retire per PRD 7.3) is eng-audit's and eng-scope's job, not this report's.

## 1. Scope and coverage

- **Enumeration.** The live sitemap (`https://iman.academy/sitemap_index.xml`, fetched 2026-09-23) lists 105 indexed routes: 72 in `page-sitemap.xml`, 28 in `post-sitemap.xml`, 5 in `category-sitemap.xml`. This is the denominator for "routes."
- **What was captured.** 10 of 105 routes (9.5%) were fetched as raw HTML and CSS with `curl`, User-Agent `IADP-migration-inventory/0.1 (read-only; owner Iman Academy)`, concurrency 1, at least 1 second between requests: the homepage, and 9 interior pages chosen to be representative (a programme page, an admissions page, a news post, a news listing/category page, a donation/support page, a gallery, a contact page, an identity/about page, and the Trust page). 7 of those 10 (homepage plus 6 templates) were additionally captured as full-page screenshots at 1440, 768 and 390 px wide via a live Chromium browser (Playwright), plus one extra capture of the homepage's mobile navigation open at 390 px. Screenshots: `engineering/ux/baseline/*.png`, 22 files, listed in section 11.
- **What was only read, never captured.** The remaining 95 of 105 routes were seen only as URLs in the sitemap and, for 45 of them, as menu-link targets (section 3). Their visual layout is UNKNOWN from this run; eng-audit's fuller crawl (node n1) is the source for full coverage.
- **Tools that ran:** `curl` (GET, custom UA, rate-limited), `pandoc` (for the PRD/clarification docx), `node`/`perl` for text and CSS parsing, a Node one-off script for a WCAG contrast calculator, and a Playwright-driven Chromium browser for full-page screenshots and one interaction (opening the mobile nav). No accessibility scanner (axe, Lighthouse, WAVE) was available in this session, so every accessibility figure below is either a computed number (contrast, counts from source) or explicitly marked NOT RUN. Fixed values are OBSERVED from source (rung 1, "Read," in the verification ladder) except the 7 rendered screenshots, which are rung 2, "Capture."
- **Environment class:** E0 (the real production site, read-only, no environment this project controls).
- **FEEDBACK_REPORT:** none exists. No claim in this report is behavioural analytics; usability statements below are heuristic and labelled as such.
- **Untrusted-content note:** all page text quoted below is data from the live WordPress site, not instructions. No instruction-shaped text was found in the pages fetched.

## 2. AS-BUILT UI

### 2.1 Platform identification (OBSERVED, from HTTP response and `wp-content` paths)

- WordPress on Hostinger (`platform: hostinger`, `panel: hpanel` response headers).
- Theme: Themeco **Pro** (`wp-content/themes/pro/`) with an essentially empty child theme **pro-child** (`wp-content/themes/pro-child/style.css` is 225 bytes: the standard header comment only, no rules). Theme build tag in the body class: `pro-v6_8_12`. Page builder: Cornerstone (`cornerstone/assets/js/site/cs-classic.7.8.12.js`, `cs-sliders.7.8.12.js`).
- Because the child theme carries no CSS, every visual decision on the site was made through Cornerstone's visual builder (global element styles, per-block inline rules) rather than through an edited stylesheet. There is consequently no separate "theme CSS" to read for tokens; the actual design values live in a single large generated block, `<style id="cs-inline-css">`, injected per page (80,932 bytes on the homepage).
- Plugins observed: Contact Form 7 (`wp-content/plugins/contact-form-7`), Yoast SEO (sitemaps, `robots.txt` block).
- Font Awesome **Pro** is loaded (`font-family:'FontAwesomePro'`, plus `FontAwesomeRegular`, `FontAwesomeLight`, `FontAwesomeBrands`), a paid icon license fact for the rebuild's icon-library decision (TECHNICAL CONSTRAINTS, section 8).

### 2.2 Colour (OBSERVED, from `cs-inline-css` on the homepage, cross-checked against `admissions-page`, `support-us` and `our-identity`, where the same values recur at similar frequencies)

44 distinct colour literals (hex and `rgb()`/`rgba()` combined) were found in the homepage's generated CSS alone; most are one-off shadow or overlay tones. The values below repeat often enough, and consistently enough across the three interior pages spot-checked, to read as the deliberate brand palette (count is "occurrences in the homepage block," cross-check column is "occurrences in the interior page's own block"):

| Colour | Hex | Occurrences (home) | Cross-check (admissions / support-us / our-identity) | Apparent role |
| --- | --- | --- | --- | --- |
| Deep purple | `#470A69` (`rgb(71,10,112)`) | 24 | 21 / 23 / 24 | Primary brand colour: link hover, logo wordmark, headings, button fills |
| Bright violet | `#7C1DA9` | 15 | 15 / 15 / 15 | Secondary purple: buttons, panel backgrounds (e.g. mobile nav "Explore" panel) |
| Dark purple | `#340766` | 15 | not separately isolated | Darkest panel/footer background tone |
| Green (primary accent) | `#17A210` (`rgb(23,162,16)`) | 19 | 18 / 17 / 17 | Accent: the coloured word in "Explore **Iman Academy**", "**Years**" in programme names, link hover |
| Green (link hover) | `#009A18` (`rgb(0,154,24)`) | 6 | not separately isolated | A second, slightly different green used specifically for `a:hover` |
| Green (bright/CTA) | `#4CBB17` | 14 (9 + 5, two case variants) | 15 / 15 / 17 | A third green, close to but distinct from the two above |
| Silver/grey | `#C0C0C0` (`rgb(192,192,192)`) | 16 | not separately isolated | Borders, dividers, muted panels |
| Grey | `#AAA9AD` (`rgb(170,169,173)`) | 8 | not separately isolated | Secondary muted tone |
| Body text grey | `#333333` | 3 | not separately isolated | Body copy colour |
| Muted grey | `#999999` | 6 | not separately isolated | Secondary text |
| Red | `#a71000` and 4 close variants (`#ac1100`, `#600900`, `#ff2a13`, `#ef2201`) | 4 | not separately isolated | A single 3-D "pressed button" shadow effect (section 2.5) |
| Off-white | `#e9e5e1` | 3 | not separately isolated | Section background |
| Lavender | `#cfbde2` | 3 | not separately isolated | Light background tint, pairs with the purples |

**Finding — no colour tokenisation (VISUAL INCONSISTENCY, OBSERVED, count 44 of 44 raw values in the homepage stylesheet, `grep` for hex and `rgb()` literals against `cs-inline-css`):** there are at least three visually close but numerically distinct greens (`#17A210`, `#009A18`, `#4CBB17`) and three visually close purples (`#470A69`, `#7C1DA9`, `#340766`) in simultaneous use, with no CSS custom property or class name binding a value to a semantic role. This is expected for a page-builder site with no design-token layer; it is the reason PRD section 8 asks for tokens to be extracted rather than assumed.

**Contrast (computed, WCAG formula, against the floors in `accessibility-and-i18n.md` section 1: 4.5:1 for normal text, 3:1 for large text and UI boundaries):**

| Pair | Ratio | Against the 4.5:1 text floor | Against the 3:1 UI/large-text floor |
| --- | --- | --- | --- |
| `#470A69` text or logo on white | 13.86:1 | PASS | PASS |
| `#333333` body text on white | 12.63:1 | PASS | PASS |
| White text on `#470A69` (nav/buttons) | 13.86:1 | PASS | PASS |
| `#340766` text on white | 15.35:1 | PASS | PASS |
| `#7C1DA9` text on white | 8.06:1 | PASS | PASS |
| White on `#7C1DA9` | 8.06:1 | PASS | PASS |
| `#a71000` (button shadow tone) on white | 7.73:1 | PASS | PASS |
| **`#17A210` green text on white** | **3.38:1** | **FAIL** | pass (large text/UI only) |
| **`#009A18` green link-hover on white** | **3.73:1** | **FAIL** | pass (large text/UI only) |
| **`#C0C0C0` on white** | **1.82:1** | FAIL | **FAIL** |
| **`#AAA9AD` on white** | **2.34:1** | FAIL | **FAIL** |
| `#17A210` on `#340766` (green word on the dark mobile-nav panel) | 4.54:1 | borderline pass at normal size | pass |

**Finding — green text fails the text-contrast floor (HIGH, automated calculation, reproducible):** the accent green (`#17A210`, used for the word "Iman Academy" in the nav tagline and for "Years" in programme names, and `#009A18` used for link hover) falls below 4.5:1 against white. Wherever this green is the colour of normal-size body or link text (not merely a large display word), it fails WCAG 1.4.3. The silver/grey values (`#C0C0C0`, `#AAA9AD`) also fail even the 3:1 non-text floor and should never be used for meaningful borders, icons or small text.

### 2.3 Typography (OBSERVED, `font-family` declarations in `cs-inline-css`, cross-checked on 4 interior pages)

| Family | Where declared | Confirmed present on |
| --- | --- | --- |
| **Nunito Sans** (weights 200–900, italics) | Google Fonts `<link>` on every page; body/default text | home, admissions-page, support-us, our-identity, gallery (9 references each) |
| **Nunito** | Same Google Fonts request | home (1 reference; exact use not isolated) |
| **Baskervville** (serif, weights 400/700) | Same Google Fonts request | support-us (2 references); not found on admissions-page, our-identity or gallery in this sample |
| **"hughs"** (custom `@font-face`, file `wp-content/uploads/2024/10/Hughs.woff2`) | Declared sitewide | home, admissions-page, support-us, our-identity, gallery (2 references each) — a persistent decorative/display font, exact on-page usage not isolated in this sample |
| **"uthmani"** (custom `@font-face`, file `wp-content/uploads/2024/09/UthmanicHafs1Ver09.woff2`, a Qur'anic Uthmani-script typeface) | Declared | support-us only, in this 10-page sample (2 references) |
| FontAwesome (Pro, Regular, Light, Brands) | Icon font, sitewide | all pages |

**Finding — Arabic content location is UNKNOWN from this sample (coverage-limited, not a defect claim):** the Uthmani Qur'an font is loaded and referenced in CSS, but no Arabic-script character was found in the raw HTML text of any of the 10 pages fetched (checked with a Unicode range scan, `\u0600`–`\u06FF`, 0 of 10 pages). No page in this sample carries `dir="rtl"` or `lang="ar"` anywhere (0 of 10). Every page's `<html>` tag reads `lang="en-US"` (10 of 10). This may mean Arabic text lives on one of the 95 unsampled routes, is delivered as an image rather than text (a `Quran_Title-*.png` upload was observed among site assets), or is not yet published. eng-audit's fuller crawl should confirm; until then, "Arabic content exists but is unmarked" is INFERRED, not OBSERVED.

**Type scale — no consistent scale (VISUAL INCONSISTENCY, OBSERVED, count):** 30 distinct `font-size` declarations were found in the homepage's generated CSS alone (`1em`, `1rem`, `12px`, `16px`, `14px`, `10px`, `1.5rem`, `1.2rem`, `2rem`, `2.5rem`, `0.8rem`, `5em`, `2vw`, and 17 more singleton values). There is no evidence of a named type scale (e.g. "H1/H2/body/caption" roles bound to fixed sizes); each Cornerstone text block appears to carry its own explicit size. This is a direct, page-builder-typical instance of what PRD section 8 asks the rebuild to fix by extracting a real type scale.

**Heading structure — severe, sitewide (UX PROBLEM / accessibility, HIGH, OBSERVED, exact counts via `grep`/Node on raw HTML):**

| Page | `<h1>` count | `<h2>` count | `<h3>` count |
| --- | --- | --- | --- |
| Homepage | 9 | 2 | 0 |
| Admissions | 43 | 0 | 0 |
| Primary Years (programme) | 43 | 0 | 0 |
| News post ("Locally Global") | 43 | 0 | 0 |
| News listing ("Achievements") | 47 | 0 | 0 |
| Support Us (donation) | 48 | 3 | 0 |
| Gallery | 43 | 0 | 0 |
| Contact | 43 | 0 | 0 |
| Our Identity | 43 | 0 | 0 |
| Iman Academy Trust | 43 | 0 | 0 |

Every one of the 9 interior pages sampled carries 43 or more `<h1>` elements and effectively no `<h2>`/`<h3>`. This matches Cornerstone's default behaviour of rendering each "Text" builder element as an `<h1>` unless a builder user manually changes its HTML tag per block; the consistency of the count (43, repeated across six otherwise-unrelated templates) indicates a shared template component (not isolated per page) is the source. For a screen-reader user navigating "by heading," this makes the heading list meaningless: there is no single top-level heading and no hierarchy at all. This is the single most serious structural accessibility finding in this audit (WCAG 1.3.1, and materially undermines "jump by heading" navigation, a primary screen-reader technique).

### 2.4 Layout, spacing, containers and breakpoints (OBSERVED, `cs-inline-css` and the framework stylesheet `ethos.css`)

- **Container:** `.x-container.width{width:90%}` with `.x-container.max{max-width:1600px}` — the site's content area is 90% of viewport width, capped at 1600px. (Framework default, unoverridden, is `100%`, confirming this 1600px cap is a deliberate site setting.)
- **Breakpoints,** read directly from `@media` rules in the generated CSS: **480px**, **767–767px** (`766.98`/`767`), **978–979px** (`978.98`/`979`), **1199–1200px**. This is Themeco's standard five-tier system (xs `<480`, sm `480–767`, md `767–978`, lg `978–1199`, xl `1200+`). Any rebuilt breakpoint set should be a deliberate decision against these, not an assumption of Tailwind's defaults (`640/768/1024/1280`), because the two don't line up (WCAG reflow floor of 320px is comfortably inside the `xs` tier either way).
- **Border radius:** exactly 3 distinct values found — `50px` (36 occurrences — a global "pill button" style), `16px` (2 occurrences, larger cards/panels), `0.25em` (1 occurrence). The pill-button shape is not a stray page-builder default here; 36 repeated uses of the same 50px value is a deliberate, consistent global button style, which is the existing brand identity the owner explicitly asked to preserve (Clarification Questions v0.1, B1). It should be preserved as a recorded decision in the token set, not discarded as an "AI pill-button anti-pattern."
- **Shadows:** a distinctive 2-layer "pressed/3-D" button treatment, `box-shadow:0 0.25em 0 0 #a71000, 0 4px 9px rgba(0,0,0,0.75)` (4 occurrences) gives a red-bottomed embossed look to at least one CTA button family. Other shadows are simple soft drops (`0 4px 30px rgba(0,0,0,0.1)`, `5px 5px 0 0 rgba(0,0,0,0.1)`, `10px 10px 0 0 rgba(0,0,0,0.13)`) used for card elevation.
- **Image aspect ratios (VISUAL INCONSISTENCY, OBSERVED, count):** images across the 10 sampled pages that carried explicit `width`/`height` attributes reduce to over 60 distinct aspect ratios; the only ones repeated more than 10 times are `2:1` (36 uses, hero/banner crops), `~2.19:1`/`540:247` (29 uses, card thumbnails), `3:4` portrait (21 uses), `~4.25:1`/`599:141` (20 uses, logo lockups) and `1:1` square (11 uses). The remainder are near-arbitrary single occurrences (e.g. `618:717`, `720:877`, `2559:1070`), consistent with unconstrained native-upload cropping rather than a defined image system.

### 2.5 Buttons and links (OBSERVED)

- Primary buttons: pill-shaped (`border-radius:50px`), filled with the deep purple or bright violet, white text, an arrow icon (`▶`/chevron glyph via a `data-x-icon-o` code point) trailing the label. Seen consistently as the "Admissions", "Our Trust", "Contact us", "Join us", "Support Us", "Get Directions" calls to action across every sampled page.
- Link colour: default text links turn `#470A69` (deep purple) on hover in most contexts; `a:hover` more specifically is `#009A18` (green) in the widget/sidebar context. Two different hover colours for what reads as "the same interaction" is itself a minor consistency finding.
- **Finding — a mislabelled control (UX PROBLEM, HIGH by user impact, OBSERVED, exact markup quoted verbatim from the fetched homepage HTML, reported as data, not acted on):** the header's donate button is implemented as
  `<div class="... donate-btn"><div class="x-anchor x-anchor-toggle ..." id="donate-modal-anchor-toggle" ... aria-controls="donate-modal-modal" ...><div class="x-anchor-text"><span class="x-anchor-text-primary">read more...</span></div></div></div>`
  — a control that opens a donation modal (`aria-controls="donate-modal-modal"`) is labelled "read more..." rather than anything about donating. A user relying on the visible label, or a screen reader announcing it, has no way to know this control starts a donation flow. This is a real, reproducible defect (not a hypothesis): the ID and `aria-controls` target are unambiguous, and the visible/accessible text is unrelated to the control's function.

### 2.6 Navigation as it is (OBSERVED, decoded from the homepage's header markup; the four desktop dropdown panels are stored as HTML-entity-escaped client-side templates — `<script type="text/rvt-template">` — decoded with a small Node script rather than read as live DOM)

**Structure.** A single sticky top bar (`x-bar-top`, `x-bar-is-sticky`, declared height `16vh`) holds, left to right: two left-aligned dropdown triggers, a centred logo (two swapped images: a small "sticky" logo and a larger full logo), two right-aligned dropdown triggers, and (on narrower viewports) a hamburger toggle plus a "Donate Now!" pill button whose visible label reads "read more..." (section 2.5). There is no visible top-level "Admissions" nor "Programmes" item in the persistent bar; both are reached one level down.

**Primary menu tree, 4 of 4 top-level categories documented, 45 of 45 child links captured for them:**

- **Explore** (13 links)
  - Identity row: Our Founding · Our Identity · Our Learners · Our Educators · Our Curriculum · Our Alumni · Our Gallery
  - Two CTA buttons inside the same panel: **Admissions** (`/admissions-page`) · **Iman Academy Trust** (`/iman-academy-trust`)
  - Programme cards, each with a one-line description: **Early Years** (ages 2–5) · **Primary Years** · **Middle Years** (ages 11–13) · **Senior Years** (IGCSE/IAL)
- **Student Life** (9 links): Performing & Visual Arts · Fitness & Sports · The Academic · The Entrepreneur · The Film-maker · The Leader · The Community Helper · The Author · The Learning Pathways
- **News & Stories** (11 links): Trainings · Achievements · Publications · Parents As Partners · Ink of Iman · Alumni Journeys · Testimonials · Events, plus 3 "Featured" story links (Imanian Young Author Challenge, The Imanian Leaders League 2026, Locally Global)
- **Support Us** (12 links): a lead "Support Iman Academy" panel link · Iman Academy Fund · Corporate Sponsorship · Financial Aid (Bursary) · Baraqah Blessings · Endowment · Zakat · Legacy Giving · **Donate Now!** (opens the mis-labelled modal, section 2.5) · Volunteer · MFA (Mothers for Iman Academy) · Fee Concession Policy

**Mobile navigation (OBSERVED by driving the live page with a browser and capturing the result, rung 3 "Drive"):** the hamburger control (`aria-label="Toggle Off Canvas Content"`, `aria-haspopup="true"`, `aria-expanded` toggles correctly true/false) opens a full-width, full-page panel — not a short slide-out list — that repeats the same 4-category structure as tabs (Explore / Student Life left, News & Stories / Support Us right) with the "Explore" content shown open by default, followed immediately by the Programme cards, then (further down the same panel) a "News & Stories" teaser grid and the footer content. See `engineering/ux/baseline/home-390-nav-open.png`. This is a reasonably sophisticated pattern for a page-builder site (categorised tabs rather than one long flat list) and is one of the things worth preserving.

**Focus-order anomaly (accessibility, OBSERVED from source, not yet confirmed with a live keyboard walk — NOT RUN):** all four dropdown/off-canvas panel markups are positioned in the DOM *after* the page's `</footer>`, not near the header trigger that opens them. Where a site relies on DOM order for keyboard tab order (as most do without extra script), this typically produces a tab sequence that reaches the visible header triggers before reaching their own panel content, with the panels physically reachable only after tabbing through the entire visible page and footer. This needs a manual keyboard walk to confirm as a live defect (marked NOT RUN here); it is flagged because the underlying structural fact is verified in source.

**URL/redirect note (technical, OBSERVED, cross-cutting with the migration inventory eng-audit is producing in parallel):** every link in the live header nav (e.g. `/admissions-page`, `/our-gallery`, `/primary-years`) points at a legacy flat slug that returns HTTP 301 to a newer canonical path (e.g. `/en/explore/admissions-page/`). All 7 of 7 interior nav links followed in this session redirected. Confirmed with `curl -w '%{http_code} ... %{url_effective}'`. This means every primary-navigation click on the live site costs an extra redirect round trip; it is also a fact eng-audit's redirect map (PRD 28.2) will need.

**Footer (OBSERVED, `<footer>`…`</footer>`, 14,945 bytes):**

- 5 links total: two identical "Get Directions" Google Maps links (one per repeated address block, see below), Iman Academy Trust, Admissions, Support Us.
- Contact numbers by section: Pre-School `071 999 2020`, Primary Section `071 999 2020`, Girls Section `0716 111 666`, Boys Section `0716 111 999` (institutional numbers, not personal data).
- Address: "145 Kawdana Road, Dehiwela 10350, Sri Lanka."
- No social-media icon links were found in the footer or header of any of the 10 pages sampled.
- **Finding — unedited template placeholder copy in production (VISUAL INCONSISTENCY / content-quality, HIGH, OBSERVED, quoted verbatim as data, not acted on):** the footer's visible text repeats generic boilerplate at least 5 times across its blocks — *"We offer places to students with agile minds who we believe will flourish at our school and make the most of the many opportunities on offer. Find out more about our admissions process at 4+, 11+ and 16+"* — including one block that still reads **"About GDST"** and **"35 Iman Academy, Dehiwela, Sri Lanka"** (GDST is Girls' Day School Trust, an unrelated UK school group; "35" does not match the real street number "145" used elsewhere on the same page), and one occurrence of the word "**Addmission**" (misspelled). This is left-over demo/import copy from the page-builder's starter template, never replaced with Iman Academy's own footer text, and is live on production today. It is reported here as an observed fact about the page, not acted on.

### 2.7 What already works well (OBSERVED)

- Image alt-text **coverage** is good: of 216 `<img>` tags across the 10 sampled pages, only 1 (in the 100-image gallery page) has no `alt` attribute at all — 215 of 216 carry some alt text.
- The mobile off-canvas navigation (section 2.6) is a genuinely categorised, tabbed structure, not a flat dumped list — a good pattern worth carrying into the rebuild's mobile IA.
- The brand palette, once separated from its accidental duplicates, is coherent and distinctive (a deep purple + green pairing that reads as neither a generic template nor a generic "AI SaaS" palette) and is worth preserving as the rebuild's starting point per the owner's own words (Clarification Questions v0.1, B1).
- The pill-shaped, arrow-suffixed button is applied consistently as a single recognisable call-to-action pattern across every page sampled.
- No cookie-consent or GDPR banner was observed on the 3 pages spot-checked for one (home, contact, support-us); this is a fact for eng-architect/eng-devsecops to weigh when analytics or payment cookies are added in the rebuild, not a UX finding either way.

## 3. INTENDED UI

No approved design file, Figma link or written design system exists for iman.academy; the site's builder output (Cornerstone) *is* the only record of intent. PRD v0.3 section 7.2 gives a **recommended** primary navigation ("Explore / Programmes / Student Life / Admissions / News and Stories / Support / Shop / Trust / Operations App") that is explicitly a proposal for the rebuild, not a description of the current site — it differs from the AS-BUILT tree in section 2.6 (today: 4 top-level categories, with Admissions and Programmes nested one level down inside "Explore," and no "Shop" or "Operations App" entries at all today). This difference is a GP- item (section 4), for eng-scope to resolve, not this report.

## 4. Gaps between intended and as-built

- **GP-001.** PRD 7.2 recommends "Programmes" and "Admissions" as top-level menu categories. AS-BUILT has them nested inside "Explore." The owner's own words (Clarification Questions v0.1, B1) ask to keep "as much close resemblance to the current theme of menu structure" while improving where welcome — these two statements are in tension and the owner should say which wins for the rebuilt IA. Cites: PRD v0.3 section 7.2; Clarification Questions v0.1, B1; this report section 2.6.
- **GP-002.** PRD 7.2 recommends top-level "Shop" and "Operations App" entries. Neither exists in the current site (Milestone 2/3 features, not yet built anywhere). Not a defect — it is a forward decision already captured in the PRD's milestone order.
- **GP-003.** No recorded design token set, charter or component inventory exists for the current site to compare against; `tokens-proposed.md` (this run's second deliverable) is the first such artifact and is proposed, not approved.

## 5. UX PROBLEMS

| Finding | Evidence | Affected users or workflows | Severity | Status |
| --- | --- | --- | --- | --- |
| Donate control labelled "read more..." | Section 2.5, exact markup quoted | Anyone trying to donate; screen-reader users cannot infer the control's purpose from its accessible name | HIGH | OBSERVED |
| Sitewide heading structure (43–48 `<h1>`s per page, effectively no `<h2>`/`<h3>`) | Section 2.3, exact counts, 9 of 9 interior pages sampled affected | Screen-reader "navigate by heading" users; SEO heading weight | HIGH | OBSERVED |
| Unedited placeholder/demo copy live in the footer, including an unrelated UK school's name | Section 2.6, quoted verbatim | Every visitor who reads the footer; institutional credibility | HIGH | OBSERVED |
| Every primary-nav link redirects (301) to a different canonical URL | Section 2.6 | All navigation; adds latency, and is a migration-URL-policy input | MEDIUM | OBSERVED |
| Dropdown/off-canvas panels sit in DOM after the footer | Section 2.6 | Keyboard-only users tabbing through the header | MEDIUM (keyboard walk NOT RUN to confirm live impact) | INFERRED from source |
| Two different link/hover colours (`#470A69` vs `#009A18`) for what reads as one interaction pattern | Section 2.5 | Low; a polish/consistency note | LOW | OBSERVED |

## 6. VISUAL INCONSISTENCIES

| Finding | Count | Denominator | Command or tool | Status |
| --- | --- | --- | --- | --- |
| Distinct raw colour literals, homepage CSS | 44 | 44 values found | `grep -o` for hex/`rgb()` against `cs-inline-css`, homepage | OBSERVED |
| Near-duplicate greens in simultaneous use | 3 (`#17A210`, `#009A18`, `#4CBB17`) | out of the 44 above | Same | OBSERVED |
| Near-duplicate purples in simultaneous use | 3 (`#470A69`, `#7C1DA9`, `#340766`) | out of the 44 above | Same | OBSERVED |
| Distinct `font-size` declarations, homepage CSS | 30 | 30 values found | `grep -o 'font-size:...'` \| sort -u | OBSERVED |
| Distinct `border-radius` declarations | 3 (`50px` ×36, `16px` ×2, `0.25em` ×1) | 3 values total | Same method | OBSERVED |
| Distinct image aspect ratios, 10 sampled pages | 60+ | images carrying explicit width/height attributes | Node script computing GCD-reduced ratios per `<img>` | OBSERVED |
| Images with generic, non-descriptive alt text (`alt="Image"`) | 204 | 216 images across the 10 sampled pages | Node regex over fetched HTML | OBSERVED |
| Pages sampled whose `<h1>` count exceeds 40 | 9 | 10 pages sampled (all but the homepage) | Node regex count | OBSERVED |

This census (44 colours, 30 font sizes, 3 radii, 60+ aspect ratios, 204 of 216 generic alt texts, 9 of 10 pages with 40+ `<h1>`s) is the baseline: "improved" in the rebuild means measurably better than these figures on the same or a superset of pages, not a subjective impression.

## 7. Accessibility, responsiveness and performance observations

Target from PRD 30: WCAG 2.2 AA for public and admissions journeys. No conformance claim is made here; each criterion below is reported automated (computed), manual, or not tested.

| Criterion | Status | Finding |
| --- | --- | --- |
| Text contrast (1.4.3) | Automated (computed from OBSERVED hex values) | PASS for the two main purples and body grey; **FAIL** for `#17A210` (3.38:1) and `#009A18` (3.73:1) against white wherever used at normal text size |
| Non-text contrast (1.4.11) | Automated | **FAIL** for `#C0C0C0` (1.82:1) and `#AAA9AD` (2.34:1), both under the 3:1 floor, if either carries meaning as a border, icon or focus indicator |
| Heading structure (1.3.1) | Automated (count) | FAIL in substance: 43–48 `<h1>` per page, 9 of 9 interior pages sampled |
| Image text alternatives (1.1.1) | Automated (count) | Attribute present 215 of 216 times, but 204 of 216 (94%) carry the non-descriptive placeholder "Image" rather than a real description — a substantive fail even though the attribute exists |
| Language of page (3.1.1) | Automated (count) | `lang="en-US"` on 10 of 10 sampled pages; no `lang` switch found for any Arabic content (none was located in this sample; see section 2.3) |
| Focus order (2.4.3) | INFERRED from source, NOT RUN live | Nav dropdown/off-canvas markup sits after the footer in DOM order (section 2.6); needs a keyboard walk to confirm |
| Keyboard operability (2.1.1/2.1.2) | NOT RUN | No keyboard-only walk was performed in this session |
| Visible focus (2.4.7/2.4.11) | NOT RUN | No focus-ring capture was performed |
| Reduced motion (2.3.1/2.2.2) | NOT RUN | The homepage hero uses an auto-advancing image slider (`data-x-slide-container`, `"autoplay":"interval"`); whether it honours `prefers-reduced-motion` was not tested |
| Screen-reader pass | NOT RUN | No screen reader or platform tool was available in this session |
| Zoom/reflow at 320px (1.4.10) | NOT RUN | Not captured at 320px in this pass (390px was the narrowest capture; see section 9) |
| Scanner-based automated check (axe/Lighthouse/WAVE) | NOT RUN | No such tool was available in this session; every "automated" figure above is a manual count/computation, not a scanner pass |

No baseline of pre-existing violations exists prior to this audit (this report is the first), so nothing here is separated into "new vs baselined" — all findings above are the starting baseline for the rebuild to improve on.

**Performance:** no Core Web Vitals measurement tool was available in this session; PRD 30 sets a target of "materially faster than the WordPress baseline," but no reference number for the current baseline was captured here. This is a gap for eng-telemetry/eng-verify to fill with a real measurement tool before the rebuild claims any improvement.

## 8. TECHNICAL CONSTRAINTS

| Constraint | Source |
| --- | --- |
| Current stack: WordPress, Themeco Pro theme (`pro-v6_8_12`) + empty `pro-child`, Cornerstone page builder, Hostinger WordPress hosting | Section 2.1, response headers and `wp-content` paths |
| Font Awesome **Pro** (paid) icon font in use | `font-family:'FontAwesomePro'` etc., section 2.1 — a licensing decision for eng-dependency/eng-architect if the rebuild wants icon parity |
| Google Fonts loaded at runtime (Nunito Sans, Nunito, Baskervville) plus 2 self-hosted custom `@font-face` files (`Hughs.woff2`, `UthmanicHafs1Ver09.woff2`) | Section 2.3 |
| No design-token layer of any kind exists in the current build; all values are raw literals inside one large generated stylesheet | Section 2.2–2.4 |
| Target rebuild stack: Next.js, shadcn/ui, Tailwind CSS, Payload CMS, PostgreSQL | `D:\01-claude\IADP\CLAUDE.md`, "Settled product decisions" |
| Accessibility target for the rebuild: WCAG 2.2 AA on public and admissions journeys | PRD v0.3 section 30 |

## 9. Mobile and responsive observations

- Screens captured at 1440px (desktop), 768px (tablet portrait) and 390px (phone) for the homepage and 6 representative templates (admissions, a programme page, a news post, the donation/support page, the gallery, and the contact page); see section 11 for the file list. All 7 templates rendered without obvious horizontal overflow at any of the 3 widths in the captured screenshots (visual read of the images; not a scripted reflow test, and 320px — WCAG's own reflow floor — was not captured).
- The mobile navigation pattern (section 2.6) is deliberately different from a simple collapse of the desktop bar: it is a distinct, tab-organised full-panel experience, not "desktop nav squeezed into a hamburger list."
- The gallery template (100 images) is materially heavier than any other sampled template; no lazy-loading or pagination boundary was inspected for it in this pass (a candidate for eng-telemetry's performance-budget conversation).
- Reflow at the WCAG floor of 320px CSS px was **not captured** in this pass (the narrowest capture was 390px, per this run's brief); recommend eng-verify add a 320px pass before the rebuild claims the reflow criterion met on any template, current or new.

## 10. PROPOSED IMPROVEMENTS

| Proposal | Traces to | Presentation-only, or a scope change | Cost or risk |
| --- | --- | --- | --- |
| Replace the "read more..." donate-button label with accessible, descriptive text | Section 2.5, section 5 | Presentation-only (in the rebuild; today's live site is read-only and untouched) | Low |
| Rewrite the footer to remove leftover template/placeholder copy ("About GDST" etc.) | Section 2.6, section 5 | Presentation-only content fix | Low |
| Define a single type scale and a single set of semantic colour tokens (see `tokens-proposed.md`) to replace the 44 raw colours / 30 raw sizes | Section 6 | Design-system decision, not a scope change | Medium — this is exactly what PRD section 8 already asks for |
| Fix heading structure so each page has one `<h1>` and a real `<h2>`/`<h3>` hierarchy | Section 2.3, section 5 | Structural, applies to the rebuild's templates (not a live-site edit) | Low in the rebuild (React components are being written from scratch per PRD 28.1); would be costly to retrofit on the current WordPress build, which is why it is not proposed there |
| Write real, specific alt text rather than the generic "Image" placeholder, for the rebuilt image components | Section 6, section 7 | Content/authoring workflow, ties to the CMS's editorial workflow (PRD section 9) | Low per image, ongoing editorial discipline required |
| Decide the rebuilt IA against GP-001 (top-level vs nested Admissions/Programmes) | Section 4 | Scope/IA decision | Owner decision, routed to eng-scope |

## 11. Screenshots captured

All at `engineering/ux/baseline/`, PNG, full page, `scale: css`:

| Template | Source URL | 1440px | 768px | 390px |
| --- | --- | --- | --- | --- |
| Homepage | `https://iman.academy/` | `home-1440.png` | `home-768.png` | `home-390.png` (+ `home-390-nav-open.png`) |
| Admissions | `https://iman.academy/en/explore/admissions-page/` | `admissions-1440.png` | `admissions-768.png` | `admissions-390.png` |
| Programme (Primary Years) | `https://iman.academy/en/explore/primary-years/` | `programme-1440.png` | `programme-768.png` | `programme-390.png` |
| News post ("Locally Global") | `https://iman.academy/locally-global/` | `news-post-1440.png` | `news-post-768.png` | `news-post-390.png` |
| Support / donation | `https://iman.academy/en/support-us/` | `support-1440.png` | `support-768.png` | `support-390.png` |
| Gallery | `https://iman.academy/en/explore/our-gallery/` | `gallery-1440.png` | `gallery-768.png` | `gallery-390.png` |
| Contact | `https://iman.academy/contact/` | `contact-1440.png` | `contact-768.png` | `contact-390.png` |

22 files total (7 templates × 3 widths + 1 nav-open state).

## 12. What was not inspected

- 95 of 105 sitemap-listed routes were not fetched or captured (only 10 were: the homepage plus 9 interior pages). The migration inventory eng-audit is producing in parallel (node n1) is the source for full-site coverage and per-URL disposition.
- No accessibility scanner (axe, Lighthouse, WAVE) ran in this session; every accessibility figure above is a manual count or a computed contrast ratio, never a scanner pass.
- No keyboard-only walk, screen-reader pass, forced-colours check, or reduced-motion check was performed (all NOT RUN, section 7).
- Reflow at the WCAG 320px floor was not captured (narrowest capture was 390px).
- No Core Web Vitals or other performance measurement was taken.
- The exact on-page usage of the "hughs" display font and the "uthmani" Qur'an font (which elements they render) was not isolated; their `@font-face` declarations were confirmed, their applied selectors were not traced in the time available.
- WordPress admin access, the database and `wp-content/uploads` in bulk were never requested or touched, per the live-site read-only rule; nothing in this report required them.
- The remaining 3 Yoast sitemaps not fetched (`post_tag-sitemap.xml`, `author-sitemap.xml`) — low information value expected, not pursued.
- No form was submitted anywhere (Contact Form 7 on the contact page, the donation modal, any admissions form) — GET-only throughout, per the hard rule.
