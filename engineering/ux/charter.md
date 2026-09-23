schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T07:36Z
status: draft

Written by eng-uiux, node n2 of workflow WF-001, alongside `current-site-audit.md` (the observed AS-BUILT facts this charter draws on) and `tokens-proposed.md` (the proposed values this charter's targets and design-language section point to). Nothing here is approved: the status line stays `draft` until the owner approves it by a D- record. Each statement below is marked DECIDED (with its PRD/owner source), OBSERVED (from the current-site audit), PROPOSED (this run's recommendation) or UNKNOWN.

## 1. Surface and users

- **Surfaces declared:** web (public website, staff CMS, admissions and enrolment portal, the Trust subdomain `trust.iman.academy`). DECIDED — `D:\01-claude\IADP\CLAUDE.md`, "Settled product decisions" (Next.js/React/TypeScript stack) and PRD v0.3 section 19. No command-line, document, slide, email or social-image surface is in scope for this platform beyond incidental transactional email, which PRD v0.3 section 23 (Notifications and Scheduling) owns, not this charter.
- **Primary user types and tasks**, DECIDED, sourced to PRD v0.3 section 5 ("Users, Roles and Access Model"):
  | User/role | Primary task |
  | --- | --- |
  | Public visitor | Discover programmes, stories, admissions, support and shop |
  | Applicant parent or guardian | Start and manage one or more child applications |
  | Additional guardian | Access information for a linked child per configured sharing rights |
  | Content contributor / reviewer / publisher | Draft, review and publish content under a configurable workflow |
  | Admissions reviewer / assessor / approver | Check completeness, assess, and record admissions decisions |
  | Trust content or fundraising staff | Manage Trust content and fundraising functions |
  | Shop manager | Manage catalogue, orders and fulfilment |
  | System administrator | Manage configuration, roles and technical settings (MFA required) |

  No persona carries attributes beyond this table; anything more specific (age ranges, language preference per user, device habits) is UNKNOWN — no user research artifact exists for this project yet (REQUIRED INPUTS gap, non-blocking for audit/charter-draft work, would block a `design specify` run).
- **Children or other vulnerable users:** **yes** — applicant children (ages 2–18 per the four programme stages: Early Years 2–5, Primary, Middle 11–13, Senior/IGCSE) are direct subjects of the admissions and enrolment journeys. DECIDED, PRD v0.3 sections 11–16, and `platform-guardrails.md` ("The platform stores data about children and families").
- **Regulated domain:** **yes**, education, plus payments (donations, shop, admissions fees). DECIDED, PRD v0.3 sections 17, 18, 22, 26 and `platform-guardrails.md`.
- **Tier and its reason:** **T3**, because the platform ultimately handles children's personal data and money movement, even though this specific run (a read-only UX audit) touches neither. Matches the tier this run was dispatched under (workflow WF-001, node n2).

## 2. Targets

| Target | Value | Set by | Status |
| --- | --- | --- | --- |
| Accessibility | WCAG 2.2 AA, public and admissions journeys | PRD v0.3 section 30 | DECIDED |
| Legal accessibility regime | Not named | — | UNKNOWN |
| Primary viewport | Not fixed by the owner. This audit used 1440px as the desktop reference and found no evidence the current site is designed desktop-first over mobile-first, or vice versa, outside admissions | — | UNKNOWN, PROPOSED default 1440px desktop / 390px mobile as the two reference widths used in this audit (`current-site-audit.md` section 9) |
| Floor viewport | 320px CSS px (the WCAG 1.4.10 reflow floor) | Derived from the accessibility target above | PROPOSED (not yet captured or tested — `current-site-audit.md` section 12 lists this as not inspected) |
| Deferred viewport | None declared | — | UNKNOWN |
| Input modes | Pointer, touch, keyboard. Admissions forms explicitly mobile-first | PRD v0.3 section 30 ("mobile-first admissions forms") | DECIDED for admissions; UNKNOWN elsewhere |
| Browsers | Current major desktop and mobile browsers | PRD v0.3 section 30 | DECIDED at that level of generality; PROPOSED specific reading: evergreen browsers, last two versions, plus the mobile system browser (this skill's ASSUMED default per `eng-uiux/references/visual-system.md` section 5) |
| Themes | Light only observed today; no dark theme exists on the current site | `current-site-audit.md` section 2, no dark-mode CSS found | OBSERVED (light only); dark-theme requirement is UNKNOWN |
| Locales and scripts | English (Latin, LTR) and Arabic (Arabic script, RTL) | PRD v0.3 section 8 ("Support Arabic text direction and typography in relevant blocks. English and Arabic are the current language scope") and Clarification Questions v0.1 B6 ("Arabic and English is sufficient at present") | DECIDED for the two languages. Numeral system per locale, and exactly which content is bilingual vs Arabic-only, is UNKNOWN — `current-site-audit.md` section 2.3 found no live Arabic text in its 10-page sample to confirm current practice against |
| Connectivity | Not specified | — | UNKNOWN. Sri Lanka mobile-network conditions make this material for the admissions and donation flows; PROPOSED to design for constrained/variable connections (progressive loading, resumable forms) pending an owner target |
| Performance budget and reference device | Not specified | — | UNKNOWN. PRD v0.3 section 30 sets a qualitative goal ("good Core Web Vitals," "materially faster than the WordPress baseline") but no number or reference device. `current-site-audit.md` section 7 notes no Core Web Vitals measurement was taken for the current site either, so there is no baseline number yet to beat |
| Motion timings in force | Not specified. The current site runs an auto-advancing hero image slider with no confirmed `prefers-reduced-motion` handling (NOT RUN in the audit) | `current-site-audit.md` section 2.6, section 7 | UNKNOWN/NOT RUN |
| Numeric floors in force | Contrast 4.5:1 text / 3:1 non-text and large text; target size ≥24×24 CSS px; reflow at 320px with no 2-D scroll; text resize to 200%; keyboard operable with no trap; visible focus; ≤3 flashes/second; single-pointer drag alternative; status messages announced without moving focus | `accessibility-and-i18n.md` section 1 (WCAG 2.2 criteria), inherited from the AA target above | DECIDED (these are the standard floors for the DECIDED AA target, not separately negotiated) |

## 3. Design language

- **Where the design rules come from, in order:** (1) the owner's own words — Clarification Questions v0.1, B1: *"I would love as much close resemblance to the current theme of menu structure, but if we could improve on the visual appeal, layout and navigation, it is definitely welcome. We spent considerable amount of time to come up with a modern look like this so we want to benefit from that investment."* (2) PRD v0.3 section 8 ("Design System and Frontend"), which requires extracting tokens from the current site and forbids the rebuild looking like "a default shadcn implementation." (3) The current site itself, as documented in `current-site-audit.md` — there is no separate design file, brand guideline document or existing token set beyond the live Cornerstone-generated CSS. (4) This skill's defaults, only where the first three are silent.
- **Direction:** **not yet chosen.** No D- record exists. `tokens-proposed.md` is a first proposal, derived from the audit, for the owner and eng-architect to approve, amend or reject. Until a direction is DECIDED, only direction-independent work should proceed (journeys, information architecture facts, the states matrix) — this charter and the audit are exactly that direction-independent work.
- **Token location:** proposed, not yet built into code. Today: `engineering/ux/tokens-proposed.md` (this run). Once approved, eng-develop's Tailwind config / shadcn `globals.css` CSS variables become the source of truth and this charter should be updated to point at that file and anchor, per `DURABLE ARTIFACTS`: "where token or component code exists, the code is the source of truth."
- **Voice and tone:** UNKNOWN. No PRD section or owner statement sets a voice/tone standard. The current site's copy (see `current-site-audit.md` section 2.6) mixes marketing-style headline copy with, in at least one place, unedited template placeholder text — not a usable voice reference.
- **Glossary of product terms** (OBSERVED, from the current site's own navigation and PRD, kept here so later specify work doesn't reinvent naming): Explore, Student Life, News & Stories, Support Us, Programmes (Early Years / Primary Years / Middle Years / Senior Years), Admissions, Iman Academy Trust, MFA (Mothers for Iman Academy — an internal volunteer group, not the security term), Baraqah Blessings, Zakat, Endowment, Legacy Giving.
- **Component behaviours named once for the product:**
  - Admissions forms: step-based, mobile-first, with save-and-resume. DECIDED, PRD v0.3 section 8 and section 11 (step 7, "The parent saves progress and may return later").
  - Editorial workflow states: Draft → Review → Approved → Scheduled/Published → Archived, configurable. DECIDED, PRD v0.3 section 9.2.
  - Form validation timing, table behaviour, and which library draws charts: UNKNOWN — not yet specified by the owner or PRD at the interaction-detail level; this is a gap for a future `design specify` run, not this charter.

### Rationale table

Each top-level choice below cites its source. Where the direction is not yet approved, the "Choice" column states the proposal and the "Status" column says so plainly — none of these rows are DECIDED yet.

| Decision | Choice | Reason: product answer, reference, project rule or accessibility need | Status |
| --- | --- | --- | --- |
| Typeface | Keep Nunito Sans as the body/UI face; treat Baskervville as an optional editorial face pending confirmation of its intended reach; do not ship the custom "hughs" display face until its licence and actual use are confirmed | Continuity with the observed current site (`current-site-audit.md` section 2.3) per the owner's B1 answer; licence caution per `platform-guardrails.md`/`eng-dependency` norms | PROPOSED |
| Palette | Deep purple `#470A69` primary, bright violet `#7C1DA9` secondary, a WCAG-adjusted green accent, `#333333` body text, a new neutral `border`/`muted` pair (the observed greys failed contrast) | Continuity with the observed, cross-page-consistent brand colours (`current-site-audit.md` section 2.2), adjusted only where the accessibility floor (PRD section 30, WCAG 2.2 AA) forced a change | PROPOSED, WCAG-adjusted rows flagged in `tokens-proposed.md` section 8 |
| Radius | Preserve the pill button (`9999px`) as the dominant interactive shape; `16px` for cards; `4px` for small elements | This is the owner's own stated "investment" to preserve (B1), evidenced as a deliberate, 36-times-repeated pattern, not a stray page-builder default (`current-site-audit.md` section 2.4) | PROPOSED |
| Shadow and elevation | Soft card shadow for general elevation; keep the distinctive red-bottomed "pressed button" shadow as a `destructive`/high-emphasis CTA treatment | Observed as a deliberate, repeated (4×) pattern, not accidental (`current-site-audit.md` section 2.4) | PROPOSED |
| Icons | Carry the current icon language forward only if Font Awesome Pro's licence transfers to the new codebase; otherwise select a replacement family with equivalent coverage | Font Awesome **Pro** (paid) is in use today (`current-site-audit.md` section 2.1); a licensing decision, not a design one | UNKNOWN pending eng-dependency |
| Layout and navigation model | Preserve the current four-category grouping (Explore / Student Life / News & Stories / Support Us) with Admissions and Programmes nested inside Explore, **or** move to PRD 7.2's nine-item recommended top-level menu — an open conflict (GP-001) | Owner's B1 answer pulls toward preserving current structure; PRD 7.2 recommends a different, flatter structure. Both are legitimate readings of "improve where welcome" | **UNKNOWN — owner decision needed (GP-001, `current-site-audit.md` section 4)** |
| Density | Not yet decided per user type | No PRD or owner statement on this | UNKNOWN |
| Motion language | Preserve the existing auto-advancing hero slider concept, but add a confirmed reduced-motion path (not confirmed present today) | `current-site-audit.md` sections 2.6 and 7 | PROPOSED, with the reduced-motion requirement DECIDED by the accessibility target (section 2 above) |
| Imagery | Photographic, school-life imagery (as observed today); no consistent crop-ratio system exists to preserve, so the rebuild should define one rather than continue the ad hoc pattern | `current-site-audit.md` section 2.4 (60+ distinct aspect ratios observed) | PROPOSED |

## 4. Inspiration register

| Source | Date viewed | Principle borrowed | What is adapted | Why it fits this product |
| --- | --- | --- | --- | --- |
| `iman.academy` (the current live site itself) | 2026-09-23 | The existing deep-purple + green brand pairing; the pill-shaped button language; the four-category, tabbed mobile navigation pattern | Colours adjusted only where they fail the WCAG 2.2 AA floor (`tokens-proposed.md` section 1); heading structure, alt text and the footer's placeholder copy are corrected rather than carried forward (`current-site-audit.md` sections 2.3, 2.6, 5) | This is the owner's own explicit instruction (Clarification Questions v0.1, B1): preserve the visual and navigational investment already made, while fixing what does not work |

No other reference product is cited. This skill's own rule (`SKILL.md` CORE PRINCIPLES 6) requires borrowing a principle from a comparable real-world product with a recorded source, never copying assets or wording; no such external reference was used or needed for this audit/charter pass, since the product's own prior work is the explicit, owner-named baseline.

## 5. Open items

- **U-001** (blocks `design specify`): the navigation-structure conflict between the owner's "preserve current structure" instruction and PRD 7.2's recommended flatter menu (GP-001, `current-site-audit.md` section 4). Needs an owner decision.
- **U-002** (blocks token approval): the accent-green and border/muted-grey WCAG adjustments in `tokens-proposed.md` need the owner's or eng-architect's sign-off before they are DECIDED.
- **U-003** (blocks font decisions): the "hughs" display font's licence and actual current usage are unconfirmed; do not embed it in the rebuild until eng-dependency checks it.
- **U-004** (non-blocking, informational): whether Arabic content exists anywhere on the live site today is UNKNOWN from this audit's 10-page sample; eng-audit's fuller crawl may resolve this and should feed back into the Arabic typography recommendation in `tokens-proposed.md` section 2.
- **U-005** (blocks a performance budget target): no Core Web Vitals number or reference device exists for the current site or the rebuild target; needed before any "materially faster" claim (PRD 30) can be measured.
- **U-006** (non-blocking): dark theme, exact connectivity target, and motion-timing specifics are all UNKNOWN and not yet asked, because none is a gating question for this audit/charter-draft run (per `SKILL.md` "QUESTIONS TO ASK" — only primary users/tasks, platforms, accessibility target and locales gate an audit; these do not).
