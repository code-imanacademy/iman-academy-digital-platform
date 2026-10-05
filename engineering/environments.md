schema: 1
version: 2
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:54Z
revised: 2026-09-23T10:12Z
status: proposed
based-on: infrastructure.md@2 (proposed, this run), architecture.md@2 (sections 9, 12, 14), decisions-architecture.md (D-017, D-026, D-027, D-034, D-040 proposed; D-045 DECIDED; D-046, D-047, D-049 proposed), decisions.md (D-004, D-042, D-043, D-044 DECIDED), reports/review-delivery-2026-09-23.md, requirements/cross-cutting.md@1 (R-040, R-041), open-questions/m0-m1.md@1 (U-002, U-009, U-011, U-013, U-018, U-073, U-094), repository at 0b4182c (.gitignore, .githooks/)
writer: eng-devsecops

# Environment specification (ENVIRONMENT_SPEC)

The one record of the platform's environments: what each is for, its class, what isolates it, what data it may hold, where its secrets live (by name and location, never by value), who may change it and by which route. The mechanism behind these rows is in `infrastructure.md`. No hostname, address or account id appears here; each is recorded only in the owner's password manager and in the host's own configuration.

Two periods, as in infrastructure.md (D-043):

- **Now.** Two E0 environments exist, one on each developer PC, each with its own local PostgreSQL. There is no staging, no production host and no central VPS. The local CI runs on each PC before a push. The project map is committed and rebuilt after every commit, merge and sync (D-042).
- **Later.** Once a central VPS and hosting accounts exist (U-018), E1 staging and E3 production are provisioned, plus a restore target that exists only during a restore rehearsal (D-044). Once the Organization plan exists (DS-4), GitHub-side protection and environment secrets become available.

There is no separate pre-production (E2): staging plays that part later. No per-pull-request preview is planned.

## Changes in version 2

| Key | How it is addressed |
| --- | --- |
| RF-A1 | The backup service uses its own backup role credential, `db_backup_password` (D-045); the read-only credential no longer lists the backup service as a consumer (section 4) |
| RF-A2 | The environments are split into now and later; GitHub environment secrets and the `staging` environment are future items until DS-4 (sections 1, 4, 6) |
| RF-A3 | No staging host exists; the staging deploy credential is recorded as a future requirement: a pull deploy by the staging host with no credential in GitHub, or a credential bound to `main` by a deployment-branch policy and a forced command (section 4) |
| RF-A5 | The production host holds an append-only backup credential; the prune credential and the restore target's read credential are separate and never on the production host (section 4) |
| RF-A6 | The restore target is its own environment row, with its own read credential for the backup destination (section 1 and section 4) |
| RF-A7 | Staging may hold only content already public on iman.academy and synthetic data; restore rehearsals never run on staging, and developer staging access never covers the restore target (D-044, section 1) |
| RF-A8 | `auth_secret` is no longer the emergency sign-out; emergency sign-out is the audited application actions of D-046 (section 4) |
| RF-A9 | New secret `revalidate_internal_secret` for the worker's retries through `web`'s internal endpoint, and the `public-consent` zone in the media rows (D-047; sections 4 and 5) |
| RF-A14 | The committed project map and the local CI are part of E0 (section 1) |
| RF-A15 | Values without an owner source are marked proposed or UNKNOWN |
| RF-A21 | The access model states that every production action depends on the owner alone, and points to DS-16 for a stand-in (section 3) |
| RF-A22 | The registry pull credential belongs to an Academy-owned machine identity, never a personal token (section 4) |
| RF-A25 | The read-only credential's consumer is the read-only checks of eng-data and eng-verify; no reporting service exists (section 4) |
| RF-B1 | The read-only role is denied every secret-class column (D-045); the backup role is the only one that reads them for a dump |
| RF-B7 | A production backup is restored only onto the restore target, never onto staging (D-044; sections 1 and 6) |

## 1. Environments

### Now

| Field | E0 local development (one per developer PC) |
| --- | --- |
| Purpose | each developer's own build, run and test: the owner's PC (branch `dev-azim`) and Ahmed Azim's PC (branch `dev-ahmed`) |
| Class and how it is resolved | E0: no remote host. `IADP_ENV=local` on the developer's machine; the local database answers only on that machine |
| Hosts by role | the developer's PC: the application run from source, and a local PostgreSQL (a native install or a container; the owner's PC has a PostgreSQL 17 installation, OBSERVED 2026-09-23; Ahmed Azim's PC UNKNOWN). The major version matches the one infrastructure.md section 3 names for every environment (proposed 17 until 18 is proved) |
| Isolation | local only. No credential for any remote environment on a developer PC, because none exists yet |
| Data rule | synthetic only (R-041). No WordPress export, no dump, no real person's data |
| Checks | the local CI, run by `.githooks/pre-push` through `node tools/ci/local-ci.mjs`: project map tests, map freshness, secret scan of the pushed commits, and the application stages once the application exists (infrastructure.md section 2.1). Bypass only with the owner's explicit approval |
| Project map | rebuilt and committed after every commit, merge and rebase by the hooks in `.githooks/`, once `tools/project-map/setup.mjs` has run in that clone (D-042) |
| Outbound email | captured locally (a local mail catcher), never delivered |
| Google sign-in | a test identity strategy for non-production only (architecture section 3); Google sign-in only with a separate development OAuth client |
| Bot check | provider test keys, or disabled by the non-production flag |
| Who may change it | the developer who owns the PC |
| Backups | none (synthetic data; the code is in the remote repository) |
| Recovery targets, cost | not applicable |

### Later

| Field | E1 staging | E3 production | Restore target (production data class) |
| --- | --- | --- | --- |
| Purpose | integration, release rehearsal, owner acceptance, incident rehearsals with synthetic accounts, visual comparison (R-300), the import rehearsal on public content | the public site iman.academy, and trust.iman.academy when the owner publishes it (U-052) | restore rehearsals of production backups (AC-005) and the total-host-loss rehearsal, nothing else (D-044) |
| Class and how it is resolved | E1: from the staging host's identity file written at provisioning (`staging`); checked before every step (release-runbook.md 0.4) | E3: from the production host's identity file (`production`); anything that cannot be resolved is treated as E3 | handled as E3 for data, because it holds production data. Identity file `restore-target` |
| Hosts by role | one VPS: proxy, web, worker, migrate (one-shot), db, backup | one VPS, separate from staging, under an Academy-owned account (U-018): the same services | an isolated instance created for one rehearsal and destroyed after it. Until a central VPS exists, the owner's own local environment plays this part (D-044) |
| Isolation | its own VPS, database, secrets, OAuth client, email identity or sandbox; no network path to production | its own VPS and account scope; secrets never shared with E1 | not reachable from the internet; reachable only by the owner or the designated administrator; no developer staging access covers it; no outbound email |
| Data rule | content already public on iman.academy (pages, posts, public media, redirects), imported from the WordPress export with every personal field of form entries and users left out, plus synthetic or masked data (R-041; D-044). Never any other personal data, and never a production backup | real: published content, staff identities, enquiry submissions, images of students | a restored production backup, for the length of one rehearsal. Destroyed afterwards, with the destruction recorded |
| Outbound email | only to an allow-list of the team's own addresses, or the provider's sandbox (U-009) | delivered | none |
| Google sign-in | a separate staging OAuth client (U-073) | the production OAuth client (U-073), restricted to the Academy's Workspace domain (D-017) | the sign-in check uses a staff account with a password and second factor (release-runbook.md 4B); Google sign-in is not expected to work there |
| Search engines | `noindex` on every response and a disallow-all robots file; access as DS-11 decides | indexed | not reachable |
| Designated credential | the staging pull-deploy identity of DS-13; the owner's and Ahmed Azim's SSH keys | the owner's SSH key and the promotion route of DS-3; the provider console as break-glass (owner only) | the owner's key; the restore target's read credential for the backup destination |
| Who may change it, and how | the pull deploy from `main` (deploy only); the owner and Ahmed Azim by SSH for diagnosis; configuration changes by pull request | the owner, or the designated administrator with the owner's approval for that occasion, by the runbook procedures; every deploy, rollback, restore, access change and secret rotation is an A3 step | the owner or the designated administrator, by release-runbook.md 4B and 4C; each rehearsal is an A3 step |
| Certificates | automatic, issued and renewed by the staging proxy; expiry alerted by eng-telemetry | automatic, as staging; expiry recorded and alerted before it lapses | none, or self-signed |
| Backups | none of its own (public and synthetic data, re-importable) | nightly, encrypted, second failure domain, append-only from the host (infrastructure.md section 10; DS-6) | none; it is destroyed after use |
| Monitoring | health and error signals, not paging | outside uptime monitor on the home page and the health endpoint (R-020), alerts for jobs, outbox, backups and certificates (telemetry.md) | none beyond the rehearsal's own record |
| Recovery targets | none | UNKNOWN (U-011). Recommended for Milestone 1: restore within 4 hours, lose at most 24 hours (proposed) | not applicable |
| Time to live and cost ceiling | permanent; cost UNKNOWN (U-018) | permanent; cost UNKNOWN (U-018) | one rehearsal (proposed: destroyed the same day); cost UNKNOWN |
| D- ids for widened access, changed isolation or downgraded scans | none | none | none |

## 2. What is UNKNOWN

| Item | Why it matters | Open item |
| --- | --- | --- |
| The GitHub plan, and whether `code-imanacademy` is an organisation or a personal account | whether `main` can be protected, environment secrets used and a hosted CI run | DS-4 |
| Hosting plans and the account that holds the VPS hosts | nothing later can be provisioned, sized or costed; the account must be Academy-owned | U-018 |
| Where DNS for iman.academy is managed, and who holds that account | staging hostnames, the cutover switch, the TTL lowering and the rollback to WordPress | U-002 |
| Recovery objectives | the backup schedule and the restore rehearsal are judged against them | U-011 |
| Availability period and maintenance window | when emergency and planned maintenance may happen | U-012 |
| Email provider | a secret per environment, and staging's sending rule | U-009 |
| CDN proxy and bot-check providers | edge configuration, trusted client-address ranges, a purge credential, bot-check keys | U-094 |
| Google API authorisation | the OAuth client per environment | U-073 |
| Where personal data and backups may be held, and for how long | the backup destination (DS-6), its retention (DS-15) and the providers above | U-013 |
| The PostgreSQL major version | every environment, the developer PCs included, must run the same one | proved in F-002 (infrastructure.md section 3) |
| Ahmed Azim's PC: operating system, Node.js and PostgreSQL versions, whether gitleaks is installed | the local CI and the local database must behave the same on both PCs | ask Ahmed Azim; ASSUMED non-material until F-002 |
| The operating system of each later host | patching and support window | chosen with U-018 |

## 3. Access model

Now:

- The owner and Ahmed Azim each control their own PC. Both can push both developer branches, and the sync-dev skill pushes both.
- Only the owner merges into `main`, and only through a pull request (infrastructure.md section 2.3). Nothing technical enforces this until DS-4 (D-043).
- No one holds any credential for a remote environment, because none exists.

Later:

- The owner holds full access to every host and the hosting account, and is the only person who acts on production today. Every production action depends on the owner alone; a stand-in for an S1 incident is DS-16 in infrastructure.md (RF-A21).
- The designated administrator (today the owner, Clarification A3) releases, rolls back and restores from the runbook (R-029). If the owner designates someone else, their access is added as an access change, and DS-1 and DS-3 are reconsidered. The A3 approval stays the owner's.
- Ahmed Azim holds SSH access to staging for diagnosis and no production or restore-target access, unless the owner grants a named, time-boxed task (an A3 access change with a D-).
- The pipeline holds no deploy secret under the recommended DS-13 pull deploy. Pull-request runs and developer-branch runs hold no secret.
- Staff of the Academy never have host access. Their access to the platform is through application roles (D-018), which offboarding suspends (D-034).
- Break-glass: the hosting provider's console, used by the owner only, and a second owner-held SSH key kept offline. Each use is recorded as an emergency D- (release-runbook.md, procedure 6).
- Every SSH key is named in the host's authorised-keys file by person, reviewed at each milestone and removed the day a person leaves.

## 4. Secrets by name and location

Proposed names. Develop confirms each in its run notes; this spec is the contract owner of the names. Values are never written anywhere in the repository. "Host secrets directory" means the per-host directory outside any checkout, readable only by root and the deploy identity, one file per secret, mounted into the listed services only. "Password manager" means the Academy's password manager under the owner's control, which holds the master copy of every E3 secret. Rotation periods are proposed (the architecture's yearly design default); none has an owner source.

Now, only the E0 column applies, and it holds synthetic development values.

| Secret (proposed name) | Consumer services | E0 location | E1 location (later) | E3 location (later) | Rotation (proposed) |
| --- | --- | --- | --- | --- | --- |
| `db_bootstrap_password` (PostgreSQL superuser) | db (initialisation only) | developer `.env` (synthetic) | staging host secrets directory | production host secrets directory; password manager | on any suspected exposure; yearly |
| `db_owner_password` (owner role, D-045) | migrate; the restore procedure | developer `.env` | staging host secrets directory | production host secrets directory; password manager | yearly; on departure of anyone who could read it |
| `db_app_password` (application role) | web, worker | developer `.env` | staging host secrets directory | production host secrets directory; password manager | yearly; on departure |
| `db_backup_password` (backup role, D-045: SELECT on every table, secret columns included, no write) | backup only | developer `.env` (for the grant tests) | staging host secrets directory | production host secrets directory; password manager | yearly; on departure |
| `db_readonly_password` (read-only role: secret-class columns revoked) | the read-only checks of eng-data and eng-verify; no reporting service exists yet (RF-A25) | developer `.env` | staging host secrets directory | production host secrets directory; password manager | yearly; on departure |
| `payload_secret` | web, worker, migrate | developer `.env` | staging host secrets directory | production host secrets directory; password manager | yearly, scheduled, because rotating it may end sessions |
| `auth_secret` (Better Auth signing secret, D-017) | web, worker | developer `.env` | staging host secrets directory | production host secrets directory; password manager | yearly, scheduled. Never rotated as an emergency sign-out: it may also invalidate encrypted second-factor secrets (D-046, INFERRED, proved in slice S1) |
| `revalidate_internal_secret` (the worker's calls to `web`'s internal revalidation endpoint, D-047) | web, worker | developer `.env` | staging host secrets directory | production host secrets directory; password manager | yearly; on departure |
| `google_oauth_client_secret` | web | a development OAuth client, or none with the test identity strategy | staging OAuth client, staging host secrets directory | production OAuth client, production host secrets directory; password manager | on departure of a Workspace administrator; yearly (U-073) |
| `email_provider_credential` (U-009) | worker | none (local mail catcher) | staging host secrets directory (sandbox or restricted key) | production host secrets directory; password manager | yearly; on departure |
| `botcheck_secret_key` (U-094) | web | provider test key | staging host secrets directory | production host secrets directory; password manager | yearly |
| `media_store_credential` (F-006; per zone where the store differs, `public-media` and `public-consent`) | web, worker | a local store, or none | staging host secrets directory, staging buckets only | production host secrets directory, production buckets only; password manager | yearly; on departure |
| `cdn_purge_token` (only if U-094 brings a CDN proxy) | worker | none | none | production host secrets directory; password manager | yearly |
| `backup_repository_password` (restic encryption key) | backup; the restore procedure | none | none | production host secrets directory; password manager (the copy that makes a restore possible when the host is lost). The restore target receives it from the password manager for one rehearsal and never keeps it | only with a planned re-encryption; never lost |
| `backup_append_credential` (DS-6: may add snapshots, may not delete) | backup | none | none | production host secrets directory; password manager | yearly |
| `backup_prune_credential` (DS-6: may prune; used only once a retention is decided, DS-15) | the prune step, run away from the production host | none | none | password manager only; never on the production host | yearly |
| `backup_read_credential` (read-only access to the backup destination) | the restore procedure | none | none | password manager only; loaded onto the restore target for one rehearsal | yearly |
| `registry_pull_token` (read-only, an Academy-owned machine identity, never a personal token, RF-A22) | the host's Docker login | none | staging host, Docker credential store | production host, Docker credential store; password manager | yearly; on departure of whoever administers the identity |
| `staging_basic_auth` (if DS-11 chooses it) | proxy | none | staging host secrets directory (hashed form in the proxy configuration) | none | on departure |
| Staging deploy credential | the staging pull deploy (DS-13) | none | under the recommended pull deploy, only the registry pull token above; nothing in GitHub. If the owner chooses a push deploy: a GitHub environment `staging` secret, admitted to `main` alone by a deployment-branch policy, with a forced command on the host (needs the plan of DS-4) | none | yearly; on departure |
| Production promotion credential | the owner | none | none | as DS-3 decides: the owner's own SSH key (recommended) | as DS-3 decides |
| TLS private keys | proxy | none | generated by the proxy inside its certificate volume; never exported | same | renewed automatically |

Rules. No secret is shared between E1 and E3. None is placed in an image, a build argument, a log, an error report or client code (R-040). A new secret is added to this table before any code reads it. Emergency sign-out is never done by rotating a secret: it is the two audited application actions of D-046 ("end sessions of this account", "end all sessions"), and if the application is down, the owner stops `web` and `worker` (release-runbook.md procedure 5).

## 5. Configuration keys (non-secret environment values)

Values that differ by environment and are not secret. Business values the PRD expects to change are not here: they live in the configuration service (D-020). Proposed names, version 2.

| Key | Meaning | E0 | E1 | E3 |
| --- | --- | --- | --- | --- |
| `IADP_ENV` | environment name; the application refuses the test identity strategy and test keys when this is `production` | `local` | `staging` | `production` (the restore target uses `restore-target`, which the application treats like production) |
| `IADP_ROLE` | process role of the one image: `web`, `worker` or `migrate` (D-026) | per service | per service | per service |
| `SITE_URL_MAIN`, `SITE_URL_TRUST` | public base address of each site (D-023) | local addresses | staging addresses (U-002) | iman.academy and trust.iman.academy |
| `DATABASE_HOST`, `DATABASE_NAME` | where the database is; the user and password come from the secrets. `DATABASE_NAME` is the key a path B rollback changes to point `web` and `worker` at a restored database (release-runbook.md procedure 2) | the local database | the `db` service | the `db` service |
| `GOOGLE_CLIENT_ID`, `GOOGLE_WORKSPACE_DOMAIN` | staff Google sign-in (D-058): the OAuth client id and the Workspace domain whose `hd` claim is required. Set together with the secret `google_oauth_client_secret`, read as `GOOGLE_OAUTH_CLIENT_SECRET`; with none of the three, Google sign-in is off. The secret `auth_secret` is read as `AUTH_SECRET`. Added by F-021 (2026-09-24) | a development OAuth client, or unset | the staging OAuth client | the production OAuth client, `iman.academy` |
| `DATABASE_PORT`, `DATABASE_USER` | the database port (default 5432) and the application role's user name; its password is the secret `db_app_password`, read as `DB_APP_PASSWORD`. Added by F-002 (2026-09-24), which reads them in src/modules/system/env.ts | the local port of docker-compose.yml (D-055), a local user | the `db` service, the application role | the `db` service, the application role |
| `INTERNAL_REVALIDATE_URL` | the address on the backend network where `worker` reaches `web`'s internal revalidation endpoint (D-047); never routed by the proxy | local address | backend address | backend address |
| `EMAIL_FROM_ADDRESS` | the role mailbox that sends (U-007, D-072) | a local address | `no-reply@iman.academy` (D-072) | `no-reply@iman.academy` (D-072) |
| `EMAIL_ALLOWLIST` | staging only: the only recipients mail may reach | not used | the team's addresses | not used |
| `LOG_LEVEL` | log verbosity; never logs personal fields at any level | `debug` | `info` | `info` |
| `IADP_CLIENT_IP_HEADER` | the request header that carries the visitor's address, for the form rate limit (F-028, D-092, AC-039): `x-real-ip` or `x-forwarded-for` (its last entry), named only where the proxy in front overwrites it on every request; `none` trusts no header and counts every request as one source. Production and the restore target refuse to start with `none`. Added 2026-10-05 | `none` | `none` until staging has the proxy (F-003); then as production | `x-real-ip`, with the proxy (DS-2) set to overwrite it, proved before forms go live |
| `TRUSTED_PROXY_RANGES` | client-address ranges whose forwarded headers are trusted (U-094) | none | none | the CDN's ranges, if a CDN proxy is chosen |
| `RATE_LIMIT_*` | technical defaults for the proxy limits (proposed, set in F-003) | relaxed | as production | set in F-003 |
| `CONSENT_IMAGE_MAX_AGE` | cache lifetime of `public-consent` image responses (D-047); proposed in F-006, no owner source | short | as production | set in F-006 |

## 6. Trigger map

One line per rule: `ref or event | pipeline | target environment | approval`.

Now:

- push to `dev-ahmed` or `dev-azim` from a developer PC | local CI (`.githooks/pre-push`) | none | none; a failing stage refuses the push; `--no-verify` only with the owner's explicit approval
- commit, merge or rebase on a developer PC | project map hooks (D-042) | none | none
- pull request into `main` | the owner's review, and Ahmed Azim's review when the owner opened it (infrastructure.md section 2.3) | none | the owner merges
- merge on GitHub | no hook runs; `main` carries the developer branch's committed map (expected, D-042) | none | none

Later:

- push to a developer branch | hosted CI stages 1 to 6 | none | none
- pull request into `main` | hosted CI stages 1 to 12 | none | none; no secret available
- merge into `main` | hosted CI stages 1 to 16; the staging host pulls the digest | E1 staging | A3 by the standing allowance of DS-13; staging holds public and synthetic data only
- weekly schedule on `main` | stages 2, 9 and 12 against the production digest read from the latest release record | none | none
- the owner runs the promotion | release-runbook.md 1B | E3 production | A3, the owner's approval for that occasion, naming the digest (DS-3)
- the owner or the designated administrator runs a rollback, restore or emergency procedure | release-runbook.md procedures 2, 4B, 4C, 5, 6 | E3, or the restore target for a rehearsal | A3 each occasion; never E1 for a production backup

A production deploy is never triggered by a push, a merge or a schedule.
