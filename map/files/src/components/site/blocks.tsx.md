---
path: "src/components/site/blocks.tsx"
group: "Application"
tags: [area/application, ext/tsx]
bytes: 13221
lines: 376
commits: 10
first_commit: 2026-09-24
last_commit: "2026-10-06 07b70e9"
---
# blocks.tsx

`src/components/site/blocks.tsx` in **Application**. [Open the file](../../../../../src/components/site/blocks.tsx).

## Screens and workflows

Screens: [[screens/Home (SCR-001)|Home]], [[screens/Standard content page (SCR-002)|Standard content page]], [[screens/Admissions information page (SCR-003)|Admissions information page]], [[screens/Programme page (SCR-004)|Programme page]], [[screens/Student Life pathway page (SCR-005)|Student Life pathway page]], [[screens/Section landing page (SCR-006)|Section landing page]], [[screens/Support Us landing (SCR-007)|Support Us landing]], [[screens/Support option page (SCR-008)|Support option page]], [[screens/News and stories index (SCR-009)|News and stories index]], [[screens/Story collection page (SCR-010)|Story collection page]], [[screens/Story article (SCR-011)|Story article]], [[screens/Events listing (SCR-012)|Events listing]], [[screens/Event detail (SCR-013)|Event detail]], [[screens/Publications catalogue (SCR-015)|Publications catalogue]], [[screens/Publication detail (SCR-016)|Publication detail]], [[screens/People listing (SCR-019)|People listing]], [[screens/Person profile (SCR-020)|Person profile]], [[screens/Documents and downloads (SCR-021)|Documents and downloads]], [[screens/Enquiry and orientation registration (SCR-039)|Enquiry and orientation registration]], [[screens/Trust content page (SCR-041)|Trust content page]], [[screens/Content list (SCR-048)|Content list]], [[screens/Content editor (SCR-049)|Content editor]]

## Links to

- [[files/src/components/site/documents.tsx.md|src/components/site/documents.tsx]] (import, line 21)
- [[files/src/components/site/EnquiryForm.tsx.md|src/components/site/EnquiryForm.tsx]] (import, line 19)
- [[files/src/components/site/events.tsx.md|src/components/site/events.tsx]] (import, line 22)
- [[files/src/components/site/media.tsx.md|src/components/site/media.tsx]] (import, line 20)
- [[files/src/components/site/people.tsx.md|src/components/site/people.tsx]] (import, line 24)
- [[files/src/components/site/programmes.tsx.md|src/components/site/programmes.tsx]] (import, line 25)
- [[files/src/components/site/publications.tsx.md|src/components/site/publications.tsx]] (import, line 23)
- [[files/src/components/site/SiteChrome.tsx.md|src/components/site/SiteChrome.tsx]] (import, line 26)
- [[files/src/components/site/stories.tsx.md|src/components/site/stories.tsx]] (import, line 27)
- [[files/src/modules/cms/blocks.ts.md|src/modules/cms/blocks.ts]] (import, line 9)
- [[files/src/modules/cms/documents.ts.md|src/modules/cms/documents.ts]] (import, line 12)
- [[files/src/modules/cms/events.ts.md|src/modules/cms/events.ts]] (import, line 13)
- [[files/src/modules/cms/form-guard.ts.md|src/modules/cms/form-guard.ts]] (import, line 10)
- [[files/src/modules/cms/forms.ts.md|src/modules/cms/forms.ts]] (import, line 11)
- [[files/src/modules/cms/people.ts.md|src/modules/cms/people.ts]] (import, line 15)
- [[files/src/modules/cms/programmes.ts.md|src/modules/cms/programmes.ts]] (import, line 16)
- [[files/src/modules/cms/publications.ts.md|src/modules/cms/publications.ts]] (import, line 14)
- [[files/src/modules/cms/stories.ts.md|src/modules/cms/stories.ts]] (import, line 17)
- [[files/src/modules/system/env.ts.md|src/modules/system/env.ts]] (import, line 18)

## Linked from

- [[files/engineering/reports/verification-2026-09-26.md.md|engineering/reports/verification-2026-09-26.md]] (mention, line 394)
- [[files/src/app/(frontend)/[[...slug]]/page.tsx.md|src/app/(frontend)/[[...slug]]/page.tsx]] (import, line 10)
- [[files/src/app/(frontend)/en/news-and-stories/events/[slug]/page.tsx.md|src/app/(frontend)/en/news-and-stories/events/[slug]/page.tsx]] (import, line 8)
- [[files/src/app/(frontend)/en/news-and-stories/publications/[slug]/page.tsx.md|src/app/(frontend)/en/news-and-stories/publications/[slug]/page.tsx]] (import, line 8)
- [[files/src/app/(frontend)/en/news-and-stories/stories/[slug]/page.tsx.md|src/app/(frontend)/en/news-and-stories/stories/[slug]/page.tsx]] (import, line 7)
- [[files/src/components/site/arabic.test.tsx.md|src/components/site/arabic.test.tsx]] (import, line 11)
- [[files/src/components/site/media.test.tsx.md|src/components/site/media.test.tsx]] (import, line 10)
- [[files/src/components/site/site.test.tsx.md|src/components/site/site.test.tsx]] (import, line 12)
- [[files/src/components/site/stories.test.tsx.md|src/components/site/stories.test.tsx]] (import, line 16)
- [[files/src/components/site/StoryListing.tsx.md|src/components/site/StoryListing.tsx]] (import, line 17)

## Packages imported

- [[packages/@payloadcms__richtext-lexical|@payloadcms/richtext-lexical]]
- [[packages/lucide-react|lucide-react]]

## Changes

- 2026-10-06 [[changes/2026-10|07b70e9]] feat(m1): F-019 Arabic beside English: lang="ar", right to left, in the Arabic face (A-057; AC-023) (+43 -1)
- 2026-10-06 [[changes/2026-10|978435d]] feat(m1): F-017 publications catalogue: title, authors, edition and ISBN, no sale in Milestone 1 (A-056; AC-021) (+22 -1)
- 2026-10-06 [[changes/2026-10|0c56ca3]] feat(m1): F-013 events: upcoming until they end, then kept at their address (A-055; AC-017) (+24 -1)
- 2026-10-06 [[changes/2026-10|39b8141]] feat(m1): F-018 documents and downloads: a stable address that serves the current version (A-054; AC-022) (+22 -1)
- 2026-10-06 [[changes/2026-10|4aea09e]] feat(m1): F-011 programmes and F-014 people profiles (A-052, A-053; AC-015, AC-018) (+40 -1)
- 2026-10-05 [[changes/2026-10|912c00c]] feat(m1): F-028 slice 1, enquiry and contact forms (D-092, A-050; AC-038, AC-039) (+47 -1)
- 2026-10-01 [[changes/2026-10|02eced9]] feat(m1): F-020 smaller WebP copies of every image, with sharp (D-087) (+6 -2)
- 2026-10-01 [[changes/2026-10|fd74262]] feat(m1): F-020 the media library, and the import's images (D-086; AC-024; F-032) (+40 -1)
- 2026-09-28 [[changes/2026-09|a23f1ee]] feat(m1): news and stories (F-012; R-072, SCR-009, SCR-010, SCR-011; D-082) (+19 -1)
- 2026-09-24 [[changes/2026-09|a148fab]] feat(m1): editorial workflow, block pages and design tokens (F-024, F-010, F-008; slice S1 parts 3 and 4) (+122 -0)
