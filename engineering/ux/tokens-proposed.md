schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T07:34Z
status: proposed, not approved

# Proposed design tokens: Iman Academy Digital Platform

Derived from `engineering/ux/current-site-audit.md` (the same run, same session). Every token below cites the observed value it came from. This is a proposal for the owner and eng-architect to approve or amend by a D- record before eng-develop encodes it in Tailwind config or shadcn/ui CSS variables; nothing here is DECIDED. Where a value had to be adjusted to clear the WCAG 2.2 AA floor, the adjustment is flagged and the original is kept alongside it, never silently dropped.

## 1. Colour roles

Source: `current-site-audit.md` section 2.2 (44 raw colour literals observed; the table below keeps the ones that repeat across multiple sampled pages and reads as deliberate brand colour, and folds each near-duplicate cluster into one role).

| Role | Proposed value | Observed source | WCAG note |
| --- | --- | --- | --- |
| `primary` | `#470A69` (deep purple) | `rgb(71,10,112)`, 21–24 occurrences across 4 pages sampled, the most-repeated colour on every page checked | 13.86:1 on white — clears AA and AAA for text |
| `primary-foreground` | `#FFFFFF` | White text is used on the purple fills throughout | 13.86:1 against `primary` |
| `secondary` (accent violet) | `#7C1DA9` | 15 occurrences on every page sampled, used for buttons and panel fills distinct from `primary` | 8.06:1 on white — clears AA/AAA |
| `secondary-foreground` | `#FFFFFF` | Same panels | 8.06:1 against `secondary` |
| `accent` (green) | `#0E8A0D` — **adjusted from the observed `#17A210`** | Observed `#17A210` measured 3.38:1 on white, below the 4.5:1 text floor; darkened to the nearest visually-similar hue that clears 4.5:1. **Flag: WCAG adjustment, needs the owner's sign-off** — the observed value may be kept for large-text/decorative use only (it clears the 3:1 large-text/UI floor) | Adjusted value: 4.52:1 on white (PASS). Observed value: 3.38:1 (FAIL for normal text) |
| `accent-foreground` | `#FFFFFF` | — | 4.52:1 against the adjusted `accent` |
| `destructive` | `#a71000` | Observed in the existing 3-D "pressed button" shadow treatment (audit section 2.4); proposed to formalise as the semantic "destructive/danger" role rather than leave it as a one-off shadow tint | 7.73:1 on white — clears AA/AAA |
| `destructive-foreground` | `#FFFFFF` | — | 7.73:1 against `destructive` |
| `background` | `#FFFFFF` | Predominant page background across all 10 sampled pages | — |
| `foreground` (body text) | `#333333` | Observed body-text grey, 3 occurrences, cross-referenced against visible body copy | 12.63:1 on white — clears AA/AAA |
| `muted` | `#F5F3F7` — **new, proposed, not observed as a named token** | Loosely modelled on the observed off-white (`#e9e5e1`) and lavender (`#cfbde2`) section backgrounds, blended toward neutral so it reads as "muted surface" rather than "another brand hue" | To be recomputed once paired with final text colour |
| `muted-foreground` | `#5C5C5C` — **new, proposed** | No observed secondary-text grey cleared 4.5:1 (`#999999` measures 2.85:1 on white, a fail); this is a darkened replacement | 7.0:1 on white — clears AA/AAA |
| `border` | `#D8D3DE` — **adjusted from the observed `#C0C0C0`/`#AAA9AD`** | Both observed greys failed even the 3:1 non-text floor (1.82:1 and 2.34:1); this is a darkened neutral that clears 3:1 for a UI boundary use | 3.1:1 against white — clears the 3:1 non-text floor |
| `ring` (focus) | `#470A69` | Not observed as a distinct focus style on the live site (no dedicated focus-ring colour was found; focus visibility was NOT RUN in the audit) — proposed to reuse `primary`, which already clears 3:1 non-text contrast against white and against likely surface colours | 13.86:1 on white; recompute against dark surfaces once those are finalised |
| `surface-dark` | `#340766` | Observed dark-purple panel background (mobile "Explore" nav panel, footer) | White text on it: 15.35:1 — clears AA/AAA |

**Not carried forward:** `#009A18` and `#4CBB17` (the two other observed greens) and `#7E13C6`/`#741CAF` (near-duplicates of `secondary`) are treated as accidental variance from page-builder drift, not separate roles (audit section 2.2). If the owner wants a second green (e.g. a distinct "success" state separate from `accent`), that is an open decision, not assumed here.

## 2. Typography

Source: `current-site-audit.md` section 2.3.

| Token | Proposed value | Observed source |
| --- | --- | --- |
| `font-sans` (English body/UI) | `"Nunito Sans", ui-sans-serif, system-ui, sans-serif` | Nunito Sans is loaded on every one of the 5 pages checked (9–10 references each) and reads as the actual body typeface in use today |
| `font-serif` (English display/editorial, optional) | `"Baskervville", Georgia, serif` | Observed on 1 of 5 pages checked (support-us); its sitewide reach is UNKNOWN from this sample. Proposed as an optional editorial/quote face, not the default, pending confirmation it is meant to be global |
| `font-display` (decorative, optional) | Carry the existing custom "hughs" face forward **only if its current on-page usage and licence are confirmed** | Observed loaded sitewide via a self-hosted `@font-face` (`Hughs.woff2`), but its applied selector was not isolated in the audit and its licence is UNKNOWN. **Flag: do not ship this font in the rebuild until both are confirmed** — recommend eng-dependency check the licence before eng-develop embeds the file |
| `font-arabic` (recommendation, not yet observed in use) | `"IBM Plex Sans Arabic", "Noto Naskh Arabic", sans-serif` for UI Arabic; keep a dedicated Uthmani-script face (the existing `UthmanicHafs1Ver09.woff2`, licence to be confirmed) reserved specifically for verbatim Qur'anic quotation, never for general Arabic UI text | This is a **recommendation**, not an observed pattern: the audit found the Uthmani font-face declared but could not locate live Arabic text using it (audit section 2.3). Sourced against PRD v0.3 section 8 ("Support Arabic text direction and typography in relevant blocks") and `accessibility-and-i18n.md` section 6 (authoritative/Qur'anic text needs its own script-accurate face, never the general UI face) |

### Type scale (proposed; no scale exists to extract — see audit section 2.3, 30 raw ad hoc sizes with no named roles)

There is no existing type-scale token to preserve; this is a fresh proposal sized against the observed raw values so the rebuild's steps land near sizes the current site actually uses, keeping visual continuity with the owner's stated wish to preserve investment in the current look (Clarification Questions v0.1, B1), while giving every step a name and one line-height.

| Role | Size / line-height | Nearest observed raw value it replaces |
| --- | --- | --- |
| `display` (hero H1) | 40px / 1.15 | Observed hero text used ad hoc sizes up to `5em`/`2.5rem`; 40px is a conservative rebuild default pending the owner's review of actual hero copy length |
| `h1` | 32px / 1.2 | — |
| `h2` | 24px / 1.25 | Observed `2rem` |
| `h3` | 20px / 1.3 | Observed `1.5rem` |
| `h4` | 17px / 1.35 | Observed `1.2rem`/`1.33rem` |
| `body` | 16px / 1.5 | Observed `1rem`/`16px`, the most common base size found |
| `small` / `caption` | 14px / 1.4 | Observed `14px`/`0.9rem` |
| `button` / `nav` | 16px / 1 (single line) | Observed framework default `.x-btn` base, `16px`/`1.6rem` |

**Text-expansion allowance:** 30–40%, per the skill's default limit — relevant because Arabic and English will sit in the same components (PRD v0.3 section 8).

## 3. Spacing scale (proposed; not extractable as a named scale from the source)

The current site's generated CSS shows spacing as raw per-block values (`padding:1.5rem 2rem` was the only padding value repeated more than once in the homepage sample; everything else was one-off). There is no base unit to recover. Proposed, standard 4px-based scale for the rebuild:

`4, 8, 12, 16, 24, 32, 48, 64, 96` px — a conventional geometric-ish progression, chosen because nothing in the observed source constrains it. **Flag: this entire scale is a fresh proposal, not derived from observation**, and should be revisited once eng-develop has real page content to size against.

## 4. Radii

Source: `current-site-audit.md` section 2.4 (exactly 3 distinct values observed).

| Token | Value | Observed source |
| --- | --- | --- |
| `radius-full` / `radius-pill` | `9999px` (CSS "pill") | Observed `border-radius:50px`, 36 occurrences — the site's dominant, deliberate button shape. **Preserve as-is**: this is the owner's stated existing investment (Clarification Questions v0.1, B1), not an "AI pill-button" default to avoid |
| `radius-lg` (cards/panels) | `16px` | Observed `border-radius:16px`, 2 occurrences |
| `radius-sm` | `4px` | Observed `border-radius:0.25em` (≈4px at 16px base), 1 occurrence |

## 5. Shadows

Source: `current-site-audit.md` section 2.4.

| Token | Value | Observed source |
| --- | --- | --- |
| `shadow-card` | `0 4px 30px rgba(0,0,0,0.10)` | Observed verbatim, 2 occurrences — soft card elevation |
| `shadow-offset` (a distinctive "stamped" card shadow) | `10px 10px 0 0 rgba(0,0,0,0.13)` | Observed verbatim, 1 occurrence — a hard, offset shadow used for at least one card style; worth a deliberate decision on whether to keep this idiosyncratic treatment or fold it into `shadow-card` |
| `shadow-button-pressed` (the destructive/CTA button treatment) | `0 0.25em 0 0 var(--destructive), 0 4px 9px rgba(0,0,0,0.75)` | Observed verbatim, 4 occurrences — the 3-D "pressed button" effect on at least one CTA family (audit section 2.4). Proposed to parameterise the first shadow layer on the `destructive` token rather than hard-code `#a71000` a second time |

## 6. Container widths and breakpoints

Source: `current-site-audit.md` section 2.4.

| Token | Value | Observed source |
| --- | --- | --- |
| `container-max` | `1600px` | Observed `.x-container.max{max-width:1600px}` |
| `container-width` | `90vw` (up to the max) | Observed `.x-container.width{width:90%}` |
| Breakpoint `sm` | `480px` | Observed `@media` queries |
| Breakpoint `md` | `768px` | Nearest clean round number to the observed `767px`/`766.98px` tier boundary |
| Breakpoint `lg` | `980px` | Nearest clean round number to the observed `978px`/`978.98px`/`979px` tier boundary |
| Breakpoint `xl` | `1200px` | Observed `@media` queries |

**Flag:** these do not match Tailwind's stock breakpoints (`640/768/1024/1280`) except `md`. eng-architect should decide deliberately whether the rebuild's Tailwind config is retuned to match the site's existing responsive behaviour (continuity with today's layout) or standardised to Tailwind defaults (less custom config, but every existing layout "breaks" at different widths than today) — this is a real trade-off, not a default to assume silently.

## 7. Mapping to shadcn/ui CSS variables (names only, no values re-stated)

shadcn/ui's default variable set is `background`, `foreground`, `card`, `card-foreground`, `popover`, `popover-foreground`, `primary`, `primary-foreground`, `secondary`, `secondary-foreground`, `muted`, `muted-foreground`, `accent`, `accent-foreground`, `destructive`, `destructive-foreground`, `border`, `input`, `ring`, `radius`. Proposed mapping, at the name level only (values are in sections 1 and 4 above):

- `background`, `foreground` → as in section 1.
- `primary`, `primary-foreground` → the deep purple role.
- `secondary`, `secondary-foreground` → the bright-violet role.
- `accent`, `accent-foreground` → the WCAG-adjusted green role.
- `destructive`, `destructive-foreground` → the red role (also feeds `shadow-button-pressed`).
- `muted`, `muted-foreground` → the new neutral-surface role (section 1; not observed, proposed).
- `card`, `card-foreground` → proposed to equal `background`/`foreground` unless eng-uiux's later `implement` pass finds a reason for a separate card surface tone.
- `popover`, `popover-foreground` → proposed to equal `card`/`card-foreground` pending a specific popover/menu design.
- `border`, `input` → the adjusted neutral border role (section 1).
- `ring` → `primary`, as in section 1.
- `radius` → `radius-lg` (section 4) as the shadcn base variable; the pill (`radius-full`) and small (`radius-sm`) values are additional tokens layered on top, since shadcn's own variable is singular.

This is names only, per the brief's scope; actual Tailwind config / `globals.css` variable values are eng-develop's and eng-architect's to write once this token set is approved.

## 8. Open flags requiring the owner's or eng-architect's decision

1. **Accent green adjustment** (section 1): the observed brand green fails text contrast; the darkened replacement needs sign-off, or a decision to keep the original for large-text/decorative use only.
2. **Border/muted grey adjustment** (section 1): both observed greys failed even the non-text 3:1 floor; entirely new neutral values are proposed.
3. **"hughs" display font**: licence and actual on-page usage unconfirmed; do not ship until checked (eng-dependency).
4. **Arabic type pairing**: a recommendation only, no observed Arabic UI text was found to validate against (audit section 2.3).
5. **Breakpoint strategy**: keep the site's existing five-tier breakpoints (continuity) or move to Tailwind defaults (simplicity) — a real trade-off for eng-architect.
6. **Spacing scale**: entirely proposed, not derived; revisit once real content exists.
