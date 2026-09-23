schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:54Z
status: proposed
based-on: architecture.md@2 (sections 3, 7, 9, 10, 12, 13, 14), decisions-architecture.md (D-014 to D-041, proposed), decisions.md (D-002, D-003, D-004, D-012, D-013), features/m0-foundations.md@1 (F-002, F-003, F-004), requirements/cross-cutting.md@1 (R-020, R-021, R-027, R-029, R-040, R-041, R-053, R-298 to R-300, R-306), requirements/m0-m1.md@1 (R-061 to R-063, AC-002 to AC-005), open-questions/m0-m1.md@1 (U-002, U-009, U-011, U-012, U-018, U-019, U-094), reports/audit-2026-09-23.md section 6, .claude/skills/sync-dev/SKILL.md, repository at 7fbd018
writer: eng-devsecops

# Infrastructure specification (INFRASTRUCTURE_SPEC)

This is the delivery design for D-027: how the one application image is built, scanned, stored, deployed, exposed and recovered. Nothing here exists yet. Milestone 0 builds it in F-002 (repository and CI), F-003 (staging, production, deployment and rollback) and F-004 (backups). The environments themselves are in `environments.md`, and the executable procedures in `release-runbook.md`. The components named here are vetted in `dependencies.md` by DP- id.

Every statement carries a status. DECIDED rests on an owner decision (D-002, D-003, D-004 and the others in `decisions.md`). The architecture records D-014 to D-041 are proposed, so anything resting on them is proposed too. The owner decisions this spec needs are written as DS-1 to DS-13 in section 12; the orchestrator allocates their D- ids. No delivery decision here is taken until the owner answers.

Tier: T3, set by scope.md (children's data and money come later, and the platform holds personal data from Milestone 1). At T3 each artifact gets an independent review, the deploy and the rollback are rehearsed on staging, and the owner signs every production step.

## 1. Runtime and topology

Runtime kind: containers on two virtual private servers, one for staging (E1) and one for production (E3), each running Docker Engine with Docker Compose (D-004, DECIDED; D-027, proposed). The VPS plans and the account that holds them are open (U-018). No hostname, address or account id is recorded here or anywhere in the repository.

Services on each host. One Compose project per host, the same definition on both, with per-environment values supplied from the host (section 5).

| Service | Image | What it does | Stateful | Replaceable |
| --- | --- | --- | --- | --- |
| proxy | Traefik v3 (DS-2; DP-054), pinned by digest | TLS termination with automatic certificates, HTTP to HTTPS redirect, static security headers, rate limits, routing by hostname to `web` | yes: its certificate store volume holds TLS private keys | yes, if the certificate volume is kept |
| web | the application image, role `web` | Next.js with Payload: public pages, admin panel, form endpoint, health endpoint | no | yes, by digest |
| worker | the application image, role `worker` | Payload jobs queue and schedules only (D-026): scheduled publishing through the workflow service (D-038), outbox sending (D-025), cache purge with retries (D-041), import runs | no (its state is in PostgreSQL) | yes, by digest |
| migrate | the application image, role `migrate`, one-shot | Payload migrations, run as the release step before traffic moves, under the owner database role (D-040) | no | runs and exits |
| db | PostgreSQL 18 official image (DP-053), pinned by digest | the one database (D-003) | yes: data volume | no. Never recreated without a verified backup and its own approval |
| backup | a small backup image with the PostgreSQL client and restic (DP-057), pinned by digest, run on a schedule | nightly logical dump, media copy when media is local, encrypted upload to the second failure domain (DS-6) | no (its repository is off-host) | yes |

Exactly one `worker` runs per environment, because a scheduler must not run twice (R-052). Milestone 1 runs one `web` container per environment on one host. A second `web` replica later needs a shared Next.js cache handler, because revalidation by tag (D-028) is held in the process's own cache. That is recorded here as a limit, not built.

Networks. `edge` joins `proxy` and `web`. `backend` joins `web`, `worker`, `migrate`, `db` and `backup`. Only `proxy` publishes ports (80 and 443). `db` publishes no port on any interface; an administrator reaches it through the host (release-runbook.md, procedure 0.4). `web` and `worker` need outbound access for Google sign-in (D-017), the email provider (U-009), the bot check (U-094) and the media store (F-006). Outbound access is not restricted by host in Milestone 1, which is a known gap noted in finding DSF-7.

Volumes. `db-data` (stateful, backed up), `proxy-certs` (stateful, secret-bearing, not backed up: certificates are re-issued), and `media-local` only if F-006 keeps media on the host. The public media store and CDN are decided by the F-006 proof of concept (AC-007). This spec assumes an external object store for media and adds a local volume only if F-006 says so.

Host baseline, the same on both hosts (ASSUMED until U-018 names the plans): a supported long-term-support Linux distribution; SSH by key only, password login and root login disabled; a firewall that admits 80 and 443 from anywhere and 22 only as DS-11 and environments.md say; automatic security updates for the host packages; time synchronisation; Docker log rotation with a size cap per container so logs cannot fill the disk; no developer tools and no source checkout on production. Membership of the `docker` group is equivalent to root on that host, so only the deploy identity and the owner hold it.

## 2. Image build and artifact management

One image, built once per commit on `main`, promoted by digest from staging to production and never rebuilt per environment (checklists section 4). The role is chosen by the container command (`web`, `worker`, `migrate`), which Develop's run notes name. This spec does not invent those commands.

Build definition (a `Dockerfile` at the repository root, written in F-002):

1. Base image: Node.js 24 LTS on a slim Debian base (DP-052), pinned by digest. Node 24 is in active long-term support until 2026-10-20 and in maintenance until 2028-04-30 (OBSERVED, the Node.js release schedule, read 2026-09-23). Payload 3.90.1 declares Node `^18.20.2 || >=20.9.0` (OBSERVED, registry). Moving to Node 26 is a later DP- update after it reaches LTS on 2026-10-28 and passes the cooldown.
2. Dependency stage: `pnpm install --frozen-lockfile` with lifecycle scripts off until each required script is read and accepted (dependencies.md, policy). The install fails when the lockfile and the manifest disagree.
3. Build stage: `next build` with standalone output. The build must not need any staging or production secret, and must not connect to a staging or production database. If the build pre-renders pages from Payload, it gets an ephemeral PostgreSQL with synthetic seed data inside the CI job, never a real one (finding DSF-3).
4. Fonts come from pinned packages in the lockfile (dependencies.md, DP-041 onwards), so the build fetches nothing from a font service at build time.
5. Runtime stage: the standalone output and production dependencies only. No compiler, test tool or package manager. Runs as a non-root user with a fixed id. The root filesystem is read-only except the Next.js cache directory and a temporary directory, each a writable volume or tmpfs. A `HEALTHCHECK` calls the application's health endpoint (architecture section 6). CPU and memory limits are set per service in the Compose file, sized with U-018.
6. Labels: the source revision (commit SHA) and the build time, in the standard OCI label keys.

Reproducibility. The pipeline builds the image twice from the same commit with the same pinned inputs and compares digests (checklists section 4). A difference is explained in the build record, for example a timestamp the toolchain cannot fix, and it is never ignored silently. Build-time timestamps are fixed from the commit time where the builder supports it.

Registry: a private container registry (DS-5; recommended the GitHub Container Registry package under the organisation). Only CI runs on `main` push images. Hosts pull with a read-only credential (environments.md, secrets table). Every deploy names the image by digest, never by tag. Retention: keep every digest that ran in production in the last 90 days, plus the last 20 builds of `main`; never delete the current or the previous production digest.

SBOM: one CycloneDX SBOM per image, generated from the image and the lockfile with syft (DP-063), kept as a CI artifact and cited in the release record as `path@digest`. It is required at release at T3. Publishing it outside the project is an A3 step.

Signing: the image carries no signature in the first design. T3 provenance asks for a signature or attestation, or an owner D- naming the shortfall (DS-12).

## 3. Reverse proxy, TLS and edge

Recommended proxy: Traefik v3 (DS-2). Reasons: it issues and renews certificates automatically, it has rate limiting and header middleware built in (architecture section 6 puts rate limits at the proxy), and it is the default proxy of Coolify, so the runner-up of DS-1 stays cheap. Runner-up: Caddy 2. It has the simpler configuration and automatic TLS, but rate limiting needs a third-party module compiled into a custom build, which adds a supply-chain component, so rate limits would then live only in the application.

- Hostnames in production: iman.academy, and trust.iman.academy when the owner publishes the Trust site (U-052; D-023 models it from the first migration). The www form of the main domain redirects permanently to iman.academy if DNS carries it (U-002). Staging hostnames are chosen with U-002 and are never written into the repository.
- TLS: automatic certificates from a public ACME certificate authority, renewed by the proxy. Certificates and keys stay in the `proxy-certs` volume and never leave the host. Renewal failure is an alert (eng-telemetry). HTTP redirects to HTTPS.
- Rate limits at the proxy: a general limit per client address on every route, a stricter one on the staff sign-in route (D-034) and on the form submission endpoint (D-030). The numbers are configuration with technical defaults set in F-003 and recorded in environments.md (architecture section 8 names the form rate limit as a technical default).
- Client address: when a CDN proxy sits in front (U-094), the proxy trusts forwarded client-address headers only from that CDN's published address ranges. Without that, rate limits and the bot check could be defeated by a forged header.
- Staging is never public in effect. It is protected as DS-11 decides, and it sends `X-Robots-Tag: noindex` on every response and a disallow-all robots file, so a staging URL is never indexed.
- Caching: the proxy does not cache pages. Next.js serves the cached public pages and revalidates by tag on publish (D-028). A proxy purge exists only if U-094 brings in a CDN proxy; then the worker calls its purge interface with retries, and a failed purge alerts (D-041), with the purge credential held as in environments.md.
- Maintenance page: the proxy can serve a static maintenance page when `web` is stopped on purpose (release-runbook.md, procedure 6).

## 4. Delivery platform: Docker Compose or Coolify (DS-1)

D-004 allows either. Both run the same image and the same services.

| | Plain Docker Compose, deployed by script (recommended) | Coolify (runner-up) |
| --- | --- | --- |
| Where the definition lives | `deploy/compose.yaml` and a small deploy script, versioned in the repository, reviewed by pull request | mostly in Coolify's own database and web interface; the repository holds the Dockerfile |
| Components added | none beyond Docker and the proxy | a control plane (Coolify, Apache-2.0, DP-056) with its own database, web login and updates, running with root-level control of each host |
| Attack surface | SSH only | SSH plus Coolify's web panel, which must be protected with MFA and kept patched |
| Release and rollback | one scripted command with an image digest, from the runbook, run by the owner (DS-3) | buttons in the Coolify interface, easier for a non-developer administrator (R-029) |
| Backups | our own backup service (section 9) | built-in scheduled database backups to object storage, which would still need the restore rehearsal |
| Drift risk | low: the host runs what the repository says | higher: settings changed in the interface are not in version control |
| Reversibility | move to Coolify later by importing the same Compose file | move off Coolify by running the same Compose file directly |

Recommendation: plain Docker Compose with a scripted deploy. Reasons: the whole delivery definition is reviewable code (DevSecOps principle 1), there is no second privileged web application to secure at T3, and the owner is today's administrator and runs a terminal. Coolify becomes the better choice when the owner designates a non-developer administrator who must release and roll back without a terminal (R-029). The switch is reversible in either direction.

## 5. Secret handling

The full list of secrets, by name, consumer, store and scope, is in `environments.md` section 4. This section holds the mechanism. No value appears in any file of this repository.

- Stores. E0: the developer's own `.env` file, ignored by git (OBSERVED: `.gitignore` lists `.env` and `.env.*`, and keeps `.env.example`), holding synthetic values only. E1 and E3: one secrets directory per host, outside any checkout, readable only by root and the deploy identity, one file per secret, mounted into the one service that needs it as a Compose secret. Environment variables are used only for values that are not secret, because environment variables show up in `docker inspect` and in crash output. Where a library reads a secret only from an environment variable, the entry command reads the file into the variable at start (Develop's run notes). The master copy of every E3 secret is kept in the Academy's password manager under the owner's control (which tool is part of U-018, since the same account question applies).
- GitHub. The CI holds no production secret. It holds the staging deploy key in the `staging` environment and nothing else long-lived; image pushes use the job's own short-lived token. Production credentials never enter GitHub under the recommended DS-3.
- Scope. No secret is shared between staging and production (checklists section 3). Each environment has its own database passwords, auth secrets, OAuth client, email credential and backup key.
- Injection. Only into the service that needs it: the owner database password only into `migrate`, the backup key only into `backup`, and so on (section 6 and environments.md).
- Never in a build argument, an image layer, a label, a log, an error page or client code (R-040). The pipeline checks the image layers with the container scan and the tree and history with the secret scan (section 7).
- Rotation: yearly (the architecture's design default) and whenever a person with access leaves, in the order of checklists section 3: list consumers, create the new value inside the store, move each consumer, verify, revoke the old one. Each rotation in staging or production is an A3 step for the owner.
- A secret seen in a log, a diff or an artifact is a stop-the-line event: report where it is, never the value, and rotate it.

## 6. Database roles (D-040) and which process uses which

eng-data writes the roles' grants into the baseline migration. DevSecOps provisions the roles, their credentials and which container receives which credential.

| Role | Owns and may do | Used by | Credential |
| --- | --- | --- | --- |
| owner (proposed name `iadp_owner`) | owns every table, sequence and schema; runs DDL | `migrate` only, during the release step; a restore into a fresh database | owner password, E1 and E3 each their own; mounted only into `migrate` and the restore procedure |
| application (`iadp_app`) | not an owner; SELECT, INSERT, UPDATE, DELETE on ordinary tables; INSERT and SELECT only on audit_event and the other ledgers (D-016, D-021); no DDL | `web` and `worker` | application password, per environment |
| read-only (`iadp_readonly`) | SELECT on every table and sequence, including the ledgers | `backup` (the nightly dump) and reporting (D-039 option 1) | read-only password, per environment |
| bootstrap superuser | the PostgreSQL image's initial superuser | only at database creation, to create the three roles; the break-glass path | bootstrap password, held in the host secrets directory and the password manager; never mounted into an application container |

The three application-level roles have no superuser, no database creation, no role creation and no row-level-security bypass. The bootstrap superuser is a fourth role that D-040 does not list; it exists because the database image creates it, and this spec confines it to provisioning and break-glass (finding DSF-5). A dump taken by the read-only role restores only through the owner role into an empty database (release-runbook.md, procedure 4).

## 7. CI pipeline (GitHub Actions)

Runners are GitHub-hosted, with a pinned runner image label. Every third-party action is pinned by full commit SHA (dependencies.md, DP-064 onwards). Stages run in this order. A failure in any stage from 1 to 12 blocks every later stage and blocks the merge (R-061, AC-002).

| No | Stage | What it runs and must show | Blocks on | Credential | Class |
| --- | --- | --- | --- | --- | --- |
| 1 | Checkout and pin check | checkout at the commit; a check that every action reference is a commit SHA and every image a digest | an unpinned reference | job token, read | E0 |
| 2 | Secret scan | gitleaks binary (DP-059) over the tree and the full history; files scanned counted (AC-004) | any finding | none | E0 |
| 3 | Install | `pnpm install --frozen-lockfile`, scripts limited as the policy allows | lockfile and manifest disagree | none | E0 |
| 4 | Lint and format | ESLint with the module import-boundary rule (D-014; DP-029), Prettier check, lint of the Compose file and the Dockerfile | any error | none | E0 |
| 5 | Type check | `tsc --noEmit` over the project | any error | none | E0 |
| 6 | Unit tests | the unit runner (DP-024) | any failure | none | E0 |
| 7 | Integration tests with PostgreSQL | the same runner against a real PostgreSQL started in the job (D-032; DP-027, DP-053), migrations applied from empty, including the D-040 grants test (AC-037) | any failure | none; synthetic data only (R-041) | E0 |
| 8 | End-to-end with accessibility scan | the browser runner (DP-025) against the built application and a job-local database with synthetic content; the accessibility scanner (DP-026) on every page visited, including the sign-in path tests of AC-187 | any failure; any serious or critical accessibility violation (R-023) | none | E0 |
| 9 | Dependency and licence scan | Trivy over the lockfile (DP-061), with the advisory database date recorded; licence list checked against dependencies.md | CRITICAL or HIGH advisory not accepted by an owner D- (T3); a licence outside the policy | none | E0 |
| 10 | SAST | as DS-8 decides | CRITICAL or HIGH finding not accepted | job token | E0 |
| 11 | Build | the image, twice, digests compared (section 2); SBOM generated (DP-063) | build failure; unexplained digest difference | none | E0 |
| 12 | Container scan | Trivy over the built image: operating-system packages, application packages, secrets in layers, Dockerfile misconfiguration | CRITICAL or HIGH not accepted; any secret | none | E0 |
| 13 | Push image | push by digest to the registry, only on `main` | push failure | job token, packages write | A3, by the standing allowance of DS-13 |
| 14 | Deploy to staging | on `main` only, automatically: pull by digest, run `migrate`, start the new `web` and `worker`, per release-runbook.md procedure 1, part A | migration error; health check failure | staging deploy key (environment `staging`) | E1; A3, by the standing allowance of DS-13 |
| 15 | Post-deploy checks on staging | health endpoint; smoke end-to-end; security header scan (section 10) against the staging hostname; running digest equals the built digest | any check fails | none; staging basic-auth test credential if DS-11 chooses it | E1 |
| 16 | Visual comparison | the browser runner's screenshot comparison of each template at 1440, 768 and 390 pixels against `engineering/ux/baseline/` (R-300, AC-189); results kept as an artifact | as DS-9 decides (recommended: report only until the cutover gate) | none | E1 |
| 17 | Promote to production | the owner runs the promotion with the staging-verified digest, per DS-3 and release-runbook.md procedure 1, part B | owner not approved; digest not verified on staging | production credential, held as DS-3 decides | E3, A3 each occasion |
| 18 | Post-deploy checks on production | health, header scan, running digest, uptime monitor green, error signals within thresholds (release-runbook.md section 9) | any threshold breached: roll back (procedure 2) | none | E3, read-only |

Triggers (the trigger map is kept in environments.md section 6):

- A push to `dev-ahmed` or `dev-azim`: stages 1 to 6 (fast feedback). Nothing is pushed or deployed.
- A pull request into `main`: stages 1 to 12. Pull-request runs receive no deploy secret and push nothing.
- A push to `main` (only by a merged pull request): stages 1 to 16.
- A weekly scheduled run on `main`: stages 2, 9 and 12 against the current production digest, so a new advisory is found without a code change. Dependency and base-image updates arrive weekly as pull requests (architecture section 12; dependencies.md, policy).
- Promotion (stage 17): only by the owner, never automatic. Automation that changes production lands disabled (checklists section 1).

An edit to any workflow file, the Dockerfile, the Compose file or the deploy script needs the owner's review (CODEOWNERS, section 8) before it reaches `main`.

Stages not included and why: DAST (active scanning) is not run in Milestone 1; the header scan in stages 15 and 18 is passive. An active scan runs only against a target the owner names, in E0 or E1, as its own decision. Infrastructure policy scanning of the Compose file is covered by the Trivy misconfiguration check in stage 12. Performance lab runs (R-022) belong to eng-verify on staging and are not a merge gate.

## 8. Branch protection and repository rules

The repository model (OBSERVED: `.claude/skills/sync-dev/SKILL.md`): two developer branches, `dev-ahmed` (Ahmed Azim) and `dev-azim` (the owner), converge through the sync-dev skill, which merges each into the other and pushes both, never force-pushes, and never touches `main`. `main` is reached only by pull request (PRD 27.2, D-004).

| Branch or ref | Rule |
| --- | --- |
| `main` | Pull request required. Required checks: stages 1 to 12, each by a unique job name. At least one approving review by someone other than the author. Stale approvals dismissed on a new push. CODEOWNERS review required. Conversations resolved. Branch up to date before merging. No force push, no deletion. Administrators are included (no bypass); the owner may lift a rule only for a recorded emergency with a D- (release-runbook.md, procedure 6). Merge method: merge commit, not squash, so `main` and the developer branches keep one shared history and the next sync does not replay the same changes as conflicts |
| `dev-ahmed`, `dev-azim` | No force push, no deletion. No required checks and no review, so the sync can push both. CI still runs stages 1 to 6 on every push |
| any other branch | Allowed, for example `eng/WF-*` team branches. They reach `main` only through a pull request |
| release tags | Created only by the promotion procedure (tag names in release-runbook.md, procedure 1). Tag deletion and update are blocked by a ruleset |

CODEOWNERS (a file at `.github/CODEOWNERS`, written in F-002): the owner's account owns `.github/`, `Dockerfile`, `deploy/`, `.gitignore`, the migrations folder, and `.claude/`. Every change to them needs the owner's approval.

Plan dependency (finding DSF-1, and DS-4): branch protection and rulesets on a private repository need GitHub Team or higher; environment secrets on a private repository need GitHub Pro, Team or Enterprise; required reviewers on deployment environments are available for private repositories only on GitHub Enterprise (OBSERVED 2026-09-23, GitHub documentation "Deployments and environments": "If you are on a GitHub Free, GitHub Pro, or GitHub Team plan, required reviewers are only available for public repositories."). The branch-protection plan limit is INFERRED from the same documentation set; the fetched page states only the branch-restrictions limit. The organisation's plan is UNKNOWN. That is why DS-3 recommends a promotion route that does not depend on required reviewers.

## 9. Backups (F-004)

Detail and the restore rehearsal are in release-runbook.md, procedure 4. Design:

- What: a nightly logical dump of the database (custom format, taken by the read-only role), and the media: the object store's own versioning plus a nightly copy to the backup destination if media is external, or the `media-local` volume if F-006 keeps media on the host. The proxy certificates are not backed up.
- Where: an encrypted restic repository (DP-057) in a second failure domain, not on the VPS and not with the VPS provider's same account (DS-6). The encryption key lives in the host secrets directory and the password manager. A backup the owner cannot decrypt without the host is the point of the password-manager copy.
- When: nightly, at a time outside the Academy's working hours, plus a fresh dump before every migration release step (R-053).
- Retention (proposed): 14 daily, 8 weekly and 12 monthly snapshots. The retention of personal data inside backups may be limited by U-013; until the adviser answers, no backup is deleted early and none is kept longer than this schedule.
- Checks: every run verifies the snapshot it wrote (restic check on the new snapshot) and reports success or failure to eng-telemetry's alerting. A missed or failed backup alerts the administrator (architecture section 12).
- Restore test: monthly on staging, and before each milestone release (the schedule the architecture delegates here, AC-005). Restored data is production data, so a restore to staging is an A3 step, and staging is wiped and re-seeded with synthetic data after the check (R-041; environments.md, data rule).
- Recovery targets: UNKNOWN (U-011). Recommended for Milestone 1: restore within 4 hours, lose at most 24 hours. The nightly schedule meets the recommended 24 hours only if the restore works, which is what the rehearsal proves.

## 10. Security headers baseline (architecture section 9)

Today's site sends only a CSP of `upgrade-insecure-requests`, and none of Strict-Transport-Security, X-Frame-Options, X-Content-Type-Options or Referrer-Policy (OBSERVED, audit section 6, 4 of 4 pages). The new site must pass a header scan (R-027) in stages 15 and 18.

| No | Header or control | Target value | Set by | Check |
| --- | --- | --- | --- | --- |
| 1 | HTTPS only | HTTP redirects to HTTPS with 301 or 308 | proxy | scan: plain HTTP request answers with a redirect |
| 2 | Strict-Transport-Security | `max-age=300` for the first week after cutover, then `max-age=31536000; includeSubDomains` once trust.iman.academy and every subdomain in use serve HTTPS; `preload` only by DS-10 | proxy | scan: header present on every HTTPS response |
| 3 | Content-Security-Policy | per-request nonce for scripts; `default-src 'self'`; `script-src 'self' 'nonce-…' 'strict-dynamic'`; `object-src 'none'`; `base-uri 'self'`; `frame-ancestors 'none'`; `form-action 'self'`; img, font, connect and frame sources limited to the media store, the bot check and Google sign-in as chosen; `upgrade-insecure-requests` | application (nonce per request needs the app) | scan: header present; no `unsafe-inline` for scripts; report-only first on staging |
| 4 | X-Content-Type-Options | `nosniff` | proxy | scan |
| 5 | Frame protection | `frame-ancestors 'none'` in the CSP, plus `X-Frame-Options: DENY` for older browsers; a later payment page may need an exception (architecture section 9) | application for CSP, proxy for X-Frame-Options | scan |
| 6 | Referrer-Policy | `strict-origin-when-cross-origin` | proxy | scan |
| 7 | Permissions-Policy | a minimal policy denying camera, microphone, geolocation, payment and USB unless a feature needs one | proxy | scan |
| 8 | Cross-Origin-Opener-Policy | `same-origin` | proxy | scan |
| 9 | Cookies | session cookies `HttpOnly`, `Secure`, `SameSite=Lax` (D-034); no cookie on public pages for anonymous visitors | application | end-to-end test inspects cookies |
| 10 | Admin and API responses | `Cache-Control: no-store` on authenticated routes (D-028) | application | end-to-end test |
| 11 | Server identification | no framework or version banner (`X-Powered-By` off, proxy version hidden) | application and proxy | scan |
| 12 | Staging only | `X-Robots-Tag: noindex` on every response | proxy | scan on staging |
| 13 | TLS | TLS 1.2 minimum, TLS 1.3 preferred, modern cipher suites only | proxy | TLS scan in stage 15 |

A header that is set in two places is a finding: each row names one writer.

## 11. Access model

| Who or what | May change | Route |
| --- | --- | --- |
| The owner | everything below, production deploys and rollbacks, DNS (U-002), hosting account (U-018), secrets | runbook procedures; hosting provider console; SSH with the owner's key |
| Ahmed Azim | code through pull requests; staging through `main` merges | pull request; the staging pipeline |
| CI on `main` | staging only | the staging deploy key, restricted on the host to the deploy command |
| CI on pull requests and developer branches | nothing outside the job | no secrets |
| The designated administrator (today the owner, Clarification A3) | release and rollback from the runbook (R-029) | as DS-3 decides |
| Break-glass | a host that SSH cannot reach | the hosting provider's own web console, by the owner; a second owner-held SSH key kept offline. Every use is recorded as an emergency D- |

Access changes (SSH keys, firewall rules, accounts) follow checklists section 11: a confirmed out-of-band path first, a second live session kept open, and each change is an A3 step.

## 12. Proposed delivery decisions for the owner

None is decided. Each needs the owner's answer, then a D- id from the orchestrator. Recommendation first.

| Id | Decision | Recommendation and reason | Alternatives and what changes | Blocks |
| --- | --- | --- | --- | --- |
| DS-1 | Delivery platform | Plain Docker Compose with a scripted deploy: all delivery definitions are reviewed code, no second privileged web panel at T3 (section 4) | Coolify: a web interface for releases and backups, easier for a non-developer administrator; adds a control plane to secure and settings outside version control | F-003 build |
| DS-2 | Reverse proxy | Traefik v3: automatic TLS plus built-in rate limits and headers; also Coolify's default | Caddy 2: simpler configuration; rate limits then only in the application, or a custom build with a third-party module | F-003 build |
| DS-3 | How production is promoted and who approves | The owner runs the promotion command on the production host with the staging-verified digest (release-runbook.md, procedure 1B). No production credential is held in GitHub, and it does not depend on a GitHub plan feature | (b) A manual GitHub workflow restricted to `main`, with a check that the person starting it is the owner, and the production deploy key as an environment secret (needs GitHub Team or higher; one click for an administrator; a production credential then lives in GitHub). (c) GitHub Enterprise, for required reviewers on the production environment (cost) | F-003 production readiness |
| DS-4 | GitHub plan for the organisation | Confirm the organisation's plan, and obtain GitHub Team (the education offer, if the Academy qualifies) before F-002, because protected branches on a private repository need it | Stay on the free plan: `main` cannot be protected on a private repository, which breaks R-061 and D-004 | F-002 |
| DS-5 | Container registry | The GitHub Container Registry, private, under the organisation: same account and access as the code, pushed by the job token; storage within the plan's allowance (cost UNKNOWN until DS-4) | A registry on the staging host (no provider, but one more service to secure and back up); Docker Hub private repositories (another account and cost) | F-002 stage 13 |
| DS-6 | Where backups live (the second failure domain) | Object storage at a provider other than the VPS provider, in an Academy-owned account, encrypted by restic before upload so the storage provider sees no content | Google Workspace Shared Drive through rclone (DP-058), which PRD 21.1 allows; no new provider, but storage quotas and API limits apply. Either way, where personal data may be held waits for U-013 | F-004 production readiness |
| DS-7 | How `web` is replaced during a release | Start the new `web` beside the old one, wait for its health check, then stop the old one: no planned downtime, which is what architecture section 13 states | Stop then start (recreate): simpler, but each release interrupts the site for the start time, typically seconds to a minute; the architecture's "no downtime planned" would then need amending | F-003 build |
| DS-8 | Static analysis (SAST) | CodeQL if the organisation's plan includes code scanning for private repositories at no cost (confirmed with DS-4); otherwise no separate SAST in Milestone 1, recorded as a D- with a revisit before Milestone 2 (money), relying on the lint rules, review and the dependency and container scans | A paid code-scanning product or a third-party SAST tool, whose licence and data handling would first need a DP- record | F-002 stage 10 |
| DS-9 | Does the visual comparison block merges? | Report only on every `main` build; blocking at the cutover gate, where every template's difference must be accepted or fixed (AC-189). The rebuilt design is meant to differ from the baseline (D-009), so blocking every build would block intended change | Block every build (every intended change needs a new accepted baseline first) | F-036 gate |
| DS-10 | HSTS preload | Not at cutover. Revisit after three months of stable HTTPS on every subdomain; preload is hard to undo | Preload at cutover (strongest protection; any subdomain without HTTPS then breaks for months) | nothing before cutover |
| DS-11 | How staging is kept private | Basic authentication at the proxy plus `noindex`, and SSH limited to the developers' keys: works from anywhere, nothing indexed | An IP allow-list (stronger, but home and mobile addresses change); public with `noindex` only (weakest) | F-003 staging |
| DS-12 | Image signing for T3 provenance | Record the digest pin, the SBOM and the pipeline run id per release in Milestone 1, and accept "no signature" by a D- with a revisit before Milestone 2; add signing when payments arrive | Sign images now with a key held in the secret store (one more key to protect and rotate); use the platform's build attestations if the plan provides them for private repositories (UNKNOWN) | release gate at T3 |
| DS-13 | A standing allowance for CI on `main` to push the image and deploy it to staging | Grant it: action "push the image to the private registry and deploy it to staging"; scope staging only, from `main` only; limit one deploy per merge; review at each milestone; off switch: disable the staging deploy workflow. Reason: pushing and deploying are A3 acts, and asking for each staging deploy would stall the team while staging holds only synthetic data | No allowance: the owner starts each staging deploy by hand (slower feedback, no loss of safety for production) | F-003 staging |

## 13. Cost

Every figure is UNKNOWN, because the plans, providers and caps are open (U-018, U-009, U-094, DS-4 to DS-6). The metered items are: two VPS plans, backup storage, registry storage, CI minutes, the email provider, the media store and CDN (F-006), and the bot check if paid. With no owner cap there is no apply (checklists section 8). F-003 prices each with three figures (one-off, monthly at expected load, ceiling) before anything is bought.

## 14. Findings raised by this spec

Local keys DSF-n; the orchestrator allocates ids.

| Key | Finding | Severity | Route |
| --- | --- | --- | --- |
| DSF-1 | Protected branches, environment secrets and required reviewers depend on the GitHub plan, which is UNKNOWN; on the free plan `main` cannot be protected in a private repository (R-061, D-004) | HIGH | the owner, DS-4 |
| DSF-2 | The gitleaks GitHub Action is under a proprietary end-user licence agreement, not an open-source licence (OBSERVED, its licence file, 2026-09-23). The pipeline therefore runs the MIT-licensed gitleaks binary directly (dependencies.md, DP-059 and DP-060) | MEDIUM | closed by design |
| DSF-3 | A Next.js build of Payload pages may try to reach the database at build time. The build must use a job-local PostgreSQL with synthetic data and must never receive a staging or production credential | HIGH | eng-develop (run notes), eng-test |
| DSF-4 | Architecture section 13 plans no downtime for Milestone 1 releases, which a single host meets only with the start-then-stop replacement of DS-7 | MEDIUM | the owner, DS-7; eng-architect if DS-7 chooses recreate |
| DSF-5 | D-040 names three roles; the PostgreSQL image also creates a bootstrap superuser. This spec confines it to provisioning and break-glass; eng-data should state it in the baseline migration plan | LOW | eng-data |
| DSF-6 | Revalidation by tag (D-028) is held per process. A second `web` replica would serve stale pages without a shared cache handler | LOW | eng-architect, when scaling is considered |
| DSF-7 | Outbound traffic from `web` and `worker` is not restricted by destination in Milestone 1 | LOW | revisit at Milestone 2 |

## 15. Open items this spec depends on

U-018 (hosting accounts and plans: blocks F-003), U-011 (recovery objectives: blocks production readiness), U-002 (DNS: blocks the cutover and staging hostnames), U-012 (availability period and maintenance window), U-009 (email provider: a secret and an outbound destination), U-094 (CDN proxy and bot check: edge design and a secret), U-013 (where personal data and backups may be held), U-073 (Google API authorisation: the OAuth client per environment), F-006 (media store), and DS-1 to DS-13 above.
