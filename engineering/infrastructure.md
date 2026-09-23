schema: 1
version: 2
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:54Z
revised: 2026-09-23T10:35Z (re-review corrections, reports/review-delivery-2026-09-23-2.md)
status: proposed
based-on: architecture.md@2 (sections 3, 7, 9, 10, 12, 13, 14), decisions-architecture.md (D-014 to D-041 proposed; D-045 DECIDED; D-046 to D-050 proposed), decisions.md (D-002, D-003, D-004, D-012, D-013, D-042, D-043, D-044 DECIDED; A-044), reports/review-delivery-2026-09-23.md (RF-A1 to RF-A27, RF-B1, RF-B7, RF-B10), migration-plan.md@1 (sections 4 and 12), telemetry.md@1 (TS-014, Q-T4), features/m0-foundations.md@1 (F-002, F-003, F-004), requirements/cross-cutting.md@1, requirements/m0-m1.md@1, open-questions/m0-m1.md@1, .claude/skills/sync-dev/SKILL.md, .githooks/, .gitattributes, tools/project-map/README.md, repository at 0b4182c
writer: eng-devsecops

# Infrastructure specification (INFRASTRUCTURE_SPEC)

This is the delivery design for D-027: how the platform is built, checked, stored, deployed, exposed and recovered. Version 2 splits it into two periods, because the owner decided on 2026-09-23 that there is no GitHub Organization plan yet and no central VPS (D-043):

- **Now (the interim period of D-043).** Ahmed Azim and the owner each develop on their own PC with a local PostgreSQL database, push to their developer branch and sync through the sync-dev skill. The checks a CI would run run locally, in a pre-push hook. The project map is rebuilt and committed after every commit, merge and sync (D-042). `main` is reached only by a pull request the owner merges, and that rule is procedural because GitHub cannot enforce it on the current plan. Sections 1 and 2 describe this period.
- **Later (once the Organization plan of DS-4 and the hosts of U-018 exist).** Staging (E1) and production (E3) hosts, the image pipeline, GitHub-side protection, environment secrets and backups. Sections 3 to 12 describe this period. None of it exists, and none of it is built before its precondition is met.

Every statement carries a status. DECIDED rests on an owner decision in `decisions.md` or `decisions-architecture.md` (D-002 to D-004, D-042 to D-045). The other architecture records are proposed, so anything resting on them is proposed too. A number with no owner source is marked "proposed" or UNKNOWN. The delivery decisions this spec needs are DS-1 to DS-16 in section 13; the orchestrator allocates their D- ids. No delivery decision here is taken until the owner answers.

Tier: T3, set by scope.md (children's data and money come later, and the platform holds personal data from Milestone 1). At T3 each artifact gets an independent review, the deploy and the rollback are rehearsed before production, and the owner signs every production step.

## Changes in version 2

| Key | How it is addressed |
| --- | --- |
| RF-A1 | Backups run under a separate backup role with SELECT on every table, secret columns included, and no write privilege (D-045; sections 7 and 10). The read-only role serves reporting and read-only checks only |
| RF-A2 | Split into now and later. Branch protection, rulesets, CODEOWNERS enforcement, environment secrets and deployment-branch policies are future items until DS-4; the pull-request rule for `main` is procedural meanwhile (D-043; sections 2 and 9). Whether the account `code-imanacademy` is an organisation or a user is UNKNOWN (DS-4) |
| RF-A3 | No staging host exists (D-043), so this is recorded as a requirement for when one does: the staging deploy credential never lives in GitHub; the staging host pulls the verified digest itself (DS-13), or, if a push deploy is chosen, the credential is scoped by a deployment-branch policy to `main` and a forced command on the host (section 6) |
| RF-A4 | Procedural period: a pull request opened by the owner gets a recorded review from Ahmed Azim before the owner merges it; sync-dev mixes authorship, so the rule follows the person who opens the pull request (section 2.3). Later: CODEOWNERS names a second code owner so an owner-opened pull request can merge (DS-14) |
| RF-A5 | The production host gets an append-only backup credential that can add snapshots but not delete them; pruning runs elsewhere with its own credential; the destination keeps an immutable copy (DS-6, section 10) |
| RF-A6 | The restore rehearsal runs on a separate restore target that holds its own read credential for the backup destination, proves sign-in with a second factor after restore, and a total-host-loss procedure is added (section 10; release-runbook.md 4B, 4C) |
| RF-A7 | Staging holds only content already public on iman.academy and synthetic data; production data never reaches staging, and developer staging access never covers the restore target (D-044; sections 3 and 10) |
| RF-A8 | Emergency sign-out is two audited application actions; the sign-in secret is not rotated for it and a direct database edit is never the fallback (D-046; release-runbook.md procedure 5) |
| RF-A9 | The page cache belongs to `web`; `web` revalidates in the same request, and `worker` only retries through an internal endpoint on `web` that the proxy never routes; student images live in the `public-consent` zone with object versioning off (D-047; sections 3 and 5) |
| RF-A10 | Public pages use a hash-based CSP and stay static; a per-request nonce is used only on the admin panel and sign-in (D-048, A-044; section 11) |
| RF-A11 | Backup retention is UNKNOWN (U-013, U-011); the 14/8/12 schedule is proposed (DS-15) and no pruning runs until the owner decides (section 10) |
| RF-A12 | The pre-migration backup is verified by per-table row counts and checksums against the source, as migration-plan.md section 12 requires (section 10; release-runbook.md 1B step 3) |
| RF-A13 | Rollback path B now names the switch of `web` and `worker` to the restored database and the export of writes made after the backup (release-runbook.md procedure 2) |
| RF-A14 | D-042 is described: GitHub merges run no hooks, so the map on `main` is the map the developer branch carried, which is expected; `.githooks/`, `.gitattributes` and `tools/` join the owner-reviewed paths (sections 2.2, 2.3, 9) |
| RF-A15 | Every number without an owner source is labelled "proposed" or UNKNOWN (registry retention, HSTS values, backup retention, timings) |
| RF-A16 | Addressed in release-runbook.md (glossary, "the owner or the designated administrator", placeholder commands marked for Milestone 0) |
| RF-A17 | The weekly scan reads the production digest from the committed release record; release tags are created by the owner's promotion step and protected procedurally until a ruleset exists (sections 4 and 8) |
| RF-A18 | Addressed in dependencies.md: separate owner decisions for base images, backup binaries and sharp's LGPL library |
| RF-A19 | Addressed in dependencies.md: every licence claim carries the command and version read; DP-071 is no longer counted verified |
| RF-A20 | Addressed in dependencies.md: provenance status recorded for every pipeline binary and image |
| RF-A21 | Every production action depends on the owner alone. A named stand-in for an S1 incident is an owner question (DS-16; section 12) |
| RF-A22 | The registry pull credential must belong to an Academy-owned machine identity, never a person's own token (section 4) |
| RF-A23 | Addressed in release-runbook.md (header cites migration-plan.md@2 and telemetry.md@2) |
| RF-A24 | The PostgreSQL major version is UNKNOWN until Payload support is proved; 17 is proposed for every environment until 18 is proved (section 3; dependencies.md DP-053) |
| RF-A25 | No reporting service exists. The read-only credential's only consumer in Milestone 1 is the read-only checks of eng-data and eng-verify; a reporting consumer is routed to eng-architect (section 7) |
| RF-A26 | The database dump and the media copy are taken in a fixed order with both times recorded, and the restore check resolves every file reference to a stored object (section 10) |
| RF-A27 | Each feasibility claim is now UNKNOWN with its check: the education offer, CodeQL at no cost (the CodeQL terms read this session do not grant use on a private codebase), environment secrets, and start-then-stop under Compose (sections 5, 13) |
| RF-B1 | Same fix as RF-A1: the read-only role is denied every secret-class column, so reporting never reads secrets (D-045; section 7) |
| RF-B7 | A production backup is never restored to staging; the rehearsal runs on the restore target (D-044; section 10) |
| RF-B10 | Addressed in release-runbook.md section 9: abort thresholds cite telemetry.md Q-T4 and are proposed, not in force |

## 1. Now: local development on each developer PC (E0)

Two E0 environments exist in the interim period, one per developer PC. Neither is shared, and neither holds anything but synthetic data (R-041).

| Item | Each developer PC |
| --- | --- |
| Who | the owner (branch `dev-azim`) and Ahmed Azim (branch `dev-ahmed`) |
| Database | a local PostgreSQL, one per PC, reachable only from that PC. The major version is the one section 3 names for every environment (proposed 17; UNKNOWN until Payload support for 18 is proved). OBSERVED on the owner's PC on 2026-09-23: a PostgreSQL 17 installation on the path, Node.js 24.13.1, Git 2.53.0, a Docker client 29.6.1. Ahmed Azim's PC: UNKNOWN |
| Data | synthetic only. No WordPress export, no production dump, no real person's data, ever (R-041; wordpress-migration.md) |
| Secrets | the developer's own `.env` file, ignored by git (`.gitignore` lists `.env` and `.env.*` and keeps `.env.example`), holding synthetic development values only (environments.md section 4) |
| Hooks | `tools/project-map/setup.mjs`, run once per clone (sync-dev runs it for whoever syncs), sets `core.hooksPath` to `.githooks/` and the `merge=ours` driver for `map/` |
| Checks | the local CI of section 2.1, run by the pre-push hook |

## 2. Now: local CI, the project map and the pull-request rule

### 2.1 The local CI

The checks a hosted CI would run run on each developer PC before anything leaves it (D-043). The orchestrator is building these files now; this spec describes them and does not write them.

- `.githooks/pre-push` runs `node tools/ci/local-ci.mjs`. A failing stage stops the script with a non-zero exit, and the hook refuses the push.
- `node tools/ci/local-ci.mjs --list` prints the stages.
- Bypassing it (`git push --no-verify`) needs the owner's explicit approval for that occasion, as the project rules say (common-contract.md section 12, "Never bypass"). A bypassed push is recorded with the reason, and the next push runs the full CI.

| Stage | What it runs | Blocks the push when | Status |
| --- | --- | --- | --- |
| a. Project map tests | `node --test tools/project-map/build.test.mjs` | any test fails | being built now |
| b. Map freshness | the map built in process from the pushed commit (the `build` function of `tools/project-map/build.mjs`, nothing written), compared with the committed `map/`; a push that also sends a branch other than the checked-out one fails with a message to push it from its own checkout | any difference, so no push carries a stale map | being built now |
| c. Secret scan | the commits being pushed, scanned by the gitleaks binary (DP-059) when it is installed, and by a built-in pattern check in the script otherwise | any finding; the finding is reported by file and line, never by value | being built now |
| d. Application stages | lint and format, type check, unit tests, and integration tests against the developer's local database with synthetic data, including the grant tests of D-045 and D-049 | any failure | listed already as the script's fourth stage (`pnpm run ci:local`, the project package manager of DP-031; the stage list OBSERVED from `--list` on 2026-09-23); its checks are written in Milestone 0 once the application exists (F-002) |

Limits of the interim period, stated plainly:

- The local CI is only as strong as the PC it runs on. A clone without `setup.mjs`, or a push with `--no-verify`, skips it, and GitHub cannot refuse such a push. The owner's review of each pull request into `main` is the backstop (section 2.3).
- gitleaks is not installed on the owner's PC today (OBSERVED 2026-09-23: not on the path), so stage c would run the built-in pattern check, which recognises fewer secret shapes than gitleaks. Recommended: install gitleaks on both PCs at the pinned version, checked against its published checksum (dependencies.md DP-059). Finding DSF-9.
- The scan covers the commits being pushed, not the whole history. A full-history scan runs once when F-002 sets up the repository checks, and again at each milestone.
- When a central VPS exists, the local CI moves to it, as in the owner's other projects (D-043), and the pre-push hook stays as the fast first check.

### 2.2 The project map on every branch (D-042)

After every commit, merge and rebase on either PC, the hooks in `.githooks/` rebuild `map/` from the committed content and record it as a separate map-only commit ("chore(map): update the project map"). `.gitattributes` marks `map/**` as `merge=ours`, so a local merge keeps one side and the post-merge hook rebuilds it. Stage b of the local CI refuses a push whose map is stale.

A merge made on GitHub (the pull-request merge button) runs no hook and ignores the local merge driver. That has two consequences, both expected:

- The map committed on `main` is the map the developer branch carried at the merge. Because the developer branch's map was rebuilt from that branch's content, and the merge brings exactly that content to `main`, the map matches `main` whenever the branch was synced and up to date with `main`. Nobody commits a map to `main` by hand.
- If `main` and the developer branch both changed `map/` since they last met, GitHub reports a conflict in `map/`. It is never resolved in the web editor. The owner (or the developer who opened the pull request) merges `origin/main` into the developer branch locally, where the post-merge hook rebuilds the map, pushes the branch through the local CI, and the pull request becomes clean. This reads `main` and never writes it.

### 2.3 The pull-request rule for `main` in the procedural period

GitHub refused branch protection on this repository on 2026-09-23 (D-043), so nothing technical stops a direct push to `main`. The rule is procedural until DS-4 is settled:

1. Nobody pushes to `main`. Work reaches it only through a pull request from `dev-ahmed` or `dev-azim` (or an `eng/WF-*` branch), opened after a sync and a passing local CI.
2. The owner merges every pull request into `main`, with a merge commit, never a squash, so the developer branches and `main` keep one history.
3. Review. A pull request opened by Ahmed Azim is reviewed and merged by the owner. A pull request opened by the owner gets a review from Ahmed Azim, recorded on the pull request, before the owner merges it. The rule follows the person who opens the pull request, because sync-dev merges both developers' commits into both branches and every pull request carries both authors' work (RF-A4).
4. Owner-reviewed paths. A change to `.github/`, `Dockerfile`, `deploy/`, the migrations folder, `.claude/`, `.githooks/`, `.gitattributes`, `tools/` or `.gitignore` is named in the pull-request description, and the owner confirms reading it before merging. These are the paths CODEOWNERS will enforce later (section 9).
5. A direct push to `main` found afterwards is reported to the owner as a finding, and the owner decides whether to keep or revert it. Nobody rewrites `main`'s history to hide it.

The interim accepted risk is the owner's own (D-043): `main` is protected by procedure, not by GitHub.

## 3. Later: runtime and topology

Runtime kind: containers on two virtual private servers, one for staging (E1) and one for production (E3), each running Docker Engine with Docker Compose (D-004, DECIDED; D-027, proposed). The VPS plans and the account that holds them are open (U-018). No hostname, address or account id is recorded here or anywhere in the repository. A third, temporary place, the restore target of section 10, exists only during a restore rehearsal (D-044).

Services on each host. One Compose project per host, the same definition on both, with per-environment values supplied from the host (section 6).

| Service | Image | What it does | Stateful | Replaceable |
| --- | --- | --- | --- | --- |
| proxy | Traefik v3 (DS-2; DP-054), pinned by digest | TLS termination with automatic certificates, HTTP to HTTPS redirect, static security headers, rate limits, routing by hostname to `web`. It never routes the internal revalidation path (D-047) | yes: its certificate store volume holds TLS private keys | yes, if the certificate volume is kept |
| web | the application image, role `web` | Next.js with Payload: public pages, admin panel, form endpoint, health endpoint. It owns the page cache and revalidates affected paths in the same request that unpublishes (D-047). It serves `public-consent` images only through an application route that checks consent on every request | no | yes, by digest |
| worker | the application image, role `worker` | Payload jobs queue and schedules only (D-026): scheduled publishing through the workflow service (D-038), outbox sending (D-025), import runs through the workflow (D-050), and retries of failed revalidation through `web`'s internal endpoint (D-047). It holds no page cache of its own | no (its state is in PostgreSQL) | yes, by digest |
| migrate | the application image, role `migrate`, one-shot | Payload migrations, run as the release step before traffic moves, under the owner database role (D-045) | no | runs and exits |
| db | PostgreSQL official image (DP-053), pinned by digest. Major version UNKNOWN: Payload's support for 18 is unproved, so 17 is proposed for every environment, the developer PCs included, until the F-002 integration tests prove 18 (RF-A24) | the one database (D-003) | yes: data volume | no. Never recreated without a verified backup and its own approval |
| backup | a small backup image with the PostgreSQL client and restic (DP-057), pinned by digest, run on a schedule | nightly logical dump under the backup role (D-045), media copy, encrypted upload to the second failure domain with an append-only credential (DS-6) | no (its repository is off-host) | yes |

Exactly one `worker` runs per environment, because a scheduler must not run twice (R-052). Milestone 1 runs one `web` container per environment on one host. A second `web` replica later needs a shared Next.js cache handler, because the page cache and its revalidation live in the `web` process (D-028, D-047). That is recorded as a limit, not built (DSF-6).

Networks. `edge` joins `proxy` and `web`. `backend` joins `web`, `worker`, `migrate`, `db` and `backup`. Only `proxy` publishes ports (80 and 443). `db` publishes no port on any interface; an administrator reaches it through the host (release-runbook.md, 0.4). `worker` reaches `web`'s internal revalidation endpoint over `backend`, authenticated by a shared secret (environments.md section 4); the proxy has no route to that path, and a test in F-003 proves a request to it from outside is refused. `web` and `worker` need outbound access for Google sign-in (D-017), the email provider (U-009), the bot check (U-094) and the media store (F-006). Outbound access is not restricted by destination in Milestone 1 (DSF-7).

Volumes. `db-data` (stateful, backed up), `proxy-certs` (stateful, secret-bearing, not backed up: certificates are re-issued), and `media-local` only if F-006 keeps media on the host. The media zones follow D-022, D-035 and D-047: `public-media` (versioned, write-once file references) and `public-consent` (student images, object versioning off, so a withdrawn image is deleted and not kept as an old version). The store behind each zone is decided by the F-006 proof of concept (AC-007).

Host baseline, the same on both hosts (ASSUMED until U-018 names the plans): a supported long-term-support Linux distribution; SSH by key only, password login and root login disabled; a firewall that admits 80 and 443 from anywhere and 22 only as DS-11 and environments.md say; automatic security updates for the host packages; time synchronisation; Docker log rotation with a size cap per container so logs cannot fill the disk; no developer tools and no source checkout on production. Membership of the `docker` group is equivalent to root on that host, so only the deploy identity and the owner hold it.

## 4. Later: image build and artifact management

One image, built once per commit on `main`, promoted by digest from staging to production and never rebuilt per environment. The role is chosen by the container command (`web`, `worker`, `migrate`), which Develop's run notes name. This spec does not invent those commands.

Build definition (a `Dockerfile` at the repository root, written in F-002):

1. Base image: Node.js 24 LTS on a slim Debian base (DP-052), pinned by digest. Node 24 is in active long-term support until 2026-10-20 and in maintenance until 2028-04-30 (OBSERVED, the Node.js release schedule, read 2026-09-23). Payload 3.90.1 declares Node `^18.20.2 || >=20.9.0` (OBSERVED, registry). Moving to Node 26 is a later DP- update after it reaches LTS and passes the cooldown. A base image is accepted only by the owner decision of dependencies.md DPX-5.
2. Dependency stage: `pnpm install --frozen-lockfile` with lifecycle scripts off until each required script is read and accepted (dependencies.md, policy). The install fails when the lockfile and the manifest disagree.
3. Build stage: `next build` with standalone output. The build must not need any staging or production secret, and must not connect to a staging or production database. If the build pre-renders pages from Payload, it gets an ephemeral PostgreSQL with synthetic seed data inside the build, never a real one (DSF-3).
4. Fonts come from pinned packages in the lockfile (dependencies.md, DP-041 onwards), so the build fetches nothing from a font service.
5. Runtime stage: the standalone output and production dependencies only. No compiler, test tool or package manager. Runs as a non-root user with a fixed id. The root filesystem is read-only except the Next.js cache directory and a temporary directory, each a writable volume or tmpfs. A `HEALTHCHECK` calls the application's health endpoint. CPU and memory limits are set per service in the Compose file, sized with U-018.
6. Labels: the source revision (commit SHA) and the build time, in the standard OCI label keys.

Reproducibility. The pipeline builds the image twice from the same commit with the same pinned inputs and compares digests. A difference is explained in the build record and never ignored silently. Build-time timestamps are fixed from the commit time where the builder supports it.

Registry: a private container registry (DS-5). Only the pipeline on `main` pushes images. Hosts pull with a read-only credential that belongs to an Academy-owned machine identity, never a person's own token (RF-A22), so it survives a person leaving. Every deploy names the image by digest, never by tag. Retention (proposed, no owner source): keep every digest that ran in production in the last 90 days, plus the last 20 builds of `main`; never delete the current or the previous production digest.

The release record. Each production promotion writes a release record, committed through a pull request under `engineering/releases/`, holding the digest, the commit, the migration head, the backup snapshot id and the approval reference (release-runbook.md 1B step 10). It is the one place the current production digest is read from: the weekly scan of section 8 pulls that digest, and a rollback reads the previous one (RF-A17). The folder is created with the first release; nothing is written there now.

SBOM: one CycloneDX SBOM per image, generated from the image and the lockfile with syft (DP-063), kept with the build and cited in the release record as `path@digest`. It is required at release at T3. Publishing it outside the project is an A3 step.

Signing: the image carries no signature in the first design. T3 provenance asks for a signature or attestation, or an owner D- naming the shortfall (DS-12).

## 5. Later: reverse proxy, TLS and edge

Recommended proxy: Traefik v3 (DS-2). Reasons: it issues and renews certificates automatically, it has rate limiting and header middleware built in, and it is the default proxy of Coolify, so the runner-up of DS-1 stays cheap. Runner-up: Caddy 2, with the simpler configuration; its rate limiting needs a third-party module compiled into a custom build, so rate limits would then live only in the application.

- Hostnames in production: iman.academy, and trust.iman.academy when the owner publishes the Trust site (U-052; D-023 models it from the first migration). The www form of the main domain redirects permanently to iman.academy if DNS carries it (U-002). Staging hostnames are chosen with U-002 and are never written into the repository.
- TLS: automatic certificates from a public ACME certificate authority, renewed by the proxy. Certificates and keys stay in the `proxy-certs` volume and never leave the host. Renewal failure is an alert (eng-telemetry). HTTP redirects to HTTPS.
- Rate limits at the proxy: a general limit per client address on every route, a stricter one on the staff sign-in route (D-034) and on the form submission endpoint (D-030). The numbers are technical defaults set in F-003 and recorded in environments.md; none has an owner source yet (proposed).
- Client address: when a CDN proxy sits in front (U-094), the proxy trusts forwarded client-address headers only from that CDN's published address ranges.
- Staging is never public in effect. It is protected as DS-11 decides, and it sends `X-Robots-Tag: noindex` on every response and a disallow-all robots file.
- Caching and unpublishing (D-047). The proxy does not cache pages. `web` serves the cached public pages and revalidates by tag or path in the same request that unpublishes; for content with a consent or withdrawal flag, `web` also checks a small in-database availability list before serving a cached response. The worker only retries a revalidation that failed, by calling `web`'s internal endpoint; a retry still failing after its retries alerts the publishing role and the administrator (D-041). If U-094 brings in a CDN proxy, its purge runs from the worker with retries, and `public-consent` image responses carry a short cache lifetime that no CDN or proxy extends.
- Replacing `web` without downtime (DS-7). Start-then-stop under plain Compose is UNKNOWN (RF-A27): Compose recreates a service in place by default, so starting a second `web` beside the first needs either a scaled service with the old container stopped by the deploy script, or a separate blue and green service pair behind the proxy. F-003 proves one on staging before DS-7 is settled; until then a release may interrupt the site for the container's start time.
- Maintenance page: the proxy can serve a static maintenance page when `web` is stopped on purpose (release-runbook.md, procedure 6).

## 6. Later: delivery platform (DS-1) and secret handling

D-004 allows plain Docker Compose or Coolify. Both run the same image and the same services.

| | Plain Docker Compose, deployed by script (recommended) | Coolify (runner-up) |
| --- | --- | --- |
| Where the definition lives | `deploy/compose.yaml` and a small deploy script, versioned in the repository, reviewed by pull request | mostly in Coolify's own database and web interface |
| Components added | none beyond Docker and the proxy | a control plane (DP-056) with its own database, web login and updates, with root-level control of each host |
| Attack surface | SSH only | SSH plus Coolify's web panel, which must be protected with MFA and kept patched |
| Release and rollback | one scripted command with an image digest, from the runbook | buttons in the Coolify interface, easier for a non-developer administrator (R-029) |
| Drift risk | low: the host runs what the repository says | higher: settings changed in the interface are not in version control |
| Reversibility | move to Coolify later by importing the same Compose file | move off Coolify by running the same Compose file directly |

Recommendation: plain Docker Compose with a scripted deploy, because the whole delivery definition is reviewable code and there is no second privileged web application to secure at T3. Coolify becomes the better choice when the owner designates a non-developer administrator who must release and roll back without a terminal (R-029).

Secret handling. The list of secrets by name, consumer, store and scope is in environments.md section 4. No value appears in any file of this repository.

- Stores. E0: the developer's `.env`, synthetic values only. E1 and E3: one secrets directory per host, outside any checkout, readable only by root and the deploy identity, one file per secret, mounted into the one service that needs it as a Compose secret. Environment variables carry only values that are not secret, because they show up in `docker inspect` and in crash output. The master copy of every E3 secret is kept in the Academy's password manager under the owner's control (which tool is part of U-018).
- GitHub (future, after DS-4). The hosted CI holds no production secret. It holds nothing long-lived for staging either under the recommended DS-13, because the staging host pulls the verified digest itself. If the owner chooses a push deploy instead, the staging credential lives only in a GitHub environment `staging` whose deployment-branch policy admits `main` alone, is restricted on the host to the deploy command by a forced command, and becomes usable only once environments and branch policies are available on the plan (UNKNOWN until DS-4; RF-A3, RF-A27). Today no such credential exists, because no staging host exists.
- Scope. No secret is shared between staging and production. Each environment has its own database passwords, auth secrets, OAuth client, email credential, internal revalidation secret and backup credentials. The restore target holds none of production's secrets on disk except for the duration of a rehearsal (section 10).
- Injection. Only into the service that needs it: the owner database password only into `migrate` and the restore procedure, the backup role's password and the append-only backup credential only into `backup`, and so on.
- Never in a build argument, an image layer, a label, a log, an error page or client code (R-040). The container scan checks image layers; the local CI (now) and the pipeline (later) check commits.
- Rotation (proposed: yearly, the architecture's design default) and whenever a person with access leaves, in this order: list consumers, create the new value inside the store, move each consumer, verify, revoke the old one. Each rotation in staging or production is an A3 step. Rotation is never used as an emergency sign-out (D-046).
- A secret seen in a log, a diff or an artifact is a stop-the-line event: report where it is, never the value, and rotate it.

## 7. Database roles (D-045) and which process uses which

eng-data writes the grants into the baseline migration, with default privileges per role so a new table gets the same split. DevSecOps provisions the roles, their credentials and which container receives which credential. The same four roles exist in every environment, the developer PCs included, so the grant tests run locally.

| Role | Owns and may do | Used by | Credential |
| --- | --- | --- | --- |
| owner (proposed name `iadp_owner`) | owns every table, sequence and schema; runs DDL | `migrate` only, during the release step; a restore into a fresh database | owner password, per environment; mounted only into `migrate` and the restore procedure |
| application (`iadp_app`) | not an owner; SELECT, INSERT, UPDATE, DELETE on ordinary tables; INSERT and SELECT only on `audit_event`, the other ledgers and the history tables of D-049 (configuration history, workflow events, the outbox); reads secret columns only through the identity module; no DDL | `web` and `worker` | application password, per environment |
| backup (`iadp_backup`) | SELECT on every table and sequence, secret columns included; no write privilege of any kind | the `backup` service only | backup role password, per environment; mounted only into `backup` |
| read-only (`iadp_readonly`) | SELECT on every table, with every secret-class column revoked explicitly (a grant test proves it); no write privilege | the read-only checks of eng-data and eng-verify in Milestone 1. No reporting service exists; D-039 option 1's reporting view gets its consumer from eng-architect (RF-A25) | read-only password, per environment |
| bootstrap superuser | the PostgreSQL image's initial superuser | only at database creation, to create the four roles; the break-glass path | bootstrap password, host secrets directory and password manager; never mounted into an application container |

The four roles have no superuser, no database creation, no role creation and no row-level-security bypass. The bootstrap superuser exists because the database image creates it, and it is confined to provisioning and break-glass (DSF-5). A dump taken by the backup role restores only through the owner role into an empty database (release-runbook.md 4B), after which the grants are re-applied from the baseline migration and the grant tests are run against the restored database.

## 8. Later: hosted CI pipeline

Which platform runs the pipeline later is open: GitHub-hosted runners once the Organization plan exists (DS-4), or the central VPS, which D-043 names as the place the local CI moves to. The stages are the same either way. Every third-party action is pinned by full commit SHA and every image by digest. A failure in any stage from 1 to 12 blocks every later stage and blocks the merge (R-061, AC-002).

| No | Stage | What it runs and must show | Blocks on | Class |
| --- | --- | --- | --- | --- |
| 1 | Checkout and pin check | every action reference is a commit SHA and every image a digest | an unpinned reference | E0 |
| 2 | Secret scan | gitleaks binary (DP-059) over the tree and the full history; files scanned counted (AC-004) | any finding | E0 |
| 3 | Install | `pnpm install --frozen-lockfile`, scripts limited as the policy allows | lockfile and manifest disagree | E0 |
| 4 | Lint and format | ESLint with the module import-boundary rule (D-014; DP-029), Prettier, lint of the Compose file and the Dockerfile | any error | E0 |
| 5 | Type check | `tsc --noEmit` | any error | E0 |
| 6 | Unit tests | the unit runner (DP-024) | any failure | E0 |
| 7 | Integration tests with PostgreSQL | a real PostgreSQL of the chosen major version, migrations from empty, including the grant tests of D-045 and D-049 (AC-037) | any failure | E0 |
| 8 | End-to-end with accessibility scan | the browser runner (DP-025) against the built application and a job-local database with synthetic content; the accessibility scanner (DP-026) on every page visited | any failure; any serious or critical accessibility violation (R-023) | E0 |
| 9 | Dependency and licence scan | Trivy over the lockfile (DP-061), with the advisory database date recorded | CRITICAL or HIGH advisory not accepted by an owner D-; a licence outside the policy | E0 |
| 10 | SAST | as DS-8 decides | CRITICAL or HIGH finding not accepted | E0 |
| 11 | Build | the image, twice, digests compared; SBOM generated (DP-063) | build failure; unexplained digest difference | E0 |
| 12 | Container scan | Trivy over the built image | CRITICAL or HIGH not accepted; any secret | E0 |
| 13 | Push image | push by digest, only on `main` | push failure | A3, by the standing allowance of DS-13 |
| 14 | Deploy to staging | the staging host pulls the new digest and runs release-runbook.md 1A | migration error; health check failure | E1; A3, by the standing allowance of DS-13 |
| 15 | Post-deploy checks on staging | health; smoke end-to-end; header scan; running digest equals the built digest | any check fails | E1 |
| 16 | Visual comparison | screenshot comparison of each template at 1440, 768 and 390 pixels against `engineering/ux/baseline/` (R-300, AC-189) | as DS-9 decides | E1 |
| 17 | Promote to production | the owner runs the promotion with the staging-verified digest (release-runbook.md 1B) | owner not approved; digest not verified on staging | E3, A3 each occasion |
| 18 | Post-deploy checks on production | release-runbook.md section 9 | an abort criterion: roll back | E3, read-only |

Stages 1 to 8 are what the local CI's future stage d grows into; stages 9 to 18 need a registry and hosts and do not run in the interim period.

Triggers later (environments.md section 6): a push to a developer branch runs stages 1 to 6; a pull request into `main` runs 1 to 12 with no deploy secret; a merge into `main` runs 1 to 16. A weekly scheduled run repeats stages 2, 9 and 12 against the production digest read from the latest release record (section 4), so a new advisory is found without a code change (RF-A17). Promotion is only by the owner, never automatic.

Not included: DAST (active scanning) is not run in Milestone 1; the header scans are passive. An active scan runs only against a target the owner names. Performance lab runs (R-022) belong to eng-verify and are not a merge gate.

## 9. Later: repository rules once the Organization plan exists

The repository model (OBSERVED: `.claude/skills/sync-dev/SKILL.md`): two developer branches, `dev-ahmed` and `dev-azim`, converge through the sync-dev skill, which merges each into the other and pushes both, never force-pushes, and never touches `main`.

Until DS-4 is settled, section 2.3 is the rule. Once the plan allows it, these become GitHub settings:

| Branch or ref | Rule |
| --- | --- |
| `main` | Pull request required. Required checks: stages 1 to 12, each by a unique job name. One approving review by someone other than the person who opened the pull request. Stale approvals dismissed on a new push. Code-owner review required. Conversations resolved. No force push, no deletion. Administrators included; the owner may lift a rule only for a recorded emergency with a D-. Merge method: merge commit |
| `dev-ahmed`, `dev-azim` | No force push, no deletion. No required checks and no review, so the sync can push both |
| any other branch | Allowed, for example `eng/WF-*`. They reach `main` only through a pull request |
| release tags | Created only by the promotion step (release-runbook.md 1B step 8). Until a tag ruleset exists, tag deletion and moving are forbidden by procedure, and the release record is the source of truth for which commit shipped (RF-A17) |

CODEOWNERS (`.github/CODEOWNERS`, written in F-002): `.github/`, `Dockerfile`, `deploy/`, `.gitignore`, `.gitattributes`, `.githooks/`, `tools/`, the migrations folder and `.claude/`. GitHub does not let the author of a pull request approve it, so a single code owner would block every pull request the owner opens on these paths (RF-A4). DS-14 therefore recommends naming a second code owner for them.

Plan dependency (DSF-1, DS-4): branch protection and rulesets on a private repository need a paid plan; environment secrets on a private repository need GitHub Pro, Team or Enterprise; required reviewers on deployment environments are available for private repositories only on Enterprise (OBSERVED 2026-09-23 in GitHub's "Deployments and environments" documentation, as quoted in version 1). The branch-protection limit is INFERRED from the same documentation and was confirmed in practice when GitHub refused branch protection on this repository (D-043). Whether `code-imanacademy` is an organisation on the free plan or a personal account is UNKNOWN; a personal account cannot hold an Organization plan, so the repository may need transferring (DS-4).

## 10. Backups and recovery (F-004)

Nothing is backed up in the interim period: the developer PCs hold synthetic data only, and the code is in the remote repository. This section applies once production exists. The procedures are release-runbook.md 4A to 4C.

- What, and in which order (RF-A26). Each run takes the database dump first (custom format, under the backup role, D-045), records the dump's start time, then copies the media zones and records the copy's end time. File references are write-once (D-022), so a media copy taken after the dump holds every object the dump references, except an object deleted in between (a withdrawn consent image), which is the intended outcome. The restore check resolves every file reference in the restored database to a stored object and reports N of M. The certificates are not backed up.
- Where. An encrypted restic repository (DP-057) in a second failure domain, not on the VPS and not in the VPS provider's same account (DS-6). The encryption key lives in the host secrets directory and in the password manager, the copy that makes a restore possible when the host is lost.
- Who can delete a backup (RF-A5). The production host holds only an append-only credential: it can add snapshots and read the repository's index, and cannot delete or overwrite any snapshot. Pruning, when the owner has set a retention, runs from a separate place (the owner's own machine or the restore target) with a separate prune credential held only in the password manager. The destination also keeps an immutable copy for a lock period, for example object lock or versioning with a retention rule, so a stolen credential cannot erase history. The mechanism (a restic REST server in append-only mode, or an object store with object lock and a key without delete rights) is chosen with DS-6; proposed.
- When. Nightly, outside the Academy's working hours (proposed), plus a fresh backup before every migration release step (R-053).
- Pre-migration verification (RF-A12). Before the migration job starts, the fresh backup is verified by per-table row counts and a checksum per table, compared with the same figures read from the source database at the dump's start (migration-plan.md section 12). A mismatch stops the release.
- Retention (RF-A11). UNKNOWN: no owner source, and U-013 may limit how long personal data may sit inside backups. Proposed for the owner (DS-15): 14 daily, 8 weekly and 12 monthly snapshots. Until the owner decides, nothing is pruned, and storage use is watched so the unpruned repository cannot fill its destination unnoticed.
- Checks. Every run verifies the snapshot it wrote (restic check on the new snapshot) and reports success or failure to eng-telemetry's TS-014. Alongside each snapshot, the job stores the row counts eng-data names for AC-005, read under the backup role.
- The restore target (D-044, RF-A6, RF-A7, RF-B7). A restore rehearsal never runs on staging. It runs on a separate restore target: an isolated, access-restricted instance that only the owner or the designated administrator can reach, not reachable from the internet, not covered by any developer's staging access, and destroyed after each rehearsal with the destruction recorded. It holds its own read-only credential for the backup destination (never the production host's append-only one), and it receives the backup key and the production application secrets from the password manager for the rehearsal only, so the rehearsal also proves that the password-manager copies work. Until a central VPS exists, the owner's own local environment plays this part (D-044), and there is nothing to rehearse until production exists.
- What the rehearsal proves (AC-005, R-063). Equal row counts, the same published pages, every file reference resolved, and a staff sign-in with a second factor on the restored data, which proves that identity rows, secret columns and the sign-in secret were all restored.
- Total host loss (RF-A6). release-runbook.md 4C rebuilds production on a new host from the repository, the password manager and the backup destination alone. It is rehearsed on the restore target with the same steps.
- Withdrawn images in backups. A consent withdrawal deletes the image from `public-consent`, but snapshots taken before the withdrawal keep it until they expire. With no retention decided, they never expire. That is a question for the owner and the adviser under U-013 (DSF-8).
- Recovery targets: UNKNOWN (U-011). Recommended for Milestone 1, for the owner to accept or change: restore within 4 hours, lose at most 24 hours (proposed).

## 11. Security headers baseline (architecture section 9)

Today's site sends only a CSP of `upgrade-insecure-requests`, and none of Strict-Transport-Security, X-Frame-Options, X-Content-Type-Options or Referrer-Policy (OBSERVED, audit section 6, 4 of 4 pages). The new site must pass a header scan (R-027) after each staging and production deploy.

| No | Header or control | Target value | Set by | Check |
| --- | --- | --- | --- | --- |
| 1 | HTTPS only | HTTP redirects to HTTPS with 301 or 308 | proxy | scan: a plain HTTP request answers with a redirect |
| 2 | Strict-Transport-Security | proposed: `max-age=300` for the first week after cutover, then `max-age=31536000; includeSubDomains` once every subdomain in use serves HTTPS; `preload` only by DS-10. No owner source for these values | proxy | scan: header present on every HTTPS response |
| 3a | Content-Security-Policy, public pages | hash-based (D-048): `default-src 'self'`; `script-src 'self'` plus the hashes of the few inline scripts the framework emits; no `unsafe-inline` for scripts and no inline event handlers; `object-src 'none'`; `base-uri 'self'`; `frame-ancestors 'none'`; `form-action 'self'`; image, font, connect and frame sources limited to the media store, the bot check and Google sign-in as chosen; `upgrade-insecure-requests`. Pages stay static and cacheable. The mechanism for the framework version in use is proved in slice S1 (A-044); if it fails, public pages keep a strict policy without inline scripts and the owner decides between static pages and a nonce | application | scan: header present, no `unsafe-inline` for scripts; a build check that every inline script's hash is listed; report-only first on staging |
| 3b | Content-Security-Policy, admin panel and sign-in | per-request nonce with `'strict-dynamic'`; these routes are dynamic and never cached | application | scan on those routes |
| 4 | X-Content-Type-Options | `nosniff` | proxy | scan |
| 5 | Frame protection | `frame-ancestors 'none'` in the CSP, plus `X-Frame-Options: DENY`; a later payment page may need an exception | application for CSP, proxy for X-Frame-Options | scan |
| 6 | Referrer-Policy | `strict-origin-when-cross-origin` | proxy | scan |
| 7 | Permissions-Policy | a minimal policy denying camera, microphone, geolocation, payment and USB unless a feature needs one | proxy | scan |
| 8 | Cross-Origin-Opener-Policy | `same-origin` | proxy | scan |
| 9 | Cookies | session cookies `HttpOnly`, `Secure`, `SameSite=Lax` (D-034); no cookie on public pages for anonymous visitors | application | end-to-end test |
| 10 | Admin and API responses | `Cache-Control: no-store` on authenticated routes (D-028) | application | end-to-end test |
| 11 | `public-consent` images | a short cache lifetime set by the application route (D-047); value proposed in F-006, no owner source | application | end-to-end test: a withdrawn image answers 404 at the origin at once |
| 12 | Server identification | no framework or version banner | application and proxy | scan |
| 13 | Staging only | `X-Robots-Tag: noindex` on every response | proxy | scan on staging |
| 14 | TLS | TLS 1.2 minimum, TLS 1.3 preferred, modern cipher suites only | proxy | TLS scan |

A header set in two places is a finding: each row names one writer.

## 12. Access model

Now:

| Who or what | May change | Route |
| --- | --- | --- |
| The owner | `dev-azim`, merges into `main`, repository settings, everything on the owner's PC | local work, the sync-dev skill, pull requests |
| Ahmed Azim | `dev-ahmed` (and `dev-azim` through the sync, which pushes both), reviews of the owner's pull requests | local work, the sync-dev skill, pull requests |
| Anyone else | nothing | none |

Later:

| Who or what | May change | Route |
| --- | --- | --- |
| The owner | everything below, production deploys and rollbacks, DNS (U-002), hosting account (U-018), secrets | runbook procedures; hosting provider console; SSH with the owner's key |
| Ahmed Azim | code through pull requests; staging diagnosis. Never the restore target, and never production unless the owner grants a named, time-boxed task | pull request; SSH to staging |
| The pipeline on `main` | staging only, through the pull deploy of DS-13 | as DS-13 decides |
| The pipeline on pull requests and developer branches | nothing outside the job | no secrets |
| The designated administrator (today the owner, Clarification A3) | release and rollback from the runbook (R-029); may be delegated routine release, rollback and restore steps, while the owner keeps the A3 approval | as DS-3 decides |
| A stand-in for an S1 incident | UNKNOWN: no one is named. Every production action depends on the owner alone (RF-A21). DS-16 asks whether to name one | as DS-16 decides |
| Break-glass | a host that SSH cannot reach | the hosting provider's own web console, by the owner; a second owner-held SSH key kept offline. Every use is recorded as an emergency D- |

Access changes (SSH keys, firewall rules, accounts) follow the delivery checklists: a confirmed out-of-band path first, a second live session kept open, and each change is an A3 step.

## 13. Proposed delivery decisions for the owner

None is decided. Each needs the owner's answer, then a D- id from the orchestrator. Recommendation first.

| Id | Decision | Recommendation and reason | Alternatives and what changes | Blocks |
| --- | --- | --- | --- | --- |
| DS-1 | Delivery platform | Plain Docker Compose with a scripted deploy: every delivery definition is reviewed code, no second privileged web panel at T3 (section 6) | Coolify: a web interface for releases and backups, easier for a non-developer administrator; adds a control plane to secure and settings outside version control | F-003 build |
| DS-2 | Reverse proxy | Traefik v3: automatic TLS plus built-in rate limits and headers; also Coolify's default | Caddy 2: simpler configuration; rate limits then only in the application | F-003 build |
| DS-3 | How production is promoted and who approves | The owner (or the designated administrator, with the owner's approval for that occasion) runs the promotion command on the production host with the staging-verified digest. No production credential is held in GitHub, and nothing depends on a GitHub plan feature | A manual GitHub workflow restricted to `main` with the production deploy key as an environment secret (needs a paid plan; a production credential then lives in GitHub); GitHub Enterprise for required reviewers (cost) | F-003 production readiness |
| DS-4 | GitHub plan and account (D-043 records that the owner is obtaining an Organization plan) | Settle whether `code-imanacademy` is an organisation or a personal account (UNKNOWN), move the repository into an organisation if needed, and obtain a plan with protected branches for private repositories before Milestone 1 code reaches `main` in volume. Whether the education offer applies to the Academy is UNKNOWN (RF-A27) | Stay on the current plan: `main` stays procedurally protected (section 2.3), with the accepted risk of D-043 | GitHub-side protection, hosted CI, environment secrets |
| DS-5 | Container registry | A private registry under the Academy's organisation, pulled by an Academy-owned machine identity (RF-A22); cost UNKNOWN until DS-4 | A registry on the staging host (one more service to secure and back up); another hosted registry (another account and cost) | first image push |
| DS-6 | Where backups live, and how deletion is prevented | Object storage at a provider other than the VPS provider, in an Academy-owned account, encrypted by restic before upload; the production host holds an append-only credential only; object lock or an equivalent immutable copy (section 10) | Google Workspace Shared Drive through rclone (DP-058), which PRD 21.1 allows; no new provider, but append-only access and immutability are harder to enforce there. Either way, where personal data may be held waits for U-013 | F-004 production readiness |
| DS-7 | How `web` is replaced during a release | Start the new `web` beside the old one, wait for its health check, then stop the old one, once F-003 proves the mechanism under Compose (UNKNOWN, section 5) | Stop then start: simpler; each release interrupts the site for the start time, and architecture section 13's "no downtime planned" would need amending | F-003 build |
| DS-8 | Static analysis (SAST) | No CodeQL unless the Academy holds a GitHub code-security licence: the CodeQL terms read on 2026-09-23 grant use on open-source codebases, academic research and demonstration, not on this private codebase (INFERRED from the terms' use-rights section; dependencies.md DP-071). Instead, record "no separate SAST in Milestone 1" as a D- with a revisit before Milestone 2 (money), relying on the lint rules, review and the dependency and container scans | Buy GitHub's code-security product; or a third-party SAST tool, whose licence and data handling first need a DP- record | stage 10 |
| DS-9 | Does the visual comparison block merges? | Report only on every `main` build; blocking at the cutover gate (AC-189). The rebuilt design is meant to differ from the baseline (D-009) | Block every build | F-036 gate |
| DS-10 | HSTS preload | Not at cutover. Revisit after three months of stable HTTPS on every subdomain; preload is hard to undo | Preload at cutover | nothing before cutover |
| DS-11 | How staging is kept private | Basic authentication at the proxy plus `noindex`, and SSH limited to the developers' keys | An IP allow-list (stronger, but home and mobile addresses change); public with `noindex` only (weakest) | staging |
| DS-12 | Image signing for T3 provenance | Record the digest pin, the SBOM and the pipeline run id per release in Milestone 1, and accept "no signature" by a D- with a revisit before Milestone 2 | Sign images now with a key held in the secret store; use the platform's build attestations if the plan provides them (UNKNOWN) | release gate at T3 |
| DS-13 | A standing allowance for the pipeline on `main` to push the image and have staging deploy it | Grant it, as a pull deploy: the staging host polls the registry for new `main` digests that passed stages 1 to 12, and deploys them itself; no staging credential in GitHub (RF-A3). Scope: staging only, from `main` only; one deploy per merge; review at each milestone; off switch: stop the staging poller | A push deploy from the pipeline with a credential scoped by a deployment-branch policy and a forced command; or no allowance: the owner starts each staging deploy by hand | staging |
| DS-14 | Code owners for the owner-reviewed paths | Name the owner and one second person (Ahmed Azim, or the designated administrator) as code owners of the paths in section 9, with one code-owner approval required from someone other than the person who opened the pull request. Reason: the owner can then open pull requests on those paths, and each still gets a second reader (RF-A4) | The owner as sole code owner, with a recorded owner bypass for the owner's own pull requests (every such merge then has no second reader) | GitHub-side protection |
| DS-15 | Backup retention | 14 daily, 8 weekly and 12 monthly snapshots, subject to the adviser's answer on personal data in backups (U-013). Until you decide, nothing is pruned | A shorter schedule (less exposure of personal data, less history to recover from); a longer one (more cost, more exposure) | F-004 production readiness |
| DS-16 | A stand-in for an S1 incident | Name one trusted person who, when you cannot be reached within a set time, may put the site into maintenance and stop `web` and `worker` (the containment steps only), using a break-glass route you prepare, every use recorded. Reason: today an S1 incident waits for you alone (RF-A21) | No stand-in: accept that an incident waits for you, and record that as an accepted risk | production readiness |

## 14. Cost

Every figure is UNKNOWN, because the plans, providers and caps are open (U-018, U-009, U-094, DS-4 to DS-6). The interim period costs nothing beyond the developers' own PCs. The metered items later are: the Organization plan, two VPS plans, backup storage with object lock, registry storage, CI minutes or the central VPS, the email provider, the media store and CDN (F-006), and the bot check if paid. With no owner cap there is no purchase. F-003 prices each with three figures (one-off, monthly at expected load, ceiling) before anything is bought.

## 15. Findings raised by this spec

Local keys DSF-n; the orchestrator allocates ids.

| Key | Finding | Severity | Route |
| --- | --- | --- | --- |
| DSF-1 | `main` cannot be protected on the current plan; the rule is procedural (D-043, accepted interim risk). Stays open until DS-4 | HIGH, accepted by D-043 | the owner, DS-4 |
| DSF-2 | The gitleaks GitHub Action is under a proprietary end-user licence agreement; the local CI and any later pipeline run the MIT-licensed gitleaks binary directly (dependencies.md DP-059, DP-060) | MEDIUM | closed by design |
| DSF-3 | A Next.js build of Payload pages may try to reach the database at build time. The build must use a job-local PostgreSQL with synthetic data and never receive a staging or production credential | HIGH | eng-develop (run notes), eng-test |
| DSF-4 | Architecture section 13 plans no downtime for Milestone 1 releases, which a single host meets only if the start-then-stop mechanism of DS-7 is proved | MEDIUM | the owner, DS-7; eng-architect if DS-7 chooses recreate |
| DSF-5 | D-045 names four roles; the PostgreSQL image also creates a bootstrap superuser, confined here to provisioning and break-glass; eng-data should state it in the baseline migration plan | LOW | eng-data |
| DSF-6 | The page cache lives in the `web` process; a second `web` replica would need a shared cache handler, or D-047's revalidation would reach only one replica | LOW | eng-architect, when scaling is considered |
| DSF-7 | Outbound traffic from `web` and `worker` is not restricted by destination in Milestone 1 | LOW | revisit at Milestone 2 |
| DSF-8 | Backups keep a withdrawn consent image until the snapshots holding it expire, and with no retention decided they never expire | MEDIUM | the owner with the adviser (U-013), DS-15 |
| DSF-9 | gitleaks is not installed on the owner's PC (OBSERVED 2026-09-23), so the local secret scan falls back to the built-in pattern check, which recognises fewer secret shapes; Ahmed Azim's PC is UNKNOWN | MEDIUM | both developers: install DP-059 at the pinned version |
| DSF-10 | The local CI can be skipped by a clone without `setup.mjs` or by `--no-verify`, and GitHub cannot refuse such a push in the interim period; the owner's pull-request review is the only backstop | MEDIUM, within D-043's accepted risk | the owner |

## 16. Open items this spec depends on

DS-4 (plan and account: blocks every GitHub-side control and the hosted CI), U-018 (hosting accounts and plans: blocks every host), U-011 (recovery objectives), U-002 (DNS), U-012 (availability period and maintenance window), U-009 (email provider), U-094 (CDN proxy and bot check), U-013 (where personal data and backups may be held, and for how long), U-073 (the OAuth client per environment), F-006 (media store), A-044 (the hash-based CSP), the PostgreSQL major version (proved in F-002), and DS-1 to DS-16 above.
