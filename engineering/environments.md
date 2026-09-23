schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:54Z
status: proposed
based-on: infrastructure.md@1 (proposed, this run), architecture.md@2 (sections 9, 12, 14), decisions-architecture.md (D-017, D-026, D-027, D-034, D-040, proposed), decisions.md (D-004), requirements/cross-cutting.md@1 (R-040, R-041), open-questions/m0-m1.md@1 (U-002, U-009, U-011, U-013, U-018, U-073, U-094), repository at 7fbd018 (.gitignore)
writer: eng-devsecops

# Environment specification (ENVIRONMENT_SPEC)

The one record of the platform's environments: what each is for, its class, what isolates it, what data it may hold, where its secrets live (by name and location, never by value), who may change it and by which route. The mechanism behind these rows is in `infrastructure.md`. No environment exists yet: E0 is created in F-002, E1 and E3 in F-003. No hostname, address or account id appears here; each is recorded only in the owner's password manager and in the host's own configuration.

Three environments. There is no separate pre-production (E2): staging plays that part, which a two-person team and one platform can bear. An ephemeral environment (a per-pull-request preview) is not planned; if one is wanted later it gets a row here with a cost ceiling and a time to live.

## 1. Environments

| Field | E0 local development | E1 staging | E3 production |
| --- | --- | --- | --- |
| Purpose | each developer's machine: build, run and test | integration, release rehearsal, owner acceptance, restore and incident rehearsals, visual comparison (R-300) | the public site iman.academy, and trust.iman.academy when the owner publishes it (U-052) |
| Class and how it is resolved | E0: no remote host; the Compose project runs on the developer's machine with a local database container | E1: resolved from the staging host's identity file written at provisioning (environment name `staging`) and the staging deploy key; checked before every step (release-runbook.md, procedure 0) | E3: resolved from the production host's identity file (`production`); anything that cannot be resolved is treated as E3 |
| Hosts by role | the developer's machine | one VPS: proxy, web, worker, migrate (one-shot), db, backup | one VPS, separate from staging, under an Academy-owned account (U-018): the same services |
| Isolation | local only; no credential for E1 or E3 on a developer machine except the owner's own keys | its own VPS, its own database, its own secrets, its own OAuth client, its own email sending identity or sandbox, its own backup repository; no network path to production | its own VPS and account scope; secrets never shared with E1 (infrastructure.md section 5) |
| Data rule | synthetic only (R-041) | synthetic or masked only (R-041, DECIDED). A production backup restored here for the restore rehearsal (AC-005) is an owner-approved A3 step; the copy is checked, then the staging database and media are wiped and re-seeded with synthetic data the same day, and the wipe is recorded | real: published content, staff identities, enquiry submissions, images of students (architecture section 9) |
| Outbound email | captured locally (a local mail catcher), never delivered | delivered only to an allow-list of the team's own addresses, or the provider's sandbox mode (U-009) | delivered |
| Google sign-in | a test identity strategy for non-production only (architecture section 3, seams); Google sign-in only with a separate development OAuth client | a separate staging OAuth client (U-073) | the production OAuth client (U-073), restricted to the Academy's Workspace domain (D-017) |
| Bot check | test keys from the provider, or disabled by the non-production flag | test or staging keys | production keys (U-094) |
| Search engines | not reachable | `noindex` on every response and a disallow-all robots file; access protected as DS-11 decides | indexed |
| Designated credential | none remote | the staging deploy key (GitHub environment `staging`), restricted on the host to the deploy command; the owner's and Ahmed Azim's SSH keys | the owner's SSH key and the production promotion route of DS-3; the provider console as break-glass (owner only) |
| Who may change it, and how | the developer | CI on `main` (deploy only); the owner and Ahmed Azim by SSH for diagnosis; configuration changes by pull request | the owner only, by the runbook procedures; every deploy, rollback, restore, access change and secret rotation is an A3 step approved for that occasion |
| Certificates | none, or a local self-signed certificate | automatic, issued and renewed by the staging proxy; expiry read from the proxy and alerted by eng-telemetry | automatic, as staging; the expiry of each certificate is recorded after issue and alerted before it lapses |
| Backups | none | none of its own (synthetic data); used as the restore target | nightly, encrypted, second failure domain (infrastructure.md section 9; DS-6) |
| Monitoring | none | health and error signals, not paging | outside uptime monitor every minute on the home page and the health endpoint (R-020), alerts for jobs, outbox, backups and certificates (architecture section 12; TELEMETRY_SPEC of eng-telemetry) |
| Recovery targets | none | none | UNKNOWN (U-011). Recommended for Milestone 1: restore within 4 hours, lose at most 24 hours |
| Time to live and cost ceiling | not applicable | permanent; cost UNKNOWN (U-018) | permanent; cost UNKNOWN (U-018) |
| D- ids for widened access, changed isolation or downgraded scans | none | none | none |

## 2. What is UNKNOWN

| Item | Why it matters | Open item |
| --- | --- | --- |
| Hosting plans and the account that holds both VPS | nothing can be provisioned, sized or costed; the account must be Academy-owned, not personal | U-018 (blocks F-003) |
| Where DNS for iman.academy is managed, and who holds that account | staging hostnames, the cutover switch, the TTL lowering and the rollback to WordPress all depend on it | U-002 (blocks F-036) |
| Recovery objectives | the backup schedule and the restore rehearsal are judged against them | U-011 (blocks production readiness) |
| Availability period and maintenance window | when emergency and planned maintenance may happen | U-012 |
| Email provider | a secret per environment, and staging's sending rule | U-009 (blocks F-026) |
| CDN proxy and bot-check providers | edge configuration, trusted client-address ranges, a purge credential, bot-check keys | U-094 |
| Google API authorisation | the OAuth client per environment | U-073 |
| Where personal data and backups may be held | the backup destination (DS-6) and the providers above | U-013 |
| The organisation's GitHub plan | whether `main` can be protected and environment secrets used | DS-4 |
| The operating system of each host | patching and support window; any supported long-term-support Linux fits | chosen with U-018 (ASSUMED non-material until then) |

## 3. Access model

- The owner holds full access to both hosts and the hosting account, and is the only person who acts on production.
- Ahmed Azim holds SSH access to staging for diagnosis and no production access, unless the owner grants it for a named task (an A3 access change, time-boxed, with a D-).
- CI holds the staging deploy key only. Pull-request runs and developer-branch runs hold no secret.
- The designated administrator (today the owner, Clarification A3) releases and rolls back from the runbook (R-029). If the owner designates someone else, their access is added as an access change and DS-1 and DS-3 are reconsidered.
- Staff of the Academy never have host access. Their access to the platform is through application roles (D-018), which offboarding suspends (D-034).
- Break-glass: the hosting provider's console, used by the owner only, and a second owner-held SSH key kept offline. Each use is recorded as an emergency D- (release-runbook.md, procedure 6).
- Every SSH key is named in the host's authorised-keys file by person, reviewed at each milestone and removed the day a person leaves.

## 4. Secrets by name and location

Proposed names. Develop confirms each in its run notes; this spec is the contract owner of the names (a change mid-flight is a contract stop). Values are never written anywhere in the repository. "Host secrets directory" means the per-host directory outside any checkout, readable only by root and the deploy identity, one file per secret, mounted into the listed services only (infrastructure.md section 5). "Password manager" means the Academy's password manager under the owner's control, which holds the master copy of every E3 secret.

| Secret (proposed name) | Consumer services | E0 location | E1 location | E3 location | Rotation |
| --- | --- | --- | --- | --- | --- |
| `db_bootstrap_password` (PostgreSQL superuser) | db (initialisation only) | developer `.env` (synthetic) | staging host secrets directory | production host secrets directory; password manager | on any suspected exposure; yearly |
| `db_owner_password` (D-040 owner role) | migrate; the restore procedure | developer `.env` | staging host secrets directory | production host secrets directory; password manager | yearly; on departure of anyone who could read it |
| `db_app_password` (D-040 application role) | web, worker | developer `.env` | staging host secrets directory | production host secrets directory; password manager | yearly; on departure |
| `db_readonly_password` (D-040 read-only role) | backup; reporting | developer `.env` | staging host secrets directory | production host secrets directory; password manager | yearly; on departure |
| `payload_secret` | web, worker, migrate | developer `.env` | staging host secrets directory | production host secrets directory; password manager | yearly; rotating it may end sessions, so it is scheduled |
| `auth_secret` (Better Auth signing secret, D-017) | web, worker | developer `.env` | staging host secrets directory | production host secrets directory; password manager | yearly; rotating it ends every session at once, which is also the emergency all-sessions revocation (release-runbook.md, procedure 5) |
| `google_oauth_client_secret` | web | a development OAuth client, or none with the test identity strategy | staging OAuth client, staging host secrets directory | production OAuth client, production host secrets directory; password manager | on departure of a Workspace administrator; yearly (U-073) |
| `email_provider_credential` (API key or SMTP password, U-009) | worker | none (local mail catcher) | staging host secrets directory (sandbox or restricted key) | production host secrets directory; password manager | yearly; on departure |
| `botcheck_secret_key` (U-094) | web | provider test key | staging host secrets directory | production host secrets directory; password manager | yearly |
| `media_store_credential` (F-006) | web, worker | a local store, or none | staging host secrets directory, a staging bucket only | production host secrets directory, the production bucket only; password manager | yearly; on departure |
| `cdn_purge_token` (only if U-094 brings a CDN proxy) | worker | none | none | production host secrets directory; password manager | yearly |
| `backup_repository_password` (restic encryption key) | backup | none | staging restore rehearsal uses the production key only during an approved restore, read from the password manager, never stored on staging | production host secrets directory; password manager (the copy that makes a restore possible when the host is lost) | only with a planned re-encryption; never lost |
| `backup_destination_credential` (DS-6) | backup | none | none | production host secrets directory; password manager | yearly |
| `registry_pull_token` (read-only) | the host's Docker login | none | staging host, Docker credential store | production host, Docker credential store; password manager | yearly |
| `staging_basic_auth` (if DS-11 chooses it) | proxy | none | staging host secrets directory (hashed form in the proxy configuration) | none | on departure |
| `staging_deploy_key` (SSH private key) | CI deploy job | none | GitHub environment `staging` secret; the public half on the staging host, restricted to the deploy command | none | yearly; on departure |
| Production promotion credential | the owner | none | none | as DS-3 decides: the owner's own SSH key (recommended), or a GitHub environment `production` secret | as DS-3 decides |
| TLS private keys | proxy | none | generated by the proxy inside its certificate volume; never exported | same | renewed automatically |

Rules. No secret is shared between E1 and E3. None is placed in an image, a build argument, a log, an error report or client code (R-040). A new secret is added to this table before any code reads it.

## 5. Configuration keys (non-secret environment values)

Values that differ by environment and are not secret. Business values the PRD expects to change are not here: they live in the configuration service (D-020). Proposed names, version 1.

| Key | Meaning | E0 | E1 | E3 |
| --- | --- | --- | --- | --- |
| `IADP_ENV` | environment name; the application refuses the test identity strategy and test keys when this is `production` | `local` | `staging` | `production` |
| `IADP_ROLE` | process role of the one image: `web`, `worker` or `migrate` (D-026) | per service | per service | per service |
| `SITE_URL_MAIN`, `SITE_URL_TRUST` | public base address of each site (D-023) | local addresses | staging addresses (U-002) | iman.academy and trust.iman.academy |
| `DATABASE_HOST`, `DATABASE_NAME` | where the database is; the user and password come from the secrets | the local container | the `db` service | the `db` service |
| `EMAIL_FROM_ADDRESS` | the role mailbox that sends (U-007) | a local address | a staging sender | the production role mailbox |
| `EMAIL_ALLOWLIST` | staging only: the only recipients mail may reach | not used | the team's addresses | not used |
| `LOG_LEVEL` | log verbosity; never logs personal fields at any level | `debug` | `info` | `info` |
| `TRUSTED_PROXY_RANGES` | client-address ranges whose forwarded headers are trusted (U-094) | none | none | the CDN's ranges, if a CDN proxy is chosen |
| `RATE_LIMIT_*` | technical defaults for the proxy limits (infrastructure.md section 3; architecture section 8) | relaxed | as production | set in F-003 |

## 6. Trigger map

One line per rule: `ref or event | pipeline | target environment | approval`.

- push to `dev-ahmed` or `dev-azim` | CI stages 1 to 6 | none | none
- pull request into `main` | CI stages 1 to 12 | none | none; no secret available
- push to `main` (a merged pull request) | CI stages 1 to 16 | E1 staging | A3 by a standing allowance the owner grants (DS-13 in infrastructure.md); staging holds synthetic data only
- weekly schedule on `main` | CI stages 2, 9 and 12 against the current production digest | none | none
- owner runs the promotion | release-runbook.md procedure 1B | E3 production | A3, the owner's approval for that occasion, naming the digest (DS-3)
- owner runs a rollback, restore or emergency procedure | release-runbook.md procedures 2, 4, 5, 6 | E3 or E1 | A3 each occasion

A production deploy is never triggered by a push, a merge or a schedule.
