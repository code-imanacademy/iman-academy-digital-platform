# Verification report: F-020 media library and the import's images, on staging

```
schema: 1
version: 1
status: proposed anchor 522a08e 2026-10-01
based-on: DECISIONS D-086 (proposed), A-048; REQUIREMENTS engineering/requirements/m0-m1.md (R-080, AC-024)
refs: F-020, F-032, F-005, F-031, R-080, R-045, AC-024, AC-042, D-022, D-047, D-050, D-071, D-086, A-048, U-083
supersedes: none
```

## 1. Run

Candidate 522a08e (fd74262 and its map commit), pushed to origin/dev-ahmed, deployed to staging on the dev-ahmed PC by the release runbook (1 new migration, 20261001_052734_media_library). Before the deploy the migration was run up, down and up on a copy of `iadp_staging` (`iadp_scratch_f020`, dropped afterwards): the generated down() failed on five foreign keys that `DROP TABLE media CASCADE` had already removed, and was corrected to drop them IF EXISTS. Local checks: lint, typecheck, format and 412 of 412 tests, including the integration tests of tests/int/media.int.test.ts and tests/int/wp-import.int.test.ts; the publish-refusal tests were shown to fail with the check switched off. Independent review (fresh context): approve with findings; both fixed in fd74262 (an item uses images of its own site only, checked on the server; only the import may write media with no signed-in person).

Verification by a fresh-context verifier, read-only, against the running staging system. The import package's `content.json`, `images` folder and the inventory were mounted read-only into a one-off container for the import, and nothing of them was copied. Output carries ids, counts and file names only.

## 2. Results

| # | Check | Result |
| --- | --- | --- |
| 1 | Migration and health | 20261001_052734_media_library ran; app `iadp-app:522a08e`, worker `iadp-migrate:522a08e`; `/` and `/admin` 200 on 127.0.0.1 and 192.168.1.200. PASS |
| 2 | The import's images | 1,200 of 1,200 media records, 1,200 of 1,200 "not checked yet", 0 with a consent reference, 1,200 of 1,200 with a legacy key; 1,200 files on the `iadp-media` volume. Package: 1,257 files = 1,200 imported (857 jpg, 145 jpeg, 195 png, 3 webp) + 15 SVG refused + 42 not images (14 mp4, 26 font files, 1 pdf, 1 zip). No HEIC is in the package. 0 failed. PASS |
| 3 | Images in the drafts | Pages: 60 of 69 imported pages use at least one Image or Gallery block (884 image and 10 gallery rows). Stories: 36 of 37 have a featured image, 3 of 37 also have images in their body (48 image rows). 511 image references placed, 0 missing. All 69 of 69 pages and 37 of 37 stories are still drafts (the blocks are in the draft version tables). Re-run outcome: 60 pages and 36 stories updated, 9 pages and 1 story unchanged, 0 left as edited. PASS |
| 4 | The public cannot read them | `GET /api/media` gives totalDocs 0. `GET /api/media/file/22.jpg` (a real row and a real 2.3 MB file) gives 403 with a JSON error body and no image bytes; a made-up file name gives the same 403, so the refusal is the access rule, not a missing file. PASS |
| 5 | A-048 redirects | `/1078-2/`, `/14-year-old-imanian-enters-a-motorsport-2025-2-2/` and `/leading-with-purposemy-leaderrise-2025-experience-2/` answer 301 in one hop to the stories of posts 1078, 5149 and 5247, as the inventory rows say. Redirect table: 3 created, 109 unchanged, 0 failed. PASS (the targets answer 404 while they are drafts) |

Overall: VERIFIED for what is built.

## 3. What this does not cover

- AC-024 on staging through the workflow panel in a browser: covered by the integration tests only (refusal naming the image, for pages and stories, scheduled steps included). The browser check runs with the content review.
- R-080's CDN and image optimisation: not built. Originals are served unresized until F-006 (D-086).
- A `HEAD` request for a media file answers 404 from Next rather than 403; `GET` is the method that serves files. Observation only.
- The imported images show on the public site only after a person answers "Shows a student" for each (1,200 to check) and records consent for student images. A page that uses an unchecked image cannot be published. This is the intended stop (D-047, D-086, U-083).

## 4. Smaller WebP copies (D-087), candidate df2eaed

Candidates 9af9bfd and df2eaed (the first Linux build of 9af9bfd failed: the Linux libvips package has no LICENSE file, so the image now carries its README and the GNU texts), pushed to origin/dev-ahmed, deployed by the runbook (1 new migration, 20261001_061312_media_sizes). Local checks: 418 of 418 tests; the test of a sideways phone photo was shown to fail without the straightening step. Independent review: approve with findings, all three addressed (photos straightened before sizing, a file-name check in the sizes script, and the runtime image proved to load sharp). `pnpm media:sizes` then made the copies of the images already stored: 882 of 1,200 got copies, 318 were too narrow (under 400 px) for any, 0 failed, in 4 minutes 16 seconds. A second run made 0.

Fresh-context verifier: FAILED on two figures of the claim as written, both errors in the claim, not the system. Corrected with the verifier's own figures:

| # | Check | Result |
| --- | --- | --- |
| 1 | Commits and pin | HEAD df2eaed equals origin/dev-ahmed, tree clean, `"sharp": "0.35.4"`. PASS |
| 2 | Deploy and health | app iadp-app:df2eaed, worker iadp-migrate:df2eaed, migration ran, `/` and `/admin` 200. PASS |
| 3 | sharp in the runtime image | encodes WebP; /app/third-party holds GPL-3.0.txt, LGPL-3.0.txt, libvips-NOTICE.md, libvips-README.md, libvips-versions.json. PASS |
| 4 | The copies | 882 of 1,200 images have copies (792 of them wide enough for the 800 px copy, 90 only the 400 px one); 318 of 1,200 have none, all narrower than 400 px. 0 copies wider than their original; 0 copies not WebP. 3,886 files on the volume, every file named in the table present and none extra (3,890 names, 3,886 distinct, because one original is stored as two records). Average original 421 KB over all 1,200 (618 KB over the 792 with an 800 px copy), against 61 KB for that copy. PASS on the corrected figures. The claim's "882 with an 800 px copy" and "618 KB average" were wrong, as above. |
| 5 | Access | an 800 px copy of an unchecked image and its original both answer 403 with a JSON body; 1,200 of 1,200 still "not checked yet". PASS |

## 5. Pages publish while their images wait (D-089), candidate 7917777

The owner chose to publish pages before their images are checked (D-089). Section 3's line "AC-024 ... refusal naming the image" no longer describes the behaviour: content publishes and each image not ready is kept off the public site until it is. Local checks: 418 of 418 tests, including tests/int/media.int.test.ts: an unchecked image is left out of a published story and appears once a publisher answers, with no new publishing step; a checked image without alternative text stays out until it has some; the shipped publisher role alone may answer and record consent; an empty text written past the save hooks still keeps an image private (shown to fail without the fix). Independent review: approve with findings, all fixed. Staging check (self, not fresh-context): deployed with no migration; `/`, `/admin` and `/api/media` 200; public `totalDocs` 0 of 1,200; 0 rows with an empty alt text or consent reference. The workflow panel's message was not checked in a browser; it is checked with the content review.

Fresh-context verifier (2026-10-03): VERIFIED, every figure reproduced.

| # | Check | Result |
| --- | --- | --- |
| 1 | Commit and scope | 3bee8f6 on origin/dev-ahmed, tree clean; exactly the 15 files claimed (220 insertions, 154 deletions). PASS |
| 2 | Tests | 418 of 418 (33 of 33 files). The four behaviours each have a test in tests/int/media.int.test.ts (lines 168, 275, 296, 483). The public read filter is server-side: `PUBLIC_MEDIA` in src/modules/cms/media.ts, applied by the Media collection's read access. PASS |
| 3 | Staging image | app iadp-app:7917777, worker iadp-migrate:7917777, no migration run. PASS |
| 4 | Health | `/`, `/admin`, `/api/media` 200. PASS |
| 5 | Public media | public `totalDocs` 0 against 1,200 rows. PASS |
| 6 | Empty texts | 0 of 1,200 rows with an empty alt text, 0 with an empty consent reference. PASS |

Finding, not in the candidate: this PC's git-ignored `.env` had `LOG_LEVEL=debu`, which the environment schema rejects, so a plain `pnpm test` failed 14 files; the verifier reran with the value overridden. The `.env` line was corrected to `debug` the same day. Not checked here: the workflow panel's message in a browser, which waits for the content review.
