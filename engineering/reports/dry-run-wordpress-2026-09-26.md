schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-26T14:55Z
status: observed, anchor import package 2026-09-24 (sha256 7154d0cc...1694) and the working tree of dev-ahmed after a0296dd
supersedes: none

# Dry run of the WordPress import, slice A (F-032, D-073)

What the reader of slice A makes of the cleaned import package (D-068), run with `pnpm wp:dry-run` on the dev-ahmed PC. It wrote nothing to any database. The full report (WordPress ids, outcome codes and file paths, no titles or page text) is kept beside the package, outside the repository, in `C:\IADP-import\reports\`. This file carries counts and WordPress ids only (migration-plan.md section 7.1).

## Coverage, N of M

| Measure | Count | Denominator source |
| --- | --- | --- |
| Pages read | 72 of 72 | migration-plan.md 7.9 |
| Posts read | 28 of 28 | migration-plan.md 7.9 |
| Old events read (become news items, D-070) | 9 of 9 | D-070 |
| Attachments whose file is in the package | 862 of 863 | D-068 manifest |
| Image references that resolve to a registered attachment | 419 of 419 distinct | this run |
| Image references not in the package | 0 | this run |
| Unregistered upload files a page uses (imported under D-071) | 0 of 894 | audit-wordpress-export-2026-09-24 section 6 |
| Gallery files and slider files carried for D-066 and D-071 | 70 and 325 | the package |

Builders of the 109 items: Cornerstone 69, Fusion 21, standard editor 6, no body 13. Targets: 72 pages, 37 stories (28 posts and 9 events). Ten pages belong to content types not built yet and import as draft pages marked for restructuring (D-073): programme 4, gallery 2, people 1, testimonials 1, publications 1, events listing 1.

## Outcomes, of 109

| Outcome | Items |
| --- | --- |
| clean: every construct mapped | 75 |
| needs restructuring: a person looks first | 20 |
| empty: no content of its own | 14 |

A scan of every block the reader produced, 109 of 109 items: 0 inline styles, 0 class attributes, 0 builder shortcodes, 0 undecoded entities. One item (5275) keeps the literal placeholder text "TITLE WILL GO HERE" in angle brackets as plain text, flagged as demo text.

## Findings

| Flag | Items | WordPress ids | Next |
| --- | --- | --- | --- |
| Instagram reel embeds, not playable on the new site | 7 | 3898, 4186, 4423, 4731, 4735, 5241, 5252 | U-103 |
| Video element with no source set | 4 | 3705, 3731, 3735, 3746 (the four programme pages) | restructured by hand; the video, if any, is supplied again |
| Raw HTML element (text kept through the allow-list, layout lost) | 4 | 3386, 3603, 3778, 5232 | restructured by hand |
| Map embed | 1 | 2981 | the contact page's map, rebuilt as a component |
| Image by dynamic placeholder | 1 | 309 (the home page) | rebuilt with the home page |
| Iframe that is not a video | 1 | 3386 | restructured by hand |
| Image frame with no image | 1 | 1078 | restructured by hand |
| Unfilled placeholder text | 1 | 5275 | content review |
| Button with no link | 1 | 3386 | content review |
| Nested list flattened into its parent | 1 | 4528 | content review |
| Empty: old pages, live text from a shared layout | 8 | 2440, 2444, 2471, 2473, 2476, 2478, 2480, 2490 | U-104 |
| Empty: old events with no description | 5 | 2195, 2198, 2206, 2228, 2236 | imported as dated news items with title only (D-070), ASSUMED |
| Empty: post with an empty Cornerstone record | 1 | 2209 | content review; the live page shows 0 words too (url-inventory.csv) |

The theme demo text the site audit saw on the home page (audit-2026-09-23 section 5.4) is in the theme's footer record, which the import does not read, so no page carries it. One element hidden at every screen size was skipped, and 26 copies of content shown only at other screen sizes were not imported twice.

refs: F-032, D-066, D-068, D-070, D-071, D-073, U-103, U-104, migration-plan.md sections 7.1, 7.5 and 7.9
