schema: 1
version: 2
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:54Z
revised: 2026-09-23T10:35Z (re-review corrections, reports/review-delivery-2026-09-23-2.md)
status: proposed
based-on: infrastructure.md@2 and environments.md@2 (proposed, this run), migration-plan.md@2 (section 12), telemetry.md@2 (TS-001, TS-003, TS-014, Q-T4), architecture.md@2 (sections 9, 10, 12, 13), decisions-architecture.md (D-017, D-026, D-027, D-034, D-041 proposed; D-045 DECIDED; D-046, D-047, D-049 proposed), decisions.md (D-042, D-043, D-044 DECIDED), reports/review-delivery-2026-09-23.md, requirements/cross-cutting.md@1 (R-021, R-029, R-041, R-053, R-299, AC-188), requirements/m0-m1.md@1 (R-062, R-063, R-096, AC-003, AC-005, AC-048, AC-049), features/m1-platform-and-cutover.md@1 (F-036), open-questions/m0-m1.md@1 (U-002, U-003, U-004, U-011, U-012, U-021), .claude/rules/wordpress-migration.md
writer: eng-devsecops

# Release runbook (RELEASE_RUNBOOK): the platform application, Milestone 1

```
RELEASE_RUNBOOK  iadp-platform  version 2   status: proposed
based on: INFRASTRUCTURE_SPEC@2, ENVIRONMENT_SPEC@2, MIGRATION_PLAN@2 (migration-plan.md), TELEMETRY_SPEC@2 (telemetry.md)
target now: E0 on each developer PC (procedures N1 to N3)
target later: E1 staging, E3 production and the restore target (procedures 1 to 7)
rollback mechanism: 1 redeploy the previous digest (the default); 4 restore from backup (data loss or a failed migration)
```

This runbook has two parts, because of the owner's decision D-043: there is no staging host, no production host and no central VPS yet.

- **Procedures that apply now** (N1 to N3): pushing through the local CI, bringing work into `main` by pull request, and the rule for bypassing the local CI. These run today, with real commands.
- **Procedures for later** (1 to 7): release, rollback, the migration step, backup and restore, incident response, emergency maintenance and the cutover from WordPress. Nothing here has been run, because no environment exists. Every procedure is prepared and none is applied (section 11).

The later procedures must be usable by the designated administrator, who may not be a developer (R-029). So every term is defined in the glossary below, every step names who does it, and every command is shown as a placeholder of the form `[CMD-NAME]`. **The placeholder commands do not exist yet.** They are written in Milestone 0 (F-003) into the deploy script under `deploy/`, and each placeholder is then replaced by the exact command. Until that is done, the later procedures cannot be run by anyone, and a rehearsal that cannot run is recorded as NOT RUN.

## Changes in version 2

| Key | How it is addressed |
| --- | --- |
| RF-A1 | 4A dumps the database under the backup role (D-045), never the read-only role |
| RF-A5 | 4A: the production host's backup credential can add snapshots but not delete them; pruning runs elsewhere and only after the owner sets a retention |
| RF-A6 | 4B runs on the restore target with its own read credential, adds a staff sign-in with a second factor after the restore, and 4C adds the total-host-loss procedure |
| RF-A7 | Production data never goes to staging; 4B and 4C run on the restore target only (D-044) |
| RF-A8 | Procedure 5, step 3b: emergency sign-out is the audited application actions of D-046; no secret rotation, no direct database edit; if the application is down, stop `web` and `worker` |
| RF-A11 | 4A: retention is UNKNOWN and proposed (DS-15); nothing is pruned until the owner decides |
| RF-A12 | 1B step 3: the pre-release backup is verified by per-table row counts and checksums against the source |
| RF-A13 | Procedure 2, path B: the export of writes made after the backup, and the switch of `web` and `worker` to the restored database, are written out |
| RF-A14 | N2: GitHub merges run no hooks; the map on `main` is the developer branch's map, which is expected; a map-only conflict is resolved locally |
| RF-A15 | Every number without an owner source is marked "(proposed)", or cites telemetry.md Q-T4 |
| RF-A16 | A glossary; "the owner or the designated administrator" where a step can be delegated, with the A3 approval kept by the owner; placeholder commands marked plainly as not yet written |
| RF-A17 | 1B step 8 and step 10: the release tag and the committed release record; the weekly scan reads the digest from that record |
| RF-A21 | Procedure 5: every production action depends on the owner alone today; a stand-in is DS-16 |
| RF-A23 | Header updated: migration-plan.md and telemetry.md exist and are cited |
| RF-B7 | 4B no longer restores production data into staging |
| RF-B10 | Section 9: thresholds and abort criteria cite telemetry.md Q-T4, are proposed, and are not in force until the owner accepts them |

## Glossary

| Term | Meaning |
| --- | --- |
| A0 | a read-only step: it only looks, and changes nothing |
| A3 | an outward step: it changes a live system, deploys, restores, deletes or grants access. The owner approves each occasion, naming the action, the environment, the image digest and the way back |
| Abort criteria | the conditions that mean "stop and roll back now" (section 9) |
| Backup role | the database identity used only by the backup job. It can read every table, secret columns included, and cannot change anything (D-045) |
| Bypass | skipping the local CI with `git push --no-verify`. Allowed only with the owner's explicit approval (N3) |
| Container | one running part of the application on a host: `proxy`, `web`, `worker`, `migrate`, `db` or `backup` |
| Designated administrator | the person the owner names to run releases, rollbacks and restores from this document (today the owner, Clarification A3). The owner still gives every A3 approval |
| Digest | the unique fingerprint of one built image, a long string starting `sha256:`. Releases and rollbacks always name a digest, never a version word, because a digest cannot be changed afterwards |
| DNS | the internet's address book: it tells visitors' browsers which server answers for iman.academy. Changing it is how the cutover and a host rebuild take effect |
| E0, E1, E3 | environment classes: E0 a developer PC, E1 staging, E3 production. The restore target is handled as E3 because it holds production data |
| Grant tests | automated tests that prove each database role can do only what it should (for example, the application cannot rewrite the audit log) |
| Health endpoint | a page of the application that answers "healthy" when it can serve and reach its database |
| Image | the packaged application, built once and run in every environment |
| Local CI | the checks that run on a developer PC before a push (`node tools/ci/local-ci.mjs`) |
| Maintenance page | a static page the proxy shows while the application is stopped on purpose |
| Migration | a change to the database structure, run by the `migrate` container before new code serves traffic |
| Migration head | the name of the last migration applied; it shows which database structure is in place |
| Owner role | the database identity that owns the tables. Only migrations and restores use it |
| OWNER-ONLY | a step the owner does personally; it cannot be delegated |
| Password manager | the Academy's password manager, controlled by the owner, holding the master copy of every production secret |
| Project map | the generated map of the repository in `map/`, committed and rebuilt after every commit and merge (D-042) |
| Proxy | the front door of each host: it holds the certificates, redirects to HTTPS and passes requests to `web` |
| Pull request | the GitHub page through which a developer branch is merged into `main` |
| Release record | a small committed file per production release naming the digest, commit, migration head, backup snapshot id and approval |
| restic | the backup program that encrypts, uploads and checks each snapshot |
| Restore target | a separate, locked-down, temporary instance used only to rehearse restoring a production backup, destroyed afterwards (D-044) |
| Rollback | going back to the previous working state (procedure 2) |
| RTO, RPO | recovery targets: RTO is how long a restore may take; RPO is how much recent work may be lost. Both are UNKNOWN until the owner sets them (U-011) |
| S1, S2, S3 | incident severities, most to least serious (procedure 5) |
| Second factor | the extra sign-in check after the password, such as a code from an authenticator app |
| Snapshot | one backup, identified by a snapshot id |
| Staging | the rehearsal copy of the platform, holding only public and synthetic data |
| Sync | the sync-dev skill, which merges `dev-ahmed` and `dev-azim` into each other and pushes both |
| TTL | how long other computers remember a DNS answer; lowered before the cutover so a switch takes effect quickly |
| `web`, `worker` | the two running roles of the application: `web` serves pages and the admin panel; `worker` runs background jobs |

## Procedures that apply now

### N1. Pushing work from a developer PC

Who: either developer, on their own PC.

1. Once per clone: `node tools/project-map/setup.mjs` (the sync-dev skill also runs it). It turns on the hooks in `.githooks/` and the merge rule for `map/`.
2. Commit as usual. After each commit the hook adds a map-only commit, "chore(map): update the project map". That is expected.
3. To see what the local CI checks: `node tools/ci/local-ci.mjs --list`.
4. Push (directly, or through the sync-dev skill, which pushes both developer branches). The pre-push hook runs `node tools/ci/local-ci.mjs`: the project map tests, the map freshness check, the secret scan of the commits being pushed (gitleaks when installed, a built-in pattern check otherwise) and, from Milestone 0, the application checks against the local database.
5. If a stage fails, the push is refused. Read the stage's message, fix the cause, commit, and push again. A secret-scan finding names a file and line; never paste the value anywhere. If a real secret was committed, tell the owner: the secret is treated as leaked and replaced, whether or not the push went out.

### N2. Bringing work into `main`

Who: the developer who opens the pull request; the owner merges. The rule is procedural until the GitHub plan allows protection (D-043).

1. Sync first (the sync-dev skill), so the branch carries both developers' work and a fresh map.
2. Open a pull request from `dev-ahmed` or `dev-azim` into `main`. Name in its description any change to `.github/`, `Dockerfile`, `deploy/`, the migrations folder, `.claude/`, `.githooks/`, `.gitattributes`, `tools/` or `.gitignore`.
3. Review. A pull request opened by Ahmed Azim is reviewed by the owner. A pull request opened by the owner is reviewed by Ahmed Azim, and the review is recorded on the pull request before the owner merges.
4. If GitHub reports a conflict only in `map/`: do not use the web conflict editor. On a PC, merge `origin/main` into the developer branch (the hook rebuilds the map), push through the local CI, and the pull request becomes clean.
5. The owner merges with a merge commit (not squash). GitHub runs no hooks, so `main` receives the map the developer branch carried. That is expected (D-042); nobody commits a map to `main` by hand.
6. Nobody pushes to `main` directly. A direct push found later goes to the owner, who decides whether to keep or revert it.

### N3. Bypassing the local CI

`git push --no-verify` skips every local check. It is allowed only when the owner approves that push explicitly, for a reason the owner states (for example, the check itself is broken and the fix is the push). Record the date, the branch and the reason in the pull request that carries the work. The next push runs the full local CI.

### N4. Staging on the developer PC (F-003, D-064, D-074, D-075)

Who: Ahmed Azim, on his PC, which holds staging. What runs: the application image built from a commit, on the database `iadp_staging` (built only by migrations), published at `http://192.168.1.200:3100` for the owner's PC only. `iadp` on the same server is the development database and is never used by staging. Staging holds public content and synthetic accounts only (D-044, R-041).

Once per PC:

1. `docker-compose.override.yml` (git-ignored) publishes the app on the PC's office-network address and sets `SITE_URL_MAIN` to it. Without it staging answers on `http://127.0.0.1:3100` only.
2. Windows firewall, in an administrator PowerShell: an allow rule for TCP 3100 from the owner's PC ("IADP app 3100 from Azim PC") and a block rule for every other address on every network profile ("IADP block app 3100 except Azim PC"), the same pair as the database. The block rule matters because Docker Desktop allows any address on networks marked Public.
3. The secrets in `.env` are generated values of at least 32 characters: staging refuses the local placeholders (src/modules/system/env.ts).

Deploy a commit:

1. Commit and push first; a deploy is always of a pushed commit, so the image tag names something anyone can check out. With a clean tree: `git rev-parse --short HEAD` gives the tag.
2. Build: `IADP_IMAGE_TAG=<tag> docker compose --profile staging build`. It builds two images from the Dockerfile: `iadp-app:<tag>` (the web server) and `iadp-migrate:<tag>` (the migration runner).
3. Check the migrations before running them: `IADP_IMAGE_TAG=<tag> docker compose --profile staging run --rm migrate pnpm payload migrate:status`. Every migration either ran already or is new in this commit.
4. Migrate: `IADP_IMAGE_TAG=<tag> docker compose --profile staging run --rm migrate`. It runs the Payload migrations, then the identity tables.
5. Start: `IADP_IMAGE_TAG=<tag> docker compose --profile staging up -d app worker`. The worker sends the outbox (F-026); after adding or changing the mail settings in `.env`, restart both.
6. Check: `curl -s -o /dev/null -w '%{http_code}' http://192.168.1.200:3100/` and `/admin` both give 200, and `docker compose --profile staging logs app --tail 30` shows "Ready" and no error. Write the tag and the date in the deploy log below.
7. Only when a release changes the import (F-032, F-020): run it in a one-off container with the package mounted read-only, never copied: `docker compose --profile staging run --rm -v "<package>\content.json:/import/content.json:ro" -v "<package>\images:/import/images:ro" -v "<repo>\engineering\migration\url-inventory.csv:/import/url-inventory.csv:ro" -e IADP_WP_IMPORT_DIR=/import -e IADP_INVENTORY=/import/url-inventory.csv migrate pnpm wp:import` (in Git Bash, set `MSYS_NO_PATHCONV=1`). The media files land on the `iadp-media` volume, which web, worker and migrate share (D-086). `pnpm redirects:load` runs the same way with the inventory mounted. After a release that changes the image sizes (D-087), run `pnpm media:sizes` in the same kind of one-off container (no mounts needed); it only adds missing copies.
8. The SEO check of AC-041 (F-030), after any release that changes pages, stories or their metadata, and after content is published: `docker compose --profile staging run --rm -e IADP_SEO_BASE=http://app:3000 -e SITE_URL_MAIN=<the app's SITE_URL_MAIN> migrate pnpm seo:check`. The app's address comes from `docker-compose.override.yml`, which the migrate container does not read; without it every address reports as missing. It reads only, and exits 1 unless it passes.
9. After a release that changes the migration inventory files or the inventory table (F-005, MG-019): `pnpm inventory:load` then `pnpm inventory:table-check`, each in a one-off migrate container with the inventory mounted read-only, `-v "<repo>\engineering\migration:/inventory:ro" -e IADP_INVENTORY_DIR=/inventory`. The load never deletes a row; the check exits 1 unless it passes.
10. The browser checks (D-093), from the repository on this PC after every deploy: `pnpm test:browser`. They run the AC-011 accessibility scan of every sitemap address, the Arabic faces and the contact form (one synthetic submission per run, whose notification the allowlist blocks) in the installed Chrome against `http://127.0.0.1:3100`, or `IADP_BROWSER_BASE`.
11. The image-check worklist (F-020, F-032; D-086, D-089), whenever publishers want a fresh list: `docker compose --profile staging run --rm -v "C:/IADP-import/reports:/out" migrate pnpm media:worklist /out/media-worklist-<date>.csv <page-slug,page-slug,...>` (in Git Bash, set `MSYS_NO_PATHCONV=1`). It reads only. It lists every image that pages, stories, events, profiles, publications and testimonials use and the public does not see yet, home page first, then the slugs given, programmes, other pages and the rest. The file stays outside the repository, because image file names can name people; the console prints counts only. First run 2026-10-16 (before the script was deployed, with its two files mounted read-only into iadp-migrate:e0d7a7a): 414 of 1,200 images used, 0 of 414 public, 786 used by nothing.
12. Staging only, while A-062 and A-066 hold: `docker compose --profile staging run --rm migrate pnpm media:assume-dev` answers every image still unchecked with "shows a student: yes" and the marked assumed consent (audited as system), and gives every image with no alternative text, not marked decorative, the marked placeholder "Description pending (A-066)". It refuses to run in production, where neither value counts, so those images return to the worklist there. Re-runnable; prints counts only.
13. The site host names (F-037, A-064), once per database: `docker compose --profile staging run --rm migrate pnpm site:domain trust trust.localhost`. A request on that host gets the Trust site; any other host gets the main site.
14. The legal pages (F-035, A-065), once: `docker compose --profile staging run --rm -v "<repo>\engineering\content\policies:/policies:ro" -e IADP_POLICIES_DIR=/policies migrate pnpm legal:load` (in Git Bash, set `MSYS_NO_PATHCONV=1`). It enters the three drafts as draft pages at /en/legal/privacy, /terms and /cookies and never changes a page that exists.

Roll back:

1. If the release ran no migration, start the previous image: `IADP_IMAGE_TAG=<previous tag> docker compose --profile staging up -d app`. The images of earlier tags stay on the PC until removed.
2. If it ran a migration, the migrations are expand-only in this period (migration-plan.md section 2), so the previous image runs on the newer schema: do step 1. If that ever fails, rebuild `iadp_staging` from nothing: stop the app, drop and recreate the database, migrate with the previous tag, start. Staging data is synthetic or re-importable, so nothing is lost that git and the import package cannot restore. The owner's copy refreshes from it at its next run.

Known gaps, for later slices: the security headers of infrastructure.md section 11 are not sent yet (planned with the proxy); no backups, by design (infrastructure.md section 10); email goes to the log until F-026. Every migration can now be rolled back with `migrate:down` (2026-10-03, reports/verification-2026-10-03.md section 1): of the six S1 migrations (20260924_*), two had a generated down() that dropped tables before the foreign keys pointing at them (20260924_082217_roles_sites_audit, 20260924_104605_pages_workflows); both were reordered by hand, and the first also restores the interim administrator flag from the role. All 16 were proved up, down to an empty database, and up again on a scratch database, and the rebuilt schema matched `iadp_staging` exactly. `migrate:down` reverses a whole batch, so a rollback of one release still undoes only that release's migrations.

Deploy log:

| Date | Tag | Migrations | By | Result |
| --- | --- | --- | --- | --- |
| 2026-09-26 | 8b01e50 plus the uncommitted staging files (first build) | 6 of 6 from empty, then identity | Claude Code session on the dev-ahmed PC | home and admin 200 on 127.0.0.1 and 192.168.1.200 |
| 2026-09-26 | e7f11cd (F-023 configuration service), deploy approved by the owner in session | 1 new (20260926_171434_config_service), 6 already run | Claude Code session on the dev-ahmed PC | home and admin 200; anonymous /api/config-changes 403; config_values append-only trigger present; iadp_sync reads config_values |
| 2026-09-27 | da315ed (F-026 email channel, outbox, workflow notifications), deploy approved by the owner in session | 1 new (20260926_174752_outbox) | Claude Code session on the dev-ahmed PC | home and admin 200; anonymous /api/work-queue 401 and /api/outbox-messages 403; worker container started; append-only triggers on audit, workflow, config and both outbox tables; mail credential not yet set, so nothing is sent |
| 2026-09-27 | cf363b6 (F-025 scheduled publishing and its review fixes), deploy approved by the owner in session | 1 new (20260927_033247_publish_schedules), 8 already run | Claude Code session on the dev-ahmed PC | home and admin 200; anonymous /api/pages/1/schedule 401 and /api/publish-schedules 403; app Ready; worker started with no schedule error; mail credential still not set |
| 2026-09-27 | cf363b6, configuration only: the owner set EMAIL_PROVIDER_CREDENTIAL (the app password of D-077) and EMAIL_ALLOWLIST (2 addresses) in `.env`; app and worker recreated | none | Claude Code session on the dev-ahmed PC | home 200; the "No email adapter" warning gone; a one-off check through the platform's mailer (run in the worker container, then removed) sent to the first allowlisted address and blocked an address not on the list |
| 2026-09-28 | c9ab568 (F-009 site shell and its review fixes, F-021 retry fix, F-027 sign-in audit, D-081), deploy on the owner's instruction "continue with work" | 1 new (20260927_073722_site_settings), 9 already run | Claude Code session on the dev-ahmed PC | home and admin 200 on 127.0.0.1 and 192.168.1.200; app Ready; worker started; the main site's settings seeded from the defaults at start-up |
| 2026-09-28 | 1a7d8c1 (F-012 news and stories and its review fixes), on the owner's instruction "continue with the build" | 1 new (20260928_071551_stories), 11 already run | Claude Code session on the dev-ahmed PC | the story index, articles and listings answer as the verification report section 6 records; home and admin 200 |
| 2026-09-30 | 161e2b3 (F-031 redirects and its review fixes), on the owner's instruction "go ahead" | 1 new (20260930_065303_redirects), 11 already run | Claude Code session on the dev-ahmed PC | home and admin 200 on both addresses; 410 and the trailing-slash 200 worked, but every 301 answered 500 ("Invalid URL": Next's server needs an absolute Location from a proxy). Replaced the same day |
| 2026-09-30 | 4b98d99 (the Location fix) | none, 12 already run | Claude Code session on the dev-ahmed PC | home and admin 200 on 127.0.0.1 and 192.168.1.200; redirects answer 301 in one hop, as reports/verification-2026-09-30.md records |
| 2026-09-30 | 340ed4c (F-005 slice A, the inventory's dispositions), on the owner's instruction "yes" to continuing with F-005 | none, 12 already run | Claude Code session on the dev-ahmed PC | home and admin 200 on both addresses; the redirect map loaded from the inventory, 44 rows, as the verification report section 5 records |
| 2026-09-30 | d65e695 (F-032 slice B, the WordPress loader), on the owner's instruction "keep going" | 1 new (20260930_082815_import_legacy_source) | Claude Code session on the dev-ahmed PC | home and admin 200 on both addresses; the import run as the verification report section 6 records |
| 2026-09-30 | 54818bc (F-032 review fixes, F-005 slice B), then 3ac5baa (the page lookup fix) | 1 new (20260930_084102_import_fingerprint), then none | Claude Code session on the dev-ahmed PC | home and admin 200 on both addresses; 69 pages and 37 stories as drafts, 113 redirects, as the verification report section 6 records |
| 2026-10-01 | 522a08e (F-020 media library, A-048), on the owner's "do what you recommend" | 1 new (20261001_052734_media_library), proved up, down and up on a copy first | Claude Code session on the dev-ahmed PC | home and admin 200 on both addresses; 1,200 images imported, not public; 3 redirects added, as reports/verification-2026-10-01.md records |
| 2026-10-01 | df2eaed (WebP copies, D-087; 9af9bfd failed to build and was not deployed) | 1 new (20261001_061312_media_sizes) | Claude Code session on the dev-ahmed PC | home and admin 200; `pnpm media:sizes`: copies for 882 of 1,200 images, 0 failed, as the verification report section 4 records |
| 2026-10-01 | 7917777 (D-089: pages publish while images wait; publishers answer), on the owner's choice of the two recommended options | none | Claude Code session on the dev-ahmed PC | home, admin and /api/media 200; the public sees 0 of 1,200 images, as before (verification report section 5) |
| 2026-10-03 | 1380f7c (F-030 slice 1: canonical, previews, structured data, sitemap, robots; the review fixes) | none | Claude Code session on the dev-ahmed PC | home, admin, /sitemap.xml, /robots.txt 200; robots.txt `Disallow: /`; AC-041 PASS on the 5 published items (verification-2026-10-03 section 4) |
| 2026-10-04 | f802023 (F-030 slice 2: the Yoast search text carried by the import, D-090), on the owner's "yes" | none, 16 already run | Claude Code session on the dev-ahmed PC | home, admin, /sitemap.xml, /robots.txt 200; the import updated 20 drafts (15 pages, 5 stories) and left 86 unchanged; AC-041 PASS (verification-2026-10-04 section 1) |
| 2026-10-05 | 34aeb59, then d1c8cc4 (F-028 slice 1 enquiry forms and the review fixes), recorded here on 2026-10-06 from reports/verification-2026-10-05.md section 2 | 1 new (20261005_125735_forms), then none | Claude Code session on the dev-ahmed PC | `/`, `/admin`, `/sitemap.xml`, `/robots.txt` and the test contact page 200; app Ready |
| 2026-10-06 | cc2388c (F-033 operations application link, A-051), on the owner's "go ahead" | none, 17 already run | Claude Code session on the dev-ahmed PC | `/`, `/admin`, `/sitemap.xml`, `/robots.txt` and the test contact page 200; app Ready; AC-045 PASS (reports/verification-2026-10-06.md section 2), the link cleared again afterwards |
| 2026-10-06 | db2c081 (F-011 programmes, F-014 people profiles, A-052, A-053; the roles migration seeds the roles of 2026-09-24 and the forms migration rolls back), on the owner's "go ahead with what you can do" | 2 new (20261006_092209_programmes, 20261006_123915_people), 17 already run; all 19 proved up from empty, down one at a time to an empty schema and up again on a scratch database first | Claude Code session on the dev-ahmed PC | `/`, `/admin`, `/sitemap.xml`, `/robots.txt`, the test contact page and `/admin/collections/people` 200; the import re-run moved the 4 programme drafts (65 pages and 37 stories unchanged); AC-015 and AC-018 PASS (reports/verification-2026-10-06.md section 3) |
| 2026-10-06 | 7098613 (F-018 documents and downloads, A-054) | 1 new (20261006_132249_documents), 19 already run; all 20 proved up from empty, down one at a time to an empty schema and up again on a scratch database first | Claude Code session on the dev-ahmed PC | `/`, `/admin`, the three test pages, `/sitemap.xml`, `/robots.txt`, `/admin/collections/documents` 200; an unknown document address 404; AC-022 PASS (reports/verification-2026-10-06.md section 4) |
| 2026-10-06 | 2ea3ccf (F-013 events, A-055; the page's list loaders run at once) | 1 new (20261006_162810_events), 20 already run; all 21 proved up from empty, down one at a time to an empty schema and up again on a scratch database first | Claude Code session on the dev-ahmed PC | `/`, `/admin`, the test pages, a test document, `/sitemap.xml`, `/admin/collections/events` 200; an unknown event 404; AC-017 PASS (reports/verification-2026-10-06.md section 5) |
| 2026-10-06 | 53cdf41 (F-017 publications catalogue, A-056) | 1 new (20261006_165857_publications), 21 already run; all 22 proved up from empty, down one at a time to an empty schema and up again on a scratch database first | Claude Code session on the dev-ahmed PC | `/`, `/admin`, the test pages, `/sitemap.xml`, `/admin/collections/publications` 200; an unknown publication 404; AC-021 PASS (reports/verification-2026-10-06.md section 6) |
| 2026-10-06 | 8940c77 (F-019 Arabic text, A-057; three font packages accepted by D-059 and D-060) | 1 new (20261006_172213_arabic_text), 22 already run; all 23 proved up from empty, down one at a time to an empty schema and up again on a scratch database first | Claude Code session on the dev-ahmed PC | `/`, `/admin`, the test pages, `/sitemap.xml` 200; AC-023 PASS (reports/verification-2026-10-06.md section 7) |
| 2026-10-14 | 03bb040 (F-005 inventory table MG-019, A-058, and its review fixes; browser checks D-093), on the owner's "go ahead with what you can do" | 1 new (20261014_132451_migration_inventory), 23 already run; all 24 proved up from empty, down one at a time to an empty schema and up again on a scratch database first | Claude Code session on the dev-ahmed PC | `/`, `/admin`, `/sitemap.xml`, `/admin/collections/migration-inventory` 200 on both addresses; `pnpm inventory:load` 1,047 created, a second run 0; `pnpm inventory:table-check` PASS; `pnpm test:browser` 8 of 8 (reports/verification-2026-10-14.md) |
| 2026-10-15 | 03bb040 still running; inventory reload only for D-097 (ed08c8d), on the owner's "commit and reload staging" | none (no image change: the load scripts are unchanged since 03bb040) | Claude Code session on the dev-ahmed PC | `pnpm inventory:load` 6 updated, 1,041 unchanged, 0 failed; `pnpm redirects:load` 6 created, 112 unchanged, 0 failed; `pnpm inventory:table-check` PASS (118 of 118 redirect and merge rows with their one redirect); /learning/, /early-learning-centre/, /dap-unit-lower-primary/, /girls-section/, /boys-section/, /sdg-action/ each 301 to its D-097 target. The six pages' earlier drafts (WordPress ids 2440, 2471, 2473, 2476, 2478, 2490) remain on staging, unpublished; removing them waits for a decision |
| 2026-10-15 | d7155bc (F-015 testimonials, A-059, and its review fix), on the owner's "Push and deploy" | 1 new (20261015_055750_testimonials), 24 already run; proved up, down and up again on a scratch database first | Claude Code session on the dev-ahmed PC | `/`, `/admin`, `/sitemap.xml`, `/admin/collections/testimonials`, `/api/testimonials` 200; AC-019 PASS on synthetic testimonials; `pnpm test:browser` 8 of 8 (reports/verification-2026-10-15.md) |
| 2026-10-15 | e2351a0 (staff draft preview, A-060), on the owner's choice "Build staff draft preview" | none (25 already run) | Claude Code session on the dev-ahmed PC | `/`, `/verify-1510-testimonials` 200; the draft `/en/news-and-stories/testimonials` 404 for a visitor and for an invalid session cookie; no preview strip for a visitor; `Cache-Control: private, no-cache, no-store`; the staff side is covered by tests/int/preview.int.test.ts, a signed-in check in a browser NOT RUN (no staff session on this PC) |
| 2026-10-19 | 29fec34 (F-020 image-check screen SCR-108, A-061, and its review fix), on the owner's "yes" to commit, push and deploy | none (25 already run, 0 pending) | Claude Code session on the dev-ahmed PC | `/`, `/admin`, `/sitemap.xml` 200; `/api/media-worklist` 401 signed out; `/admin/media-worklist` signed out redirects to the login (only the page title is sent); app Ready; app and worker on 29fec34. The signed-in screen is covered by tests/int/media-worklist.int.test.ts; a signed-in check in a browser NOT RUN (no staff session on this PC) |
| 2026-10-20 | 5be54c9 (F-029 site search, F-037 Trust site defaults and host, F-035 legal page drafts, A-062 and A-066 development image assumptions; commit 0ee27e2), on Ahmed's "yes" to push and deploy dev-ahmed | 20261020_061233_search_config (1 pending, applied) | Claude Code session on the dev-ahmed PC | `/`, `/admin`, `/sitemap.xml`, `/en/search` 200; app Ready; app and worker on 5be54c9. Steps 12 to 14 run: assumed consent on 1,200 images and description on 1,145, failed 0; trust host trust.localhost; 3 legal drafts. `pnpm test:browser` 8 passed. `pnpm seo:check` FAIL (AC-041): 7 leftover verify-0610 and verify-1510 fixture pages without descriptions and 3 links to their draft items, none from this release (reports/verification-2026-10-20.md item 6) |
| 2026-10-20 | 9acc702, then 45206dd (D-099 fix) and 83dfd03 (F-086): the payment service with the development gateway, funds, donations, receipts and the payment exceptions view (A-067 to A-069), on Ahmed's direction to push and deploy dev-ahmed | 20261020_085651_payments_and_fundraising, 20261020_100644_payment_exceptions | Claude Code session on the dev-ahmed PC | 9acc702 FAILED verification (reports/verification-2026-10-20-m2.md: every confirmation answered 500, D-099); 83dfd03 VERIFIED after a page-first start (reports/verification-2026-10-20-m2-recheck.md): donations confirmed once with one receipt each, IAT- for the Trust, progress rose by the gift, a forged webhook refused and flagged. Synthetic accounts verify-fundraising-synth and verify-trust-fundraising-synth (fundraising officers), and demo funds demo-general-fund, demo-library-campaign, demo-trust-fund, all synthetic. `pnpm seo:check` PASS, `pnpm test:browser` 8 passed |
| 2026-10-15 | e0d7a7a (Instagram reels as link cards, D-096) | none (25 already run) | Claude Code session on the dev-ahmed PC | `pnpm wp:import` re-run: pages updated 5, stories updated 2, failed 0, instagram-as-card 11; 11 cards stored on the 7 reel items (reports/verification-2026-10-15.md section 4) |


## Procedures for later

### 0. Conventions for every later procedure

0.1 Classes. A0 is read-only. A3 is an outward step: the owner approves that occasion, naming the action, the environment, the image digest and the way back. Steps marked OWNER-ONLY are done by the owner personally. Steps marked "owner or administrator" may be carried out by the designated administrator, with the owner's A3 approval for that occasion. No step is carried out by an agent or a script on the owner's behalf without that approval.

0.2 Records. Before each A3 step write a `started` line (time, environment, digest, approval reference) and after it a `result` line (time, outcome, evidence), in the release record for that run.

0.3 Never retry a failed A3 step. Read the real state read-only, record PARTIAL or UNKNOWN, and choose with the owner between continuing forward, reversing and holding. Each of those is a new A3 step.

0.4 Confirm the target before anything else (A0; owner or administrator). On the host, `[CMD-IDENTITY]` reads the environment identity file; compare it with the environment you mean. `[CMD-STATUS]` shows the running digests of `web` and `worker`, the health endpoint, the free disk space and the time of the last successful backup. Database access for an administrator is only from the host, through the `db` container, as the role the procedure names. Stop if the identity does not match, if the last backup is older than 26 hours on production (proposed, matching telemetry.md Q-T4's recommended backup alert), or if free disk space is below 20 percent (proposed, no owner source).

0.5 One executor for the whole run, and one release at a time per environment.

### 1. Release

#### 1A. Staging (automatic from `main`)

Triggered by every merge into `main`, once staging exists: the staging host pulls the new digest (DS-13) and runs these steps with `[CMD-DEPLOY-STAGING]`.

| No | Step | Class | Expected result | Stop if |
| --- | --- | --- | --- | --- |
| 1 | Confirm the target is staging (0.4) | A0 | identity `staging` | anything else |
| 2 | Pull the new image by digest | E1 | digest present on the host | pull fails |
| 3 | Run `migrate` with the new digest under the owner role (procedure 3) | E1 | migration head as eng-data's plan states | any migration error: stop; do not retry |
| 4 | Replace `web` as DS-7 decides (start-then-stop once proved) | E1 | new `web` healthy | not healthy within 120 seconds (proposed): stop the new one, keep the old one |
| 5 | Replace `worker` with the new digest | E1 | one `worker` running, jobs draining | two workers running at once |
| 6 | Post-change checks (section 9) and the visual comparison | A0 | all pass | any fails: staging is marked broken and the release does not go on to production |

#### 1B. Production promotion (owner or administrator; OWNER approval)

Preconditions: the same digest passed 1A and section 9 on staging; its checks passed; every gate the release needs is PASS or WAIVED with a D- id; the owner has approved this promotion naming the digest (A3); no incident is open.

| No | Step | Class | Expected result | Stop if |
| --- | --- | --- | --- | --- |
| 1 | Announce the release window to the people the owner names | A0 | done | none |
| 2 | Confirm the target is production (0.4); record the current `web` and `worker` digests as the rollback digests | A0 | identity `production`; rollback digests recorded | identity mismatch |
| 3 | Take a fresh backup with `[CMD-BACKUP-NOW]` (procedure 4A) and verify it: restic check passes, and the per-table row counts and checksums of the dump equal those read from the source at the dump's start (migration-plan.md section 12) | A3 | snapshot id, counts and checksums recorded | backup, check or comparison fails: stop the release |
| 4 | Pull the new image by the staging-verified digest | A3 | digest present | pull fails |
| 5 | Run `migrate` (procedure 3) with `[CMD-MIGRATE]` | A3 | migration head as planned | any error: stop; go to procedure 2, path B |
| 6 | Replace `web` as DS-7 decides, with `[CMD-DEPLOY-PROD]` | A3 | new `web` healthy, old one stopped | not healthy within 120 seconds (proposed): stop the new one; the old one keeps serving |
| 7 | Replace `worker` | A3 | one `worker`, queue draining | two workers, or jobs failing |
| 8 | OWNER-ONLY: tag the release as `release-YYYY-MM-DD-N` on the commit of the digest and push the tag. Until a tag ruleset exists (DS-4), a release tag is never moved or deleted | A3 | tag created | the tag already exists |
| 9 | Post-change checks (section 9) for the whole observation window | A0 | within thresholds | an abort criterion: procedure 2 |
| 10 | Write the release record under `engineering/releases/` (digest, commit, migration head, snapshot id, times, approval reference) and bring it into `main` by pull request (N2). The weekly scan and the next rollback read the digest from it | A0 | recorded | none |

### 2. Rollback

Choose the path by what failed. Containment order when users are harmed: switch off the exposure if a flag controls the feature (eng-feedback), then redeploy the previous digest if the data is still compatible (eng-data confirms), then restore or fix forward (eng-data).

Path A, application fault, schema compatible (the default). Migrations follow expand then contract, so the previous image runs against the new schema.

1. The owner approves the rollback naming the previous digest from the release record (A3).
2. The owner or administrator confirms the target (0.4).
3. Replace `web`, then `worker`, with the rollback digest, with `[CMD-DEPLOY-PROD]` as in 1B steps 6 and 7 (A3).
4. Run the post-change checks (section 9).
5. Record it, and open an incident record if users were affected (procedure 5).
Time to complete: target under 10 minutes (proposed). The time recorded at the staging rehearsal replaces it (AC-003).

Path B, failed or harmful migration, or data damage.

1. Put the site into maintenance (procedure 6, steps 1 to 3) so no new writes arrive. Record the maintenance start time.
2. Ask eng-data whether a forward fix exists. A forward fix is preferred when it loses nothing.
3. Before restoring, save what the backup does not hold (RF-A13). If the damaged database can still be read, export with `[CMD-EXPORT-SINCE]` (written by eng-data) every record written between the backup's start time and the maintenance start: enquiry submissions first, then any content edits. The export goes to the owner-approved location outside the repository, never into a log or a ticket. If the database cannot be read, the writes of that window are lost; list what the logs show (counts and times only) for the owner.
4. Restore the backup taken in 1B step 3 into a new, empty database under the owner role (procedure 4B, steps 4 to 6, with production as the target) (A3). The damaged database is kept, untouched, until the owner decides.
5. Switch `web` and `worker` to the restored database: change `DATABASE_NAME` in the production host's configuration to the new database's name with `[CMD-SET-DATABASE]` (A3). Deploy the rollback digest against it (A3), run the post-change checks, then leave maintenance.
6. The owner decides what happens to the exported writes: re-entered through the application (so the audit log records them), handed to the staff concerned, or set aside.
A DOWN migration that was never run on a copy is not a rollback path.

### 3. Migration release step (expand then contract)

eng-data writes each migration and its plan (migration-plan.md, MG- ids). This procedure runs it.

1. A fresh verified backup exists from this release (1B step 3). On staging, no production backup is used; staging is re-seeded from public and synthetic data.
2. Read eng-data's plan for this release: the phase (expand, backfill, switch or contract), the expected migration head, the lock and time budget, and whether the previous image still runs against the result.
3. Run the `migrate` container with the new digest (`[CMD-MIGRATE]`). It connects as the owner role, which only `migrate` and the restore procedure receive. `web` and `worker` never run as the owner.
4. Expand releases add tables, columns and indexes that the old image ignores. Contract releases run only in a later release, after the previous image is no longer a rollback target and eng-data confirms nothing reads the old shape.
5. On any error: stop. Do not re-run. Record PARTIAL or UNKNOWN from a read-only look at the migration table, and go to procedure 2, path B with the owner.
6. Record the migration head in the release record.

Each production migration is an A3 step authorised by the owner for that occasion.

### 4. Backup and restore

#### 4A. Nightly backup (automatic) and the pre-release backup

1. The `backup` container dumps the database under the backup role (D-045), recording the dump's start time, then copies the media zones and records the copy's end time (infrastructure.md section 10). Beside the snapshot it stores the row counts eng-data names for AC-005.
2. restic encrypts and uploads both to the second failure domain (DS-6) with the append-only credential, and verifies the new snapshot. The production host cannot delete or overwrite any snapshot.
3. It reports success or failure to telemetry.md TS-014. A failure alerts the administrator. Two missed nights in a row (proposed) is an incident (procedure 5).
4. Retention is UNKNOWN (U-013, U-011). The proposed schedule, 14 daily, 8 weekly and 12 monthly snapshots, is DS-15 for the owner. Until the owner decides, nothing is pruned. Once decided, pruning runs away from the production host, with the prune credential from the password manager (`[CMD-PRUNE]`, owner or administrator, A3 the first time and then under a standing allowance the owner may grant).
Before a release the owner or administrator runs the same job once by hand (1B step 3).

#### 4B. Restore, and the rehearsal that proves AC-005

The rehearsal runs on the restore target only, never on staging (D-044): an isolated instance that only the owner or the designated administrator can reach, not reachable from the internet, destroyed afterwards. Proposed frequency: monthly and before each milestone release (no owner source). Each run is an A3 step the owner approves. Restoring into production uses steps 4 to 6 with production as the target, only after procedure 2 or 5 calls for it.

| No | Step | Who | Class | Expected result | Stop if |
| --- | --- | --- | --- | --- | --- |
| 1 | Choose the snapshot (last night's) and read the counts stored beside it by 4A | owner or administrator | A0 | counts present | counts missing: the rehearsal cannot prove AC-005 |
| 2 | Create the restore target with `[CMD-RESTORE-TARGET-UP]`; confirm its identity is `restore-target` (0.4); start the clock | owner or administrator | A3 | identity `restore-target`; no internet exposure; no outbound email | anything else |
| 3 | Load, for this rehearsal only, from the password manager: the backup read credential, the backup key, and the production application secrets (`payload_secret`, `auth_secret`). This also proves the password-manager copies work | owner or administrator | A3 | loaded | any copy missing or wrong: record it; the rehearsal fails |
| 4 | Create an empty database and the four roles with the bootstrap superuser | owner or administrator | A3 | empty database | database not empty |
| 5 | Restore the snapshot into the empty database as the owner role (`[CMD-RESTORE-DB]`), then re-apply the grants from the baseline migration and run the grant tests | owner or administrator | A3 | restore finishes without errors; grant tests pass | any error |
| 6 | Restore the media zones (`[CMD-RESTORE-MEDIA]`) | owner or administrator | A3 | object counts match the snapshot | mismatch |
| 7 | Start `web` and `worker` on the production digest of that night, with `IADP_ENV=restore-target` | owner or administrator | A3 | healthy | not healthy |
| 8 | Compare the counts of step 1 with the restored ones (published pages per site, posts, media references, redirects, form submissions, users, audit events and the history tables of D-049); resolve every file reference to a stored object (N of M); open the four baseline templates and ten sampled published pages on each site | owner or administrator | A0 | equal counts; N of N references resolved; pages render as on production | any difference: record it; the rehearsal fails |
| 9 | Sign in to the admin panel on the restored data with a staff account that uses a password and a second factor (the owner's own account, or a break-glass administrator account the owner keeps for this purpose). This proves identity rows, secret columns and the sign-in secret were all restored | OWNER-ONLY, or the administrator with their own account | A0 | signed in, second factor accepted | refused: the rehearsal fails |
| 10 | Stop the clock; record the restore time against U-011 (recommended 4 hours, proposed) and the data-loss window against U-011 (recommended 24 hours, proposed) | owner or administrator | A0 | times recorded | none |
| 11 | Destroy the restore target with `[CMD-RESTORE-TARGET-DOWN]`, including its disks and the loaded secrets, and record the destruction (D-044) | owner or administrator | A3 | destroyed and recorded | not destroyed the same day: this is an incident |

AC-005 passes when steps 8 and 9 pass and step 10 records the times. A rehearsal that cannot run is NOT RUN, never a pass.

#### 4C. Total loss of the production host

Used when the production host, its disks or its provider account are gone. The inputs are only the repository, the password manager and the backup destination. Rehearsed on the restore target with the same steps.

1. OWNER-ONLY: declare the incident (procedure 5, S1) and approve the rebuild (A3). Put a notice where the owner chooses; the site is down until step 7.
2. Owner or administrator: provision a new host to the host baseline of infrastructure.md section 3 (`[CMD-HOST-BOOTSTRAP]`), under an Academy-owned account.
3. Owner or administrator: create the host secrets directory and fill it from the password manager: every E3 secret in environments.md section 4 that the host holds, including a new append-only backup credential.
4. Owner or administrator: install the Compose project from the repository at the commit of the last release record, and pull the last production digest from the release record.
5. Owner or administrator: restore the database and the media as in 4B steps 4 to 6, into the new host.
6. Owner or administrator: start the services, run the post-change checks (section 9) against the new host's own address, and sign in as in 4B step 9.
7. OWNER-ONLY: point DNS for iman.academy (and trust.iman.academy if published) at the new host at the DNS provider (U-002). The proxy obtains new certificates.
8. Owner or administrator: confirm the nightly backup runs from the new host, and record the whole procedure with its times against U-011.

### 5. Incident response (R-299, AC-188)

Who acts: the owner leads every incident. The designated administrator may carry out containment and recovery steps with the owner's approval. Ahmed Azim assists on staging and on diagnosis. Staff who notice a problem tell the owner by the channel the owner names (UNKNOWN until the owner names it; recorded in the first rehearsal).

Every production action depends on the owner alone today. If the owner cannot be reached during an S1 incident, nobody may act on production. A named stand-in for the containment steps is DS-16 in infrastructure.md, and it is UNKNOWN until the owner answers (RF-A21).

Severity (proposed):

- S1: the public site is down or serving wrong or private content, personal data may be exposed, a staff account is compromised, or a secret leaked.
- S2: a core function fails (forms, publishing, sign-in) with the site still up.
- S3: a degraded function with a workaround.

Procedure:

1. Record the start time, who noticed and what was seen. Keep evidence: do not restart or clean up before logs, the running digests and the job states are copied (without personal data or secret values).
2. Classify the severity. For S1, the owner decides within 15 minutes (proposed, no owner source) whether to put the site into maintenance (procedure 6).
3. Contain, choosing what fits:
   a. Rapid revocation of one staff account (the rehearsed path of AC-188). In the admin panel, a system administrator suspends the platform account and runs "end sessions of this account" (D-046). The next request of each of that account's sessions is refused (AC-027). Then the Workspace administrator removes or suspends the person's Google Workspace account, which stops new Google sign-ins (D-034). Remove their SSH key from every host if they had one (A3 access change). Rotate every secret they could read (environments.md section 4; A3). Target: the platform account suspended within 15 minutes of the decision (proposed, no owner source).
   b. If the compromised account is an administrator, or sessions must end for everyone: a system administrator who is not compromised runs "end all sessions" in the admin panel (D-046). Every session ends, is recorded in the audit log, and staff sign in again; the compromised account is suspended. The sign-in secret is not rotated for this, because rotating it may break every second factor (D-046). A direct database edit is never used. If the application itself is down or no trusted administrator can sign in, the owner stops `web` and `worker` (procedure 6, steps 1 to 3), which ends all access at once; when the application returns, the sessions are ended through the application before the site reopens.
   c. A leaked secret: rotate it (infrastructure.md section 6 order), then check the logs for its use.
   d. A bad release: procedure 2.
   e. Data damage or loss: procedure 2, path B, or 4B against production. Loss of the host: 4C.
   f. Harmful published content: unpublish through the workflow; the item becomes unavailable at the origin at once and `web` revalidates in the same request (D-047). If the admin panel is unavailable, maintenance mode.
   g. A withdrawn student image: withdraw consent in the admin panel; the image is deleted from `public-consent` and stops at the origin at once (D-047). It survives in older backups until they expire (infrastructure.md DSF-8).
4. Recover and verify with the post-change checks (section 9).
5. Personal data: if personal data may have been exposed, the owner consults the adviser named under U-013 about notification. No notification decision is made by an agent.
6. Close: write the incident record (timeline, cause, fix, what changes) within five working days (proposed, no owner source). A manual change made during the incident is reconciled into code or reversed, as the owner decides, never silently.

The AC-188 rehearsal: on staging, with a synthetic staff account signed in, run step 3a from this document, confirm the next request of that session is refused, then run step 3b's "end all sessions" with a second synthetic account signed in and confirm it is refused too. Record every step's result and the total time.

### 6. Emergency maintenance

Used for S1 incidents, path B rollbacks, restores and urgent security patches.

1. The owner decides and approves (A3). Record the start.
2. Owner or administrator: switch the proxy to the maintenance page (`[CMD-MAINTENANCE-ON]`, a static page prepared in F-003). Forms and the admin panel are unavailable; nothing new is written.
3. Stop `worker`, then `web`.
4. Do the work (restore, patch, rollback), each step as its own procedure.
5. A manual change on a host or in the database, done outside the scripts, is recorded at once as an emergency D-: what was done, who ran it, how to undo it, the incident and the time bound. The difference from the code goes to the owner, who decides whether the code takes it or the host is restored.
6. Start `web` and `worker`, run the post-change checks, switch the proxy back (`[CMD-MAINTENANCE-OFF]`), record the end.
7. Planned maintenance uses the same steps inside the maintenance window the owner sets (U-012), announced in advance.

Host security patches that need a reboot: staging first, then production in the maintenance window. Base-image updates arrive as ordinary releases.

### 7. Cutover from WordPress (F-036)

The live WordPress site stays untouched and in service until the owner switches DNS (wordpress-migration.md). Steps marked OWNER-ONLY are the owner's personal actions. The team prepares; it never performs them.

#### 7A. Readiness, days before (AC-048)

1. Every Version 1 feature F-036 depends on is verified on staging. The cutover checklist lists each check with its evidence: migration counts reported as N of M against the inventory (pages, posts, media, redirects), the redirect map test with zero 404s for any URL not dispositioned retire, forms end to end, the security header scan, the accessibility scan, the visual comparison accepted (DS-9, AC-189), monitoring and alerts live on production, and a backup and restore rehearsal passed on the restore target (4B).
2. The content acceptance of U-003 is recorded.
3. The rollback to WordPress has been rehearsed on staging: the staging hostname pointed at the staging proxy and back, timed.
4. U-011, U-021 and U-002 are answered; the date is outside the periods the owner named.
5. Production is provisioned, deployed with the release candidate, and reachable by its own address before DNS changes, protected from indexing until the switch.
6. OWNER-ONLY: lower the TTL of the records to be switched to 300 seconds (proposed) at least 48 hours (proposed) before the switch, at the DNS provider of U-002. Record the old TTL and the old record values (by location in the password manager, not in the repository).

#### 7B. Content freeze and final import

7. OWNER-ONLY: announce and start the WordPress content freeze. No edits on WordPress from this moment.
8. The final WordPress export is taken (by the owner, or by the team with the access of U-001), stored outside the repository in the owner-approved location.
9. The final import runs on production (F-032) through the workflow: every item lands as a draft and is published only through the workflow service (D-050). Counts are reconciled against the inventory, N of M, and recorded.
10. The redirect test runs against production by its own address: zero 404s for URLs not dispositioned retire.
11. The owner reviews the checklist and gives the go (A3), or stops.

#### 7C. Switch

12. OWNER-ONLY: switch DNS for iman.academy (and the www form if present) to the production proxy at the DNS provider.
13. The proxy obtains certificates for the switched names; the team watches the certificate issue and the health checks.
14. Within one hour: the inventory URL check against production reports zero 404s for URLs not dispositioned retire (AC-049). Post-change checks (section 9) and the uptime monitor run.
15. Remove the `noindex` protection from production, and submit the sitemap to the search console (the owner, or the team with the owner's account).

#### 7D. Roll back to WordPress (if the abort criteria of section 9 are met, or the owner decides)

16. OWNER-ONLY: point DNS back to the WordPress host using the recorded old values. With a 300-second TTL, most visitors return within minutes.
17. WordPress was not changed during the freeze, so it serves as before. Any enquiries received by the new platform during the window are exported from production and handed to the owner.
18. The owner decides whether to lift the freeze.

#### 7E. After the switch

19. Keep WordPress running, frozen and unchanged, as the rollback path until the owner declares the cutover stable.
20. OWNER-ONLY: take the secured WordPress archive (files and database), stored outside any repository in the owner-approved location, kept for the period of U-004 (recommended 6 to 12 months, proposed).
21. OWNER-ONLY: retire WordPress hosting after the archive is verified and the owner decides.
22. OWNER-ONLY: raise the DNS TTL back to its normal value after a stable week.

## 8. Recovery objectives

RTO and RPO are UNKNOWN (U-011, blocking production readiness at T3). Recommended for Milestone 1, for the owner to accept or change: restore within 4 hours (RTO) and lose at most 24 hours of changes (RPO). The nightly backup plus an off-host copy can meet those figures on one VPS, which the rehearsal in 4B measures. Tighter figures before Milestone 2 (payments) and Milestone 3 (applications) need more frequent backups or a standby, at a cost the owner sets.

## 9. Post-change checks, thresholds and abort criteria

Read-only. eng-verify runs them after each production step; the executor never certifies their own step. The alert thresholds of telemetry.md are UNKNOWN until the owner answers its question Q-T4, so every number below is proposed, and none is in force until the owner accepts it (RF-B10). Where Q-T4 has a recommendation, this table uses it.

| Check | How | Threshold (proposed) | Source | Window (proposed) |
| --- | --- | --- | --- | --- |
| Health | the health endpoint through the proxy, every 30 seconds | healthy on every probe | TS-001; Q-T4 recommends "down for 3 consecutive probes" as the alert | 15 minutes after the step |
| Home page and one page per template | HTTP status and a content marker | 200 with the marker | none needed | once, then by the uptime monitor |
| Error rate | server errors (5xx) as a share of requests | below 1 percent | TS-003 threshold UNKNOWN (Q-T4); this value has no owner source | 30 minutes |
| Latency | time to first byte on the home page | not worse than twice the staging figure for the same digest | no owner source | 30 minutes |
| Jobs | failed jobs and queue backlog | no new failures; backlog falling | Q-T4 recommends alerting on any dead letter | 30 minutes |
| Artifact identity | running digest of `web` and `worker` against the approved digest | equal | exact, no threshold | once |
| Configuration | the keys of environments.md section 5 present, by name, no value read | as the spec | exact | once |
| Security headers | the header scan of infrastructure.md section 11 | every row passes | exact | once |
| Sign-in | a synthetic staff sign-in with the second factor on staging; on production, the owner signs in | works | exact | once |

Abort criteria (proposed): health fails 3 probes in a row (Q-T4's recommendation); the error rate stays above 5 percent for 5 minutes (no owner source; TS-003's threshold is UNKNOWN); a security header row fails on production; the running digest differs from the approved one; or the owner decides. Abort means procedure 2 (or 7D during cutover).

## 10. Rehearsals required before production (T3)

| Rehearsal | Proves | Where | Status |
| --- | --- | --- | --- |
| N1 and N2 on both developer PCs | the local CI refuses a failing push; a pull request reaches `main` with the map intact | E0 | NOT RUN (the local CI is being built) |
| Release, 1A and 1B on staging | the procedure runs as written | E1 | NOT RUN (no environment yet) |
| Rollback, path A | AC-003, R-053 | E1 | NOT RUN |
| Rollback, path B with a failed migration, including the export and the database switch | R-053 | E1 | NOT RUN |
| Backup and restore, 4B, with the sign-in check | AC-005, R-063, the times of U-011 | restore target | NOT RUN |
| Total host loss, 4C | R-063 | restore target | NOT RUN |
| Incident with staff account revocation and "end all sessions", procedure 5 | AC-188, R-299 | E1 | NOT RUN |
| Emergency maintenance, procedure 6 | R-299 | E1 | NOT RUN |
| Rollback to WordPress, 7D (staging hostname) | AC-048 | E1 | NOT RUN |
| All of the above run by the designated administrator from this document alone, once the placeholder commands are written | R-029 | E1 and the restore target | NOT RUN |

A rehearsal that cannot run passes only by an owner D-, which this runbook proposes and never records as granted.

## 11. Applied or prepared

The procedures that apply now (N1 to N3) depend on the local CI the orchestrator is building; they have not been rehearsed. Every later procedure is prepared, not applied: no environment exists, and nothing was deployed, restored or changed. Applied: no.
