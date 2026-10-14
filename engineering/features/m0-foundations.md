schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T07:40Z
status: proposed
based-on: requirements/cross-cutting.md@1, requirements/m0-m1.md@1, reports/audit-2026-09-23.md
writer: eng-scope (INTENDED facet)

# Features: Milestone 0, foundations

Milestone 0 is discovery and technical setup (PRD 31): the build-ready foundation. These are platform features: they carry AC- ids so their completion can be verified, and each is a prerequisite of Version 1. Form: `templates/feature-record.md` of eng-scope. Tags: DECIDED rests on a D-; ASSUMED rests on the owner's documents until the scope approval D-; UNKNOWN carries a U-.

```
F-001 | name: Project map | state: Verified (2026-10-05, reports/verification-2026-10-05.md; AC-001 reworded in D-091) | hold: none
class: MVP or Version 1 (platform) | critical: no | journey step: none; required by a constraint (R-009)
source: the owner, this session, D-010
1 user: the owner, Ahmed Azim and every agent session working in the repository | DECIDED
2 problem: files, records and decisions lose their connections as a project grows, and nobody sees what changed where | DECIDED (D-010)
3 value: the screens and workflows, and beneath them every file, its connections and its history, visible in one Obsidian vault from day one | DECIDED (D-091)
4 trigger: any git commit, merge or rebase, or a manual build; never checkout | DECIDED (D-042)
5 workflow: git hook or manual run, then build from the committed content, then map/ is rewritten and committed as a separate map-only commit, then the owner opens it in Obsidian | DECIDED (D-042)
6 expected result: map/Home.md, one note per screen, workflow and committed file, monthly change logs and a mind-map canvas, rebuilt identically each run | DECIDED (D-091)
7 dependencies: none (it is the first slice)
  domains touched: data: none, the map is generated and not stored | delivery: none, local hooks only, searched 1 of 1 hook folder | dependency: none, Node built-ins only | observability: none | rollout: none
8 business rules: R-009, R-060 | DECIDED
9 acceptance criteria: AC-001
10 MVP status: Version 1 platform feature, because R-009 requires it from day one | DECIDED
11 future status: not deferred. Later: a CI check that the build succeeds, and code-import resolution for TypeScript path aliases once the application exists
12 risk: low; a wrong connection misleads a reader but loses nothing | ASSUMED
13 uncertainty: none (A-002 superseded by D-042)
refs: R-009, R-060, AC-001, D-010, D-042, D-091, A-002
```

```
F-002 | name: Repository, local development and continuous integration | state: Verified (2026-10-03, reports/verification-2026-10-03.md section 3; built 2026-09-24 on dev-ahmed; local CI under D-043, the GitHub Actions part of AC-002 waits for DS-4) | hold: none
class: MVP or Version 1 (platform) | critical: yes | journey step: prerequisite of every journey
source: PRD 27.1, PRD 27.2, PRD 31 (Milestone 0); D-004
1 user: developers (the owner, Ahmed Azim) | ASSUMED (owner-documented)
2 problem: nothing can be built, tested or reviewed consistently without a shared repository, a reproducible local setup and automatic checks | ASSUMED
3 value: every change is checked before it merges; protected branches keep production safe | ASSUMED
4 trigger: a pull request, or a developer starting work | ASSUMED
5 workflow: clone, start local services, develop on a developer branch, open a pull request, CI runs lint, types and tests, review, merge | ASSUMED (the branch pair exists: sync-dev skill)
6 expected result: a green pull request is mergeable; a red one is not | ASSUMED
7 dependencies: none. Needs the GitHub repository (exists: code-imanacademy/iman-academy-digital-platform)
  domains touched: delivery: touched, introduces the first pipeline (R-061) | dependency: touched, introduces the first manifest and lockfile | data: touched, introduces the local database | observability: none | rollout: none
8 business rules: R-061, R-040, R-041 | ASSUMED
9 acceptance criteria: AC-002, AC-004
10 MVP status: Version 1 platform feature, prerequisite of every other feature | ASSUMED
11 future status: not deferred
12 risk: a secret committed early is hard to remove from history (critical) | ASSUMED
13 uncertainty: none open
refs: R-061, R-040, R-041, AC-002, AC-004, D-004, D-053, D-054, D-055; built in package.json, docker-compose.yml, src/payload.config.ts, src/modules/system/env.ts, tests/int/payload.int.test.ts (2026-09-24)
```

```
F-003 | name: Staging and production environments, deployment and rollback | state: In progress (staging built 2026-09-26 on the dev-ahmed PC: image, iadp_staging, deploy and rollback in release-runbook.md N4; D-074, D-075. Production waits for the VPS, D-064) | hold: none
class: MVP or Version 1 (platform) | critical: yes | journey step: prerequisite of J1, J2, J3
source: PRD 27; D-004
1 user: the designated administrator (today the owner, Clarification A3) | ASSUMED
2 problem: a hand-built server cannot be rebuilt, rolled back or handed over | ASSUMED
3 value: repeatable releases, an isolated staging copy, a documented rollback that a non-developer can run (R-029) | ASSUMED
4 trigger: a merge to the release branch, or the administrator starting a release | ASSUMED
5 workflow: build image, deploy to staging, verify, promote the same image to production, roll back on failure | ASSUMED (the mechanism, Coolify or Docker Compose, is eng-devsecops and eng-architect)
6 expected result: production runs the verified image; the previous release can be restored | ASSUMED
7 dependencies: needs F-002 (blocking), U-011 (blocking before production, open), U-012 (soft, open)
  domains touched: delivery: touched (R-062) | data: touched, database migrations run in releases (PRD 27.2) | observability: touched, uptime signal for R-020 | dependency: touched, base images | rollout: none
8 business rules: R-062, R-053, R-029 | ASSUMED
9 acceptance criteria: AC-003, AC-004
10 MVP status: Version 1 platform feature | ASSUMED
11 future status: not deferred
12 risk: staging holding real personal data would break R-041 (critical) | ASSUMED
13 uncertainty: U-011 recovery objectives; U-012 availability measurement
refs: R-062, R-053, R-029, AC-003, AC-004, U-011, U-012
```

```
F-004 | name: Backups and restore | state: Proposed | hold: none
class: MVP or Version 1 (platform) | critical: yes | journey step: required by R-021 and R-053
source: PRD 21.1, PRD 27.3, PRD 29
1 user: the designated administrator | ASSUMED
2 problem: without tested backups a failure loses published content and, later, personal and payment records | ASSUMED
3 value: recovery within the owner's tolerable outage and loss | UNKNOWN (U-011)
4 trigger: a schedule; a failure; a rehearsal | ASSUMED
5 workflow: automated database and file backups, encrypted copy to a second failure domain (Google Workspace is one allowed destination, PRD 21.1), scheduled restore test | ASSUMED
6 expected result: a restore reproduces the site and its counts (AC-005) | ASSUMED
7 dependencies: needs F-003 (blocking), U-011 (blocking before production, open), U-013 (soft: may restrict where backups of personal data live)
  domains touched: data: touched, backup and restore path (R-063) | delivery: touched | observability: touched, a failed backup must be noticed | dependency: none | rollout: none
8 business rules: R-063, R-021 | ASSUMED, UNKNOWN for the objectives
9 acceptance criteria: AC-005
10 MVP status: Version 1 platform feature | ASSUMED
11 future status: not deferred
12 risk: an untested backup is found broken during an incident (critical) | ASSUMED
13 uncertainty: U-011
refs: R-063, R-021, AC-005, U-011
```

```
F-005 | name: Migration inventory and disposition register | state: Slices A and B built, AC-006 passes; the inventory table MG-019 on staging 2026-10-14 at 03bb040 (A-058: `pnpm inventory:load` fills migration_inventory_item from engineering/migration/, 1,047 of 1,047 rows, a re-run changes 0; `pnpm inventory:table-check` counts each kind N of M against the files and links 112 of 112 redirect and merge rows to their one redirect; read-only in the admin; reports/verification-2026-10-14.md section 1) (2026-09-30: slice B, pnpm inventory:from-package, adds from the import package the addresses the crawl could not see, keyed so a re-run adds nothing: 42 flat slugs WordPress redirects to their /en/ page today (D-084), 14 old post slugs to their story (D-085), 9 old event addresses to their news item (D-070), and the 20 media rows the crawl missed; 3 old slugs shared by two posts each are left out and listed in reports/verification-2026-09-30.md section 6; pnpm inventory:check: every class N of N, media 863 of 863, 1,044 of 1,044 rows with a disposition and approval. Slice A: 2026-09-30 on dev-ahmed: the owner's dispositions D-084 and D-085 recorded in engineering/migration/ as three new columns, disposition, target_url and approval, by pnpm inventory:dispose, which fills only empty rows so a hand change survives a refresh: 959 of 959 rows, url-inventory 115 (keep 71, merge 3, redirect 41), media 843 keep, downloads 1 keep; pnpm inventory:check (AC-006) passes every class but media, 843 of 863, the 20 the crawl could not see; pnpm redirects:load loads the 44 redirect and merge rows of the main site into the redirect table (origin import, keyed by inventory key); 13 unit tests. Not yet: the 20 media rows and the legacy redirecting slugs, both from the import package (D-068); the inventory table MG-019) | hold: none (U-005 answered by D-084)
class: MVP or Version 1 | critical: yes | journey step: J3.1
source: PRD 7.3, PRD 28; .claude/rules/wordpress-migration.md; reports/audit-2026-09-23.md
1 user: the owner (decides dispositions), content staff, developers | DECIDED (the rule)
2 problem: a page left out of the inventory silently disappears at cutover | DECIDED
3 value: every current URL, file, form and redirect has a recorded fate before launch | DECIDED
4 trigger: Milestone 0 start; refreshed at the content freeze | ASSUMED
5 workflow: crawl and export (done in part: engineering/migration/), add the legacy redirecting slugs and the full WordPress export (U-001), propose dispositions, owner approves, freeze, final refresh | ASSUMED
6 expected result: AC-006 passes: every class counted N of M and every row dispositioned with approval | DECIDED
7 dependencies: needs U-001 (blocking for full coverage, open: 20 media rows, non-public pages and form fields are only visible with WordPress access), U-005 (blocking the approval, open)
  domains touched: data: touched, migration source data | delivery: none | dependency: none | observability: none | rollout: none
8 business rules: R-064 | DECIDED
9 acceptance criteria: AC-006
10 MVP status: Version 1, because J3 cannot complete without it | DECIDED
11 future status: not deferred
12 risk: dispositions decided late push the cutover date | ASSUMED
13 uncertainty: U-001, U-005; the legacy redirecting slugs are not yet in the inventory (finding, section 26 of scope.md)
refs: R-064, AC-006, U-001, U-005
```

```
F-006 | name: Public media storage and CDN | state: Deferred to before cutover by the owner (D-088, 2026-10-01): no purchase during development; options and recommendation in reports/media-cdn-options-2026-10-01.md | hold: none
class: MVP or Version 1 (platform) | critical: no | journey step: prerequisite of F-020
source: PRD 6, PRD 21.2, PRD 31 (Milestone 0 proof of concept), PRD 34
1 user: visitors (fast images); content staff (uploads) | ASSUMED
2 problem: 863 media items need predictable caching and optimisation; Drive is not a suitable public origin (PRD 21.2) | ASSUMED
3 value: fast pages (R-022) at a known cost | ASSUMED
4 trigger: Milestone 0 proof of concept | ASSUMED
5 workflow: measure two or three options, record the decision as a D- by eng-architect | ASSUMED
6 expected result: AC-007 | ASSUMED
7 dependencies: needs F-003 (soft), U-013 (soft: where public images may be hosted is unlikely to be restricted, but student images are personal data)
  domains touched: dependency: touched, a provider | delivery: touched | data: touched, media storage | observability: none | rollout: none
8 business rules: R-065 | ASSUMED
9 acceptance criteria: AC-007
10 MVP status: Version 1 platform feature, prerequisite of F-020 | ASSUMED
11 future status: not deferred
12 risk: a metered CDN cost surprise | ASSUMED
13 uncertainty: cost cap not given (non-blocking; the decision record states it for the owner)
refs: R-065, AC-007
```

```
F-007 | name: Payment gateway selection | state: Proposed | hold: Needs Decision (U-026, U-027)
class: Required after MVP (Milestone 0 work that serves Milestone 2) | critical: yes | journey step: none in Version 1
source: PRD 22, PRD 31 (Milestone 0 proof of concept), PRD 34
1 user: the owner; later donors, buyers and applicants | ASSUMED
2 problem: every Milestone 2 feature waits on the gateway, and onboarding a merchant account takes time | ASSUMED
3 value: Milestone 2 can start on a known provider | ASSUMED
4 trigger: Milestone 0 | ASSUMED
5 workflow: shortlist, sandbox test of signed webhooks and duplicates, decision record | ASSUMED
6 expected result: AC-008 | ASSUMED
7 dependencies: needs U-026 (blocking, open), U-027 (blocking, open), U-028 (soft), U-032 FUN1 legal entity (blocking: which merchant account), F-002 (soft)
  domains touched: dependency: touched, a payment provider | data: touched later | delivery: touched later (webhook endpoint) | observability: none yet | rollout: none
  deferral type: temporarily deferred for build; the selection itself runs in Milestone 0 | revisit trigger: owner answers PAY1 and PAY2 | structural: no | instruction to eng-architect: do not build the adapter yet
8 business rules: R-066 | ASSUMED
9 acceptance criteria: AC-008
10 MVP status: not Version 1; placed in Milestone 0 by PRD 31 because merchant onboarding is slow | ASSUMED
11 future status: feeds F-038
12 risk: a gateway without signed webhooks cannot meet R-026 (critical) | ASSUMED
13 uncertainty: U-026, U-027, U-028, and the legal entity (see F-039)
refs: R-066, AC-008, U-026, U-027
```
