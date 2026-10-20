---
path: "src/app/(frontend)/[[...slug]]/page.tsx"
group: "Application"
tags: [area/application, ext/tsx]
bytes: 7755
lines: 185
commits: 13
first_commit: 2026-09-24
last_commit: "2026-10-20 0ee27e2"
---
# page.tsx

`src/app/(frontend)/[[...slug]]/page.tsx` in **Application**. [Open the file](../../../../../../src/app/(frontend)/[[...slug]]/page.tsx).

## Screens and workflows

Screens: [[screens/Home (SCR-001)|Home]], [[screens/Standard content page (SCR-002)|Standard content page]], [[screens/Admissions information page (SCR-003)|Admissions information page]], [[screens/Programme page (SCR-004)|Programme page]], [[screens/Student Life pathway page (SCR-005)|Student Life pathway page]], [[screens/Section landing page (SCR-006)|Section landing page]], [[screens/Support Us landing (SCR-007)|Support Us landing]], [[screens/Support option page (SCR-008)|Support option page]], [[screens/Story collection page (SCR-010)|Story collection page]], [[screens/Site search results (no workflow yet) (SCR-024)|Site search results (no workflow yet)]], [[screens/Trust content page (SCR-041)|Trust content page]], [[screens/Content list (SCR-048)|Content list]], [[screens/Content editor (SCR-049)|Content editor]]

## Links to

- [[files/src/components/site/blocks.tsx.md|src/components/site/blocks.tsx]] (import, line 12)
- [[files/src/components/site/DraftPreview.tsx.md|src/components/site/DraftPreview.tsx]] (import, line 13)
- [[files/src/components/site/JsonLd.tsx.md|src/components/site/JsonLd.tsx]] (import, line 14)
- [[files/src/components/site/programmes.tsx.md|src/components/site/programmes.tsx]] (import, line 15)
- [[files/src/components/site/SiteChrome.tsx.md|src/components/site/SiteChrome.tsx]] (import, line 16)
- [[files/src/modules/cms/documents.ts.md|src/modules/cms/documents.ts]] (import, line 29)
- [[files/src/modules/cms/events.ts.md|src/modules/cms/events.ts]] (import, line 30)
- [[files/src/modules/cms/operations-link.ts.md|src/modules/cms/operations-link.ts]] (import, line 28)
- [[files/src/modules/cms/people.ts.md|src/modules/cms/people.ts]] (import, line 32)
- [[files/src/modules/cms/preview.ts.md|src/modules/cms/preview.ts]] (import, line 34)
- [[files/src/modules/cms/programmes.ts.md|src/modules/cms/programmes.ts]] (import, line 35)
- [[files/src/modules/cms/publications.ts.md|src/modules/cms/publications.ts]] (import, line 31)
- [[files/src/modules/cms/search.ts.md|src/modules/cms/search.ts]] (import, line 36)
- [[files/src/modules/cms/site-settings.ts.md|src/modules/cms/site-settings.ts]] (import, line 38)
- [[files/src/modules/cms/site.ts.md|src/modules/cms/site.ts]] (import, line 37)
- [[files/src/modules/cms/stories.ts.md|src/modules/cms/stories.ts]] (import, line 39)
- [[files/src/modules/cms/testimonials.ts.md|src/modules/cms/testimonials.ts]] (import, line 33)
- [[files/src/modules/system/env.ts.md|src/modules/system/env.ts]] (import, line 40)

## Linked from

- [[files/README.md.md|README.md]] (link, line 12)

## Packages imported

- [[packages/@payload-config|@payload-config]]
- [[packages/next|next]]
- [[packages/payload|payload]]

## Changes

- 2026-10-20 [[changes/2026-10|0ee27e2]] feat(m1): site search, the Trust site tree, legal page drafts and development-only image assumptions (F-029, F-037, F-035, A-062 to A-066) (+16 -7)
- 2026-10-15 [[changes/2026-10|01e2362]] feat(m1): staff draft preview: staff whose roles cover a site see its draft pages at their public addresses (A-060) (+26 -17)
- 2026-10-15 [[changes/2026-10|5653ccc]] feat(m1): F-015 testimonials with consent state: published only with consent recorded (D-094, A-059; AC-019) (+3 -1)
- 2026-10-06 [[changes/2026-10|978435d]] feat(m1): F-017 publications catalogue: title, authors, edition and ISBN, no sale in Milestone 1 (A-056; AC-021) (+3 -1)
- 2026-10-06 [[changes/2026-10|0c56ca3]] feat(m1): F-013 events: upcoming until they end, then kept at their address (A-055; AC-017) (+16 -14)
- 2026-10-06 [[changes/2026-10|39b8141]] feat(m1): F-018 documents and downloads: a stable address that serves the current version (A-054; AC-022) (+9 -4)
- 2026-10-06 [[changes/2026-10|4aea09e]] feat(m1): F-011 programmes and F-014 people profiles (A-052, A-053; AC-015, AC-018) (+13 -4)
- 2026-10-06 [[changes/2026-10|9070faf]] feat(m1): F-033 the operations application link in the footer, from configuration (A-051; AC-045) (+15 -6)
- 2026-10-03 [[changes/2026-10|8652c60]] fix(m1): F-030 review findings: a 404 carries no canonical; site-scoped check (+4 -0)
- 2026-10-03 [[changes/2026-10|b6bf72d]] feat(m1): F-030 slice 1, search engines: canonical, previews, structured data, sitemap (A-049) (+51 -6)
- and 3 earlier changes
