schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:15Z (no later than: first committed in 9e5d77f; the exact creation time was not recorded, corrected 2026-09-23)
status: ledger (part of the DECISION_LOG, split by area: architecture decision records; append-only)

# Architecture decisions

The architecture decision records (D- records written by eng-architect) for the platform. All are `proposed`: the owner decides each, and approval of architecture.md version 1 with these ids makes them DECIDED. They rest on the proposed scope (scope.md version 1), as the owner asked (D-011). Form: `templates/adr.md` of eng-architect, compacted: requirement, constraints, options, recommendation and reason, rejected alternatives, consequences, reversibility, revisit, evidence.

Capability claims marked VERIFIED were checked this session against current documentation: Payload 3.85 (drafts with scheduled publish on the jobs queue, localisation with right-to-left locales, the multi-tenant plugin with host-based tenants, custom authentication strategies) and Better Auth 1.6 (two-factor TOTP plugin, Google sign-in restricted to a Workspace hosted domain, email one-time codes). Everything else is ASSUMED until a spike or eng-dependency's DP- record confirms it.

## D-014: Build one Next.js application with Payload CMS inside it, organised as domain modules

status: proposed | refs: R-001, R-002, R-029, D-002, D-003
Requirement: one maintainable TypeScript codebase (R-029), one deployable, one database (R-002).
Constraints: owner, D-002 and D-003 fix Next.js, Payload and PostgreSQL in one application.
Options: 1. a single Next.js application with `src/modules/<domain>` and enforced import rules. Trade-off: simplest to deploy and read; boundaries rest on lint rules. 2. a pnpm monorepo with one package per domain. Trade-off: boundaries enforced by the package graph; more setup, more build tooling for a two-person team.
Recommendation: 1, with an import-boundary lint rule and a `modules/<domain>/index.ts` public surface per module. Reason: the team is two developers (U-024), and option 2 can be reached later by moving folders, without changing behaviour.
Consequences: modules call each other only through their public surface; no module writes another module's tables. Reversibility: reversible. Revisit when: a third developer or team joins, or a module needs its own release cadence.
Owner decision needed: yes, it sets the structure every later change follows.

## D-015: Modules and their data ownership

status: proposed | refs: R-002, R-042, R-007
Recommendation: fourteen modules, each the single writer of its data: `identity` (people, accounts, sessions, MFA), `access` (roles, permission bundles, compartments, the policy function), `sites` (sites and hostnames), `config` (typed configuration and its versions), `workflow` (definitions and instances of state machines), `audit` (append-only events), `notify` (templates, outbox, channels), `files` (file references, versions, storage zones), `cms` (pages, programmes, news, events, people, testimonials, galleries, publications, documents, navigation, redirects, forms and submissions), and, built later, `payments`, `fundraising`, `commerce`, `admissions`. `system` holds health, jobs and settings glue.
Reason: these are the domains of PRD 25.1 plus the cross-cutting services that the structural deferrals of scope.md section 9 require from Milestone 1. Rejected: one flat collection folder (no boundaries, the drift risk R-007 grows).
Reversibility: reversible before code; a moved boundary later costs a refactor.

## D-016: Payload collections for content and administration; module-owned tables for ledgers

status: proposed | refs: R-026, R-030, R-087
Options: 1. everything as Payload collections. Trade-off: one admin interface and one migration system; but ledgers such as audit events need database-level append-only protection that collection access control alone does not give. 2. Payload collections for content and administrable records, plus a small number of module-owned tables (audit events, payment events, configuration versions, outbox) defined in the same migration system and protected in the database.
Recommendation: 2. Payload's PostgreSQL adapter and its migrations stay the one migration tool (eng-data owns the plan).
Consequences: ledger tables grant INSERT and SELECT only to the application role (R-087, AC-037). Revisit: if Payload collection hooks can enforce the same guarantee with a database constraint.

## D-017: Better Auth as the identity engine, bridged into Payload by a custom strategy

status: proposed | refs: R-081, R-043, R-027, F-021, F-056, F-078
Requirement: Google sign-in for Workspace staff, platform accounts for others, MFA for privileged roles, instant revocation (R-081); later applicant sign-in by password, email code or Google (PRD 10.2), and possibly federation (F-078).
Constraints: Payload has no built-in MFA (VERIFIED, 3.85 documentation shows none); Payload accepts custom authentication strategies (VERIFIED).
Options: 1. Better Auth for sign-in, sessions, TOTP two-factor, Google with the hosted-domain check and email one-time codes (VERIFIED, 1.6 documentation), with a Payload custom strategy that maps the Better Auth session to the Payload user. Trade-off: mature, covers Milestone 1 and 3 needs; the bridge is custom glue. 2. Payload local authentication plus hand-written TOTP and a hand-written Google OAuth strategy. Trade-off: fewer components; security-critical code written in-house. 3. An external identity provider (hosted). Trade-off: least code; a provider receiving staff and later parents' identities, with cost.
Recommendation: 1. Reason: it gives every required sign-in method from one audited library, and a session check on every request makes revocation immediate (AC-027).
Assumptions: the bridge works with Payload's admin panel sessions: A-040, proved in slice S1 before anything depends on it.
Consequences: one identity table for staff now and applicants later (structural deferral, scope section 9). A provider receives no new personal data (self-hosted library). eng-dependency records DP- entries for Better Auth before build.
Reversibility: hard to reverse after users exist (password hashes, MFA secrets). Owner decision needed: yes.

## D-018: Authorisation is a policy function over role, site, relationship and compartment

status: proposed | refs: R-042, R-082, R-005, F-022, F-057
Recommendation: roles are records holding permission codes (`cms.page.publish`, `admissions.medical.read`), assigned to users per site. One policy function, `can(user, action, resource)`, decides every check, deny by default, and is called from Payload access functions and from every module service. Records carry a site id and, where sensitive, a compartment; later, admissions records add the guardian relationship. Separation-of-duty rules are configuration (a reviewer of an item cannot publish it when the rule is on).
Rejected: Payload's per-collection access written ad hoc (checks scatter, R-042 becomes untestable); hard-coded role names (breaks R-005).
Consequences: a single test suite covers the policy (AC-028, AC-029). Reversibility: reversible before Milestone 2.

## D-019: One configurable workflow engine over Payload drafts and versions

status: proposed | refs: R-084, R-046, R-085, F-024, F-064, F-067
Constraints: Payload drafts give draft and published states, versions and scheduled publish (VERIFIED); they give no multi-stage review (VERIFIED absent).
Recommendation: a `workflow` module holding definitions (states, transitions, allowed roles, required approval count, external status mapping) as versioned configuration, and instances (current state, history, approvals, comments). Only the workflow service may set a Payload document to published, and only on a transition whose rules pass. Scheduled publish and unpublish use Payload's scheduled publish on its jobs queue, guarded by the same rules at run time (R-046).
Reason: the same engine serves money-content approval (Milestone 2) and admissions stages (Milestone 3), which the structural deferral requires.
Rejected: a third-party workflow product (a new service, D-003); per-collection status fields (three incompatible workflows by Milestone 3).

## D-020: Typed, versioned configuration with effective dates and scope

status: proposed | refs: R-004, R-083, R-048, F-023
Recommendation: configuration keys are declared in code with a Zod schema, a default, an impact description and a high-impact flag; values are rows with a scope (global, site, and later academic year, grade, class) and an effective-from time; a high-impact change creates a pending change that a second authorised user approves; every change writes an audit event; reads are cached and invalidated on change.
Reason: keys declared in code keep types safe; values in the database keep changes deploy-free (R-004).
Rejected: a free-form key-value table (no validation, AC-030 fails); environment variables (need a redeploy).

## D-021: Append-only audit events protected in the database

status: proposed | refs: R-030, R-048, R-087, F-027
Recommendation: one `audit_event` table (actor, time, action, subject type and id, site, before and after values for non-sensitive fields, request id), written only through the audit module in the same transaction as the change it records; the database role grants no UPDATE or DELETE on it. Sensitive values are never stored in events, only that they changed. Retention: UNKNOWN (U-013); nothing is deleted until the owner sets it.

## D-022: Files are references with versions and storage zones

status: proposed | refs: R-078, R-080, R-045, F-018, F-020, F-061
Recommendation: a `files` module stores a reference (zone, key, checksum, size, type, version chain, sensitivity, consent reference) and never serves bytes directly from a public URL for a non-public zone. Zones: `public-media` (the store and CDN chosen by F-006), later `private-admissions` and `private-trust` (Google Shared Drives or object storage, per U-075 and U-073). A new version never overwrites an old one.
Consequences: Milestone 1 builds the public zone only; the interface already carries zone and sensitivity (structural deferral).

## D-023: Sites as tenants, selected by hostname

status: proposed | refs: R-097, F-037, F-044, U-051, U-052
Constraints: Payload's multi-tenant plugin supports a tenants collection with a domain field and host-based rewrites (VERIFIED).
Recommendation: model iman.academy and trust.iman.academy as two sites from the first migration, whatever W6 decides; content, navigation, roles, templates and later funds carry a site id. Whether the Trust site is published in Milestone 1 or 2 is the owner's (U-052); the model does not wait for it.
Reason: adding a site dimension later means migrating every content table (structural). Rejected: a second deployment for the Trust (a second system, against PRD 19).

## D-024: Arabic as right-to-left blocks, not a second locale

status: proposed | refs: R-079, R-006, F-019
Constraints: Payload supports locales with right-to-left (VERIFIED); D-008 asks for Arabic "where required", and today Arabic appears as quoted blocks on 16 of 115 pages.
Recommendation: Arabic blocks and rich-text marks that set `lang="ar"` and `dir="rtl"`, with an Arabic font token; Payload localisation stays off. Revisit when the owner wants whole Arabic pages; turning localisation on later adds locale columns (a migration, not a redesign).

## D-025: Notifications through an outbox and a channel interface

status: proposed | refs: R-086, R-050, R-054, F-026, F-079
Recommendation: modules raise events; `notify` renders the current template version, writes an outbox row in the same transaction, and a worker sends it through a channel adapter (email first) with retries and a dead-letter state visible to administrators. The enquiry itself is stored before any email is attempted (R-054). The email provider is the owner's choice (U-009); the adapter isolates it.

## D-026: Background work on Payload's jobs queue, run by a separate worker process

status: proposed | refs: R-052, R-085, F-025
Constraints: Payload's jobs queue supports scheduled and queued tasks and can run as a separate instance (VERIFIED).
Recommendation: the same container image runs in two roles, `web` and `worker`; only the worker runs queues and schedules. Failed jobs stay visible (R-052).

## D-027: Container delivery to two VPS hosts, released by promotion of one image

status: proposed | refs: R-003, R-062, R-053, F-003
Recommendation (the detail is eng-devsecops's): one image built by GitHub Actions and pushed to a registry; staging and production each run web, worker, PostgreSQL and a reverse proxy with automatic TLS under Docker Compose, managed directly or by Coolify; migrations run as a release step before traffic moves; rollback redeploys the previous image, and migrations follow expand then contract so the previous image still runs. Secrets live in each host's environment store.
Open: Coolify or plain Compose (eng-devsecops recommends; reversible).

## D-028: Rendering: static public pages revalidated on publish

status: proposed | refs: R-022, R-020, F-010
Recommendation: public pages render on the server and are cached, revalidated by tag when the workflow publishes or unpublishes; authenticated areas are dynamic and never cached. Reason: fast pages (R-022) and a public site that keeps serving when the database is briefly unavailable (R-050).
Option left to the owner: a CDN proxy in front of the whole site (for example Cloudflare), which improves speed and absorbs abuse but receives every visitor's IP address: U-094.

## D-029: Money is integers in minor units with a currency code, behind one payment interface (structural, not built in Milestone 1)

status: proposed | refs: R-026, F-038, F-082, scope section 9
Recommendation: a shared `Money` type (bigint minor units, ISO currency code) and a reserved `payments` module boundary with a provider-adapter interface, payment intents and an append-only payment-event ledger keyed by idempotency key; donations, orders and admission fees reference a payment, never a provider. Nothing of it is built in Milestone 1 except the type, so any price or fee shown earlier uses it.

## D-030: Forms as configurable form definitions with stored submissions

status: proposed | refs: R-088, R-054, F-028, F-073
Recommendation: form definitions (fields, validation, routing role, privacy notice version) as CMS records; submissions stored first, then routed by `notify`; bot protection by an invisible challenge plus rate limits at the proxy and in the application. The challenge provider receives visitors' IP addresses, so the owner chooses it (U-094 covers providers in front of visitors).
ASSUMED: Payload's form-builder plugin may serve as the definition store (A-041, checked in slice S4).

## D-031: Analytics self-hosted and cookieless

status: proposed | refs: R-028, R-094, F-034, U-022
Recommendation: when U-022 enables analytics, a self-hosted, cookieless analytics service beside the application, receiving no personal fields (R-028). Reason: no third party receives visitor data, and no consent banner is needed for it (to be confirmed by U-013). Rejected: a hosted tracker (a provider receiving visitor data).

## D-032: Testing technology

status: proposed | refs: R-023, R-027, R-061
Recommendation: a unit and integration runner for TypeScript, real PostgreSQL in containers for integration tests, a browser end-to-end runner with an automated accessibility scanner for R-023, all in CI. The strategy (levels, what each proves) is eng-test's; eng-dependency accepts the packages.

## Revisions after the independent review of 2026-09-23

The review (reports/review-2026-09-23.md) found gaps in the records above. Each revision below is a new proposed record that amends or supersedes the one it names; the original stays as written.

## D-034: Harden staff sign-in: one sign-in path, recovery, MFA reset and sessions (amends D-017)

status: proposed | refs: R-081, R-027, R-298, R-306, AC-026, AC-027, AC-186, AC-187, review RF-L4
Requirement: MFA for privileged roles cannot be bypassed (R-306); account recovery and MFA reset exist and are safe (R-298, PRD 26.1).
Recommendation:
- One sign-in path. Payload's own local strategy on the users collection is disabled (`disableLocalStrategy`, VERIFIED in the Payload 3.85 authentication documentation), so its login and forgot-password endpoints do not exist; every sign-in goes through Better Auth and the bridge (A-040).
- Recovery. A staff member without Google sign-in recovers a password by an emailed single-use link that expires. A lost second factor is reset only by a system administrator, with a second administrator approving when the account holds a privileged role, and every reset is audited. Backup codes are offered at MFA enrolment if Better Auth provides them (A-043).
- Sessions. HttpOnly, Secure, SameSite=Lax cookies; state-changing requests checked for origin; an idle timeout and an absolute lifetime, shorter for privileged roles. The durations are design defaults held as configuration (recommended 30 minutes idle and 12 hours absolute for privileged roles, 8 hours idle and 7 days absolute for others) until the owner changes them.
- Admin hostname. The admin panel stays on the main hostname behind the same proxy, with stricter rate limits on its sign-in route. Runner-up: a separate admin hostname, better if U-094 brings in a proxy that can restrict it by network.
- Offboarding. Removing a Workspace account stops new Google sign-ins but does not end an existing platform session; offboarding therefore suspends the platform account, which ends every session on the next request (AC-027). This corrects architecture.md section 9.
Reversibility: reversible before users exist. Owner decision needed: yes (security boundary).

## D-035: Files carry category and an end date; a private zone exists from Milestone 2 (amends D-022)

status: proposed | refs: R-078, R-045, F-042, F-051, F-060, F-061, review RF-L2
Recommendation: every file reference also carries a category and an optional terminal date (the date after which it is kept only for retention, F-060). Zones: `public-media` in Milestone 1; `private-money` from Milestone 2 for payment evidence (F-042) and paid downloads (F-051), served only through an authorised, expiring link; `private-admissions` and `private-trust` in Milestone 3. The storage behind each private zone (object storage or Google Shared Drives) is decided per zone (U-075, U-073).

## D-036: Configuration scope includes gender grouping and future dimensions (amends D-020)

status: proposed | refs: R-004, F-023, F-068, review RF-L2
Recommendation: configuration scope dimensions are site, academic year, grade or year group, class or section, and gender grouping (PRD 16.2), with room to add a dimension without migrating values. Only site is used in Milestone 1.

## D-037: Money records carry a legal entity as well as a site (amends D-023 and D-029)

status: proposed | refs: F-038, F-039, F-041, F-044, U-032, U-051, platform guardrails, review RF-L2
Recommendation: a legal entity is its own record (Iman Academy, Iman Academy Trust, or another the owner names under U-032). Funds, payment intents, payment events, receipts, receipt templates and sender identities reference a legal entity, not only a site. A site has a default entity for display, never for money. This keeps the guardrail against commingling enforceable whatever FUN1 and GOV4 decide. Nothing of it is built in Milestone 1.
D-037 refs amended 2026-09-23 (re-review note 5): also governs F-040, F-046 and F-087.

## D-038: Scheduled publishing runs through the workflow service (amends D-019)

status: proposed | refs: R-046, R-085, R-052, review RF-L7
Constraints: Payload's scheduled publish writes the published state itself as a jobs-queue task (VERIFIED), which would bypass "only the workflow service publishes".
Recommendation: do not enable Payload's `schedulePublish`. The workflow service queues its own job for the scheduled time with the jobs queue's `waitUntil` (VERIFIED, Payload 3.85 jobs documentation) and, at run time, checks the transition against the definition in force before publishing. A failed or refused run stays visible (R-052).

## D-039: Analytics collector goes to the owner, with no legal conclusion (supersedes D-031)

status: proposed | refs: R-028, R-094, F-034, U-022, U-013, review RF-L13
Options: 1. first-party event tables inside the application and its one database, with a small reporting view. Trade-off: no new service or database, respects D-003; fewer ready-made reports. 2. a self-hosted analytics service beside the application. Trade-off: better reports; a second deployable and probably a second database, which the platform guardrails allow only by a decision record and the owner's approval.
Recommendation: 1, unless the owner prefers the reports of 2 and approves the extra service. Either way no event carries a personal field (R-028). Whether consent or a banner is needed is for the owner's adviser (U-013); D-031's statement that none is needed is withdrawn.

## D-040: Database roles make the audit log append-only in fact (amends D-016 and D-021)

status: proposed | refs: R-087, AC-037, review RF-L14
Recommendation: three database roles. An owner role owns every table and is used only by the migration release step; the application role (used by web and worker) is not the owner and holds INSERT and SELECT only on audit_event and the other ledgers; a read-only role serves reporting. A table owner is not bound by revoked grants, so the application never runs as the owner. eng-data writes the grants into the baseline migration.

## D-041: Unpublishing fails safe when a cache purge fails (amends D-028)

status: proposed | refs: R-046, R-047, R-052, review RF-L15
Recommendation: an unpublish or a consent withdrawal first marks the item unavailable in the database, so the application stops serving it at once; cache revalidation and any proxy purge run as a job with retries, and a purge still failing after its retries alerts the publishing role and the administrator. Student images are served through a URL the application can revoke, so a withdrawn image stops at the origin even while a purge is pending.

## Evidence for the VERIFIED capability claims (review RF-L7)

Retrieved 2026-09-23 through each project's documentation index, at the versions named:
- Payload 3.85.0 (github.com/payloadcms/payload, tag v3.85.0): `docs/configuration/localization.mdx` (locales with `rtl`); `docs/plugins/multi-tenant.mdx` (tenants collection with a domain field, host-based rewrites); `docs/authentication/custom-strategies.mdx` and `docs/authentication/api-keys.mdx` (custom strategies, `disableLocalStrategy`); `tools/claude-plugin/skills/payload/reference/COLLECTIONS.md` (drafts with `autosave` and `schedulePublish`); `docs/jobs-queue/schedules.mdx` and `docs/jobs-queue/queues.mdx` (queued jobs, `waitUntil`, schedules, `autoRun`); `templates/website/README.md` (scheduled publish uses the jobs queue).
- Better Auth 1.6.23 (github.com/better-auth/better-auth, v1.6.23): `docs/content/docs/authentication/google.mdx` (Google provider with the `hd` hosted-domain check); `docs/content/docs/basic-usage.mdx` (the `twoFactor` plugin); `docs/content/docs/plugins/email-otp.mdx` (email one-time codes).
Claims these pages do not cover are assumptions: A-040 (the bridge), A-042 (the multi-tenant plugin's own access rules alongside `can()`), A-043 (backup codes and administrator reset of a second factor).


## Revisions after the review of the delivery specs (2026-09-23)

The L2 reviews of the delivery specs (reports/review-delivery-2026-09-23.md) found design gaps in the records above. Each revision amends the record it names; the original stays as written.

## D-045: Four database roles: a backup role joins the three of D-040 (amends D-040)

status: DECIDED | owner's words: "yes to the fourth backup role" | 2026-09-23 | refs: D-040, R-063, AC-005, review RF-A1, RF-B1, RF-B16
Requirement: a backup must restore everything, sign-in included (R-063, AC-005), while reporting never reads secrets.
Decision: four roles. The owner role owns every table and runs only the migration release step and restores. The application role (web, worker) is not the owner, holds INSERT and SELECT only on the ledgers, and reads secret columns only through the identity module. The backup role holds SELECT on every table, secret columns included, is used only by the backup process, and holds no write privilege. The read-only role serves reporting only and is denied every secret-class column; the baseline migration revokes those columns from it explicitly, and a grant test proves both. Default privileges are set per role so a new table gets the same split.
Reversibility: reversible before production.

## D-046: Emergency sign-out ends sessions in the database, audited; secrets are not rotated to do it (amends D-034)

status: proposed | refs: D-034, R-043, R-299, AC-027, AC-188, A-043, review RF-A8
Requirement: in an incident, every session of one account, or of all accounts, ends at once (R-043, R-299), without breaking second factors and without bypassing the audit log.
Recommendation: the identity module offers two audited administrator actions, "end sessions of this account" and "end all sessions", which delete the session rows through the application, so the next request of each is refused (AC-027). Rotating the sign-in secret is not an emergency sign-out, because it may also invalidate encrypted second-factor secrets (INFERRED, to be proved in slice S1 with A-043). A direct database edit is never the fallback. If the application itself is down, the owner stops the web and worker containers, which ends all access, and the sessions are deleted through the application when it returns.

## D-047: Fail-safe unpublishing in a two-process topology, and revocable student images (amends D-028 and D-041)

status: proposed | refs: D-026, D-028, D-041, R-046, R-047, review RF-A9, RF-B13
Recommendation:
- The page cache belongs to web. Unpublishing marks the item unavailable in the database and, in the same request, revalidates the affected paths inside web; a web process that serves a cached page for an unavailable item checks a small in-database availability list on each cached response for content with a consent or withdrawal flag. The worker only retries revalidation that failed, through an authenticated internal endpoint on web that is not reachable from outside the host network; its shared secret is a configuration key (environments.md).
- Student images live in their own zone, `public-consent`, served only through an application route that checks the consent state on every request and sets a short cache lifetime; no CDN or proxy caches them beyond that lifetime. Object versioning is off in that zone, so a withdrawn image is deleted, not kept as an old version. Images imported from WordPress whose consent is not recorded go to that zone unpublished (D-050).

## D-048: Content Security Policy that keeps public pages static (amends architecture section 9 and D-028)

status: proposed | refs: D-028, R-022, R-027, R-050, review RF-A10
Recommendation: public pages use a hash-based policy (hashes of the few inline scripts the framework emits, strict script sources, no inline event handlers), which keeps them static and cacheable. A per-request nonce is used only on the dynamic, authenticated routes (the admin panel and sign-in). The exact mechanism for the framework version in use is verified in slice S1 (A-044); until then this is a design constraint, not a verified capability.

## D-049: No personal values in the audit log; protected history tables (amends D-016, D-021, D-040)

status: proposed | refs: D-016, D-021, D-040, F-084, R-048, R-087, review RF-B6, RF-B15, RF-B22
Recommendation: an audit event stores the actor id, the action, the subject type and id, and for each changed field its name and whether it changed, never the before and after values of a personal or sensitive field; values are stored only for fields classed none (configuration values, workflow states, redirect targets). No IP address is stored in the audit log. The configuration history (config_value versions), workflow events and the outbox are insert-only for the application role, the same database protection as audit_event, so R-048 rests on history that cannot be edited.

## D-050: The WordPress import runs through the workflow, and the inventory is stored (amends D-038; adds to the data model)

status: proposed | refs: D-038, R-044, R-046, R-064, F-032, F-005, review RF-B3, RF-B4, RF-B12, RF-B14
Recommendation:
- Every imported item lands as a draft and is published only through the workflow service. A re-run that finds a changed source for an item already published creates a new draft version routed to review; it never changes published content directly.
- The idempotency key of an imported row is the site, the source system, the source type, the WordPress id and a sub-key for rows split out of one page (the row's position within that page), so one page can yield several people, testimonials or events.
- The migration inventory (every URL with its disposition and approval reference, and every form) is stored in the database as its own table, owned by the cms module, so the 404 alert (TS-015) can tell a kept URL from a retired one at run time. Forms are inventoried like pages.

Claims these revisions rely on and do not verify: A-044 (the CSP mechanism for public static pages in the framework version in use, slice S1).

## D-052: The outbox is two insert-only tables (amends D-025 and D-049)

status: DECIDED | owner's words: "Decision 2: accepted." | 2026-09-23 | refs: D-025, D-049, MG-008, R-DA-5 (migration-plan.md), review RB-5
Requirement: D-049 makes the outbox insert-only for the application role, so delivery history cannot be edited.
Decision: the outbox is two tables. `outbox_message` holds each message once (written when it is queued, never updated). `outbox_attempt` holds one row per delivery attempt with its outcome. The sender reads the latest attempt of a message to decide whether to retry. The application role holds INSERT and SELECT on both, and nothing else. This confirms migration-plan.md MG-008 as written.
Reversibility: reversible before production.

## D-078: Scheduled steps are rows the worker runs, not jobs-queue tasks (amends D-038 and D-026)

status: proposed (a default taken while building F-025 on 2026-09-27; the owner decides) | refs: D-038, D-026, D-049, R-046, R-052, R-085, AC-035, TS-009, F-025
Requirement: D-038 keeps "only the workflow service publishes" for scheduled steps, checks the step again when it runs, and keeps a refused or failed run visible (R-052).
Constraints: the worker of F-026 is already a plain 30-second loop with no Payload jobs queue configured (src/scripts/worker.ts). A publisher must see and cancel a pending schedule on the item, and a refused run must stay listed until someone acts on it.
Recommendation and reason: each schedule is a row of `publish-schedules` (item, direction, the workflow step it takes, time, status, attempts, outcome, who set it, who cancelled or dismissed it), written only by src/modules/workflow/schedule.ts. Each worker round takes the due rows under one advisory lock. For each row it takes the item's lock, reads the row again, and calls applyTransition as the person who set the schedule. The step and the row's new status commit together. So the definition, the reviews and that person's roles in force at that moment decide it, which is D-038's intent, and a cancelled row can never run. A refusal is not retried. Any other failure is retried after 1 and 5 minutes, and after the third attempt it is failed (architecture section 10). A refused or failed run is emailed to the site's publishers and the person who set it, listed in the dashboard work queue until a publisher dismisses it, and audited. A step runs at most one worker round (30 seconds) after its time, never before it.
Rejected: Payload jobs with `waitUntil` (D-038's mechanism). Listing, cancelling and dismissing would read and change job rows through the jobs API, and a refused run would still need its own visible record. That would be two records for one fact.
Consequences: `publish_schedules` changes status in place, so it is not one of the insert-only tables of D-049. Its history is the audit log: workflow.schedule.set, cancel, done, refused, failed and dismiss events, plus the workflow history of the step itself. Found while building it: once a published item was edited, its working copy went back to draft, so the unpublish step was not available and archiving left the public version live. A step that takes an item off the public site now acts on the public version (stateForStep in src/modules/workflow/service.ts). That fixes F-024 behaviour by hand as well as by schedule.
Reversibility: reversible before production. The rows carry everything a jobs-queue task would need.
Revisit: when another background task needs retries and backoff (the cache purge of D-047, the import of F-032), decide once whether the worker moves to the jobs queue for all of them.

## D-080: Site settings are published by their editors, with no review step (F-009)

status: proposed (a default taken while building F-009 on 2026-09-27; the owner decides) | refs: R-069, D-057, D-019, R-087, AC-012, F-009
Requirement: R-069 says authorised staff edit the menu, footer, contact details, social links, search defaults and banners without a deployment. It does not say whether a change needs a second person.
Recommendation and reason: one `site-settings` record per site, with drafts and versions. A holder of `cms.navigation.manage` for that site (today the publisher role) saves drafts and publishes them directly. Every published change is audited, with before and after values, since none of these fields is personal (D-049). A menu is navigation, not content, and a review step would slow an urgent banner or phone-number correction. The permission is already privileged and needs a second factor (D-034).
Rejected: routing settings through the editorial workflow (D-019). That would need a second person for every link fix. It stays available if the owner wants it: settings would then move through the same workflow service as pages.
Consequences: a wrong or unwanted change reaches the live site at once. The audit log and the version history (50 versions kept) show who changed what, and an earlier version can be restored.
Reversibility: reversible at any time. It is a change to access and hooks only.

## D-082: Stories are a workflow collection; categories and tags are publisher-managed lists; story collections are pages with a story-list block (F-012)

status: proposed (a default taken while building F-012 on 2026-09-28; the owner decides) | refs: R-072, R-044, R-046, AC-016, D-019, D-023, D-038, D-050, D-073, D-080, F-010, F-012, F-020, F-024, F-025, F-031, F-032, SCR-009, SCR-010, SCR-011
Requirement: R-072 says news and stories carry a category, an author, dates, media, related content and scheduled publication, with category and tag listings. The screen inventory places the index at `/en/news-and-stories` (SCR-009), the story collections at `/en/news-and-stories/[collection]` (SCR-010, today's Trainings, Achievements, Parents As Partners, Ink of Iman and Alumni Journeys, all built with F-010) and each article at `/en/news-and-stories/stories/[slug]` (SCR-011). The migration plan (section 7.2) maps the 28 posts to `stories`, the 5 categories to `categories`, the 3 tags in use to `tags`, and the post author to an attribution, never an account.
Recommendation and reason:
- `stories`: title, address (slug, unique per site), site, display date, author attribution (the public display name, as text), category, tags, summary, body built from the same approved blocks as pages, up to 3 related stories, and search-engine fields. Stories follow the editorial workflow (`WORKFLOW_OF`), so drafting, review, publishing and scheduling are the ones pages already use (F-024, F-025), with the same guard: only the workflow service publishes (R-046). The access rules, endpoints and guard hook that pages had inline move to one shared module, `src/modules/workflow/collection.ts`, which both collections use, so the rule cannot drift between them.
- `story-categories` and `story-tags`: name, address and description per site. They are lists, not content: holders of `cms.content.publish` for the site create and edit them directly, with no review step, as D-080 does for the menu. The public reads them all. Neither can be deleted, so a listing address never disappears. A later disposition can merge one into another.
- Listings: `/en/news-and-stories/category/[slug]` and `/en/news-and-stories/tag/[slug]` are code routes, newest first, 12 to a page. The index and the story-collection pages stay ordinary pages (F-010) that staff build, with a new `storyList` block (a heading, an optional category, an optional tag and a count of 3 to 12). An editor can then make "Achievements" show the stories of one category, and no extra page type is needed.
- The article: title as the one h1; date, category, author and tags; the body blocks; related stories, published ones only; and a link back to the index.
Deferred, each with its own feature: the featured image and media waits for the media library (F-020), since there is no upload collection yet. The legacy-source columns of D-050 (`legacy_source_*` with their unique key) are added to pages, stories, categories and tags together by the F-032 loader slice (D-073), so every imported table gets them in one migration. The redirects from the 28 old post addresses and the 5 category archives come with F-031. AC-016 closes when those two are built.
Rejected: one "news" category tree inside pages (it would mix a dated, attributed record with free pages and lose the listings). Story collections as their own collection type (the five are editorial pages with a filter, and the block gives that without a new type).
Consequences: one migration adds three tables, their version tables and the block table. Pages keep their behaviour: the move of their access, endpoints and hook to the shared module is a refactor that the existing page and workflow tests must still pass. The three "Featured" story links missing from the menu (F-009) can be added by a publisher once the stories exist.
Reversibility: reversible before production. The tables are new, and nothing else points at them.

## D-083: Redirects are served by the proxy with 301 or 410, old addresses with a trailing slash are served in place, and the redirect table keeps one hop (F-031)

status: proposed (a default taken while building F-031 on 2026-09-30; the owner decides) | refs: R-091, R-044, AC-042, AC-016, AC-049, A-009, MG-015, MG-019, D-023, D-050, D-080, F-005, F-009, F-012, F-031, F-032, SCR-025, SCR-055, TS-015
Requirement: R-091 says redirects are data that authorised staff maintain, built from the inventory and tested before cutover. AC-042 checks that every kept inventory address answers 200 and every redirected or merged one answers 301 to an address that answers 200. Every inventory address ends in "/" (url-inventory.csv, 115 of 115), and Next.js by default answers such an address with a 308 to the address without it. A page cannot answer 301: Next's redirect() answers 307 or 308.
Recommendation and reason:
- Serving: `src/proxy.ts` runs before every public page and answers from the redirect table of the request's site: a 301 in one hop (the proxy gives Next an absolute address built from the request, and Next's server sends a same-origin one as a path; a relative Location from the proxy fails with "Invalid URL", found on staging 2026-09-30), or a 410 page with a link home for an address marked gone. The proxy has no Payload instance, so `src/modules/cms/redirect-lookup.ts` reads the sites and redirects tables with a pool of 2 connections and keeps the whole map in memory for 30 seconds. A saved change is served within 30 seconds, with no deployment. If the table cannot be read the request goes on to the page (fail open: a redirect is navigation, not money or access), and the last map loaded stays in use.
- Trailing slashes: `skipTrailingSlashRedirect` is on, and the proxy serves "/our-journey/" from "/our-journey" in place (a rewrite, status 200), so every kept WordPress address answers 200 where it is (A-009). Both forms answer 200. Which one is canonical is F-030's to state in the page's canonical link.
- The table (MG-015): one row per site and normalised address (no query, no trailing slash, decoded, also a unique index); addresses of the platform itself (/, /admin, /api, /staff, /_next) refused; a 301 goes to a site path or an https address on an allowed host (the platform's own site domains plus the configuration key `redirects.allowed-hosts`, high impact, so a second administrator approves each change); a 410 has no target. One hop: a target that is itself redirected or gone is refused with a message naming the final address, and when an address gains a redirect, the redirects that pointed at it move on to its target in the same save. The old address is fixed once saved and no redirect is deleted (R-044), so a change is made by editing the target or marking it gone. Holders of `cms.navigation.manage` for the site create and edit them directly, with no review step, as D-080 does for the menu; every change is audited.
- The not-found screen (SCR-025) renders inside the site's menu and footer. `publicContext` reads the host before starting Payload, so pages prerendered at build time stop prerendering: /staff/reset-password and /staff/sign-out now render per request.
- The checker (`pnpm redirects:check`, AC-042, used again by AC-016 and AC-049): keep and improve need 200 at the same address (improve changes the content, not the address: a default); redirect and merge need one 301 to an address answering 200, and to the inventory's target where it names one; retire needs 404 or 410; archive has no rule for its address yet, so it is reported apart and never counted as a pass (a default, until the owner says what archive means for an address, U-005); no disposition is a failure. It also checks the table for more than one hop.
Deferred, each with its own feature: the link to the inventory row (MG-019) is a text key until F-005 builds the inventory table; the real redirect map is loaded by F-005 and F-032 from the export (U-001, U-005); TS-015's 404 counter needs MG-019 to tell a kept address from a retired one. Redirects are not yet counted (`redirects_served_total`), since no metrics are exported yet.
Rejected: redirects looked up in the catch-all page when no page is found (it cannot answer 301, and redirects from addresses that other routes own would never run); Next's redirects() in next.config (fixed at build, not data); `trailingSlash: true` (it would move every address of the new site and the admin panel to a trailing slash); following a chain at request time instead of refusing it (two hops cost the visitor and search engines a second request, and AC-042 asks for one).
Consequences: every public request does one in-memory lookup; the database is read at most once per 30 seconds per server process. A redirect wins over a page at the same address, so a publisher can send a live page's address elsewhere: that is the point of a redirect, and it is audited.
Reversibility: reversible before production. The table is new, and nothing points at it.

## D-086: The media library is one upload collection on a disk volume until F-006 chooses a store; no image is public until a person says whether it shows a student (F-020)

status: proposed (a default taken while building F-020 on 2026-10-01, on the owner's "do what you recommend"; the owner decides) | refs: R-080, R-045, R-046, R-068, AC-024, D-022, D-023, D-047, D-050, D-066, D-071, D-073, U-083, U-094, F-006, F-016, F-020, F-032, SCR-052
Requirement: R-080 says public images are stored in a dedicated media store, delivered through a CDN with image optimisation, each carrying alternative text (or marked decorative) and, where it shows a student, a consent reference. AC-024 refuses publishing content that uses an image with neither. D-047 keeps student images revocable. The store and CDN are F-006, which is not decided, and no purchase can be made without an owner cap (infrastructure.md section 12). The import holds 471 image references in 106 drafts and 1,257 image files (D-068, D-071).
Recommendation and reason:
- `media`: a Payload upload collection in the `files` module's `public-media` zone (D-022), one record per file, with the site it belongs to (D-023), alternative text (up to 200 characters) or a "decorative" mark, "shows a student" (not checked yet, no, yes) and a consent reference (the paper form's version and date, U-083's recommendation; never a name). Accepted types are JPEG, PNG, WebP and GIF. SVG is refused, because an SVG can carry script and is served from the site's own origin; HEIC is refused because browsers do not show it (both counted by the import, not converted). Fetching a file from a URL is turned off (no server-side fetch).
- Storage, until F-006: the files are on a disk volume beside the database (`IADP_MEDIA_DIR`, a Docker volume on staging), served by the application at `/api/media/file/<name>`. Reason: it costs nothing, needs no account, and Payload's storage adapters move the same collection to object storage later without changing a record. No image sizes or optimisation yet; that comes with F-006's CDN (R-080 stays open on that part).
- Who sees a file: Payload checks the collection's read access on every file request, so the rule is on the server. The public sees an image only when a person has set "shows a student" to no, or to yes with a consent reference. Staff whose content or media roles cover its site see all of that site's images. Consent fields are hidden from the public API. Responses say `Cache-Control: private, max-age=60`, so no shared cache keeps an image after it is withdrawn (D-047), until U-094 brings a CDN.
- Who changes what: holders of `cms.media.manage` for the site upload and describe images. Recording or removing a consent reference, and changing "shows a student" away from yes, needs `cms.content.publish` for the site, since publishers decide what goes public (role-based, never a named person). Every change to those two fields writes an audit event. A file is never replaced or deleted: a new file is a new record (D-022).
- Publishing (AC-024, U-083's recommendation): the workflow refuses to publish a page or story that uses an image without alternative text (or the decorative mark), an image whose "shows a student" is not checked, or a student image without a consent reference, and names which. **Replaced by D-089 (the owner, 2026-10-01):** the page publishes, each image not ready is kept off the public page until it is (ready now also needs alternative text), and only publishers answer "shows a student".
- Use in content: an Image block (one image, optional caption) and a Gallery block (up to 60 images, optional heading) join the approved blocks of pages and stories, and a story gets a featured image. A published page that uses an image the public may not see leaves it out at render, since it is read with the public's access.
- The import (F-032, D-071): every file of the package becomes one media record, keyed by its WordPress attachment (`wordpress:attachment:<id>`) or, for gallery and slider files that no attachment registers, by its path. Alternative text comes from WordPress where it is real text ("Image" and file names are not). Every imported image starts as "not checked yet", so none is public until a person checks it (D-047, D-050). A re-run never replaces a record or its file. Bodies are split around Image and Gallery blocks where the old page had them, and a post's featured image becomes the story's.
Rejected: object storage now (a purchase without a cap, and F-006 is the place to compare providers); a separate `public-consent` store for student images (D-047) before F-006 exists (the read rule above gives the same server-side refusal on one volume; the zone split is made when the store is chosen); public by default for imported images that are not on gallery pages (which images show students is not in the export, so a person checks each).
Consequences: one migration adds the media table, the two block tables of pages and stories and their version tables, and the story's featured image column. Until staff check them, imported pages publish without images only if they use none; a page that uses an unchecked image cannot be published, which is the intended stop. Originals are served unresized, so pages with many images are heavy until F-006.
Reversibility: reversible before production. The tables are new, and the volume can be copied into any later store.

## D-092: Forms are a form-definition collection and an insert-first submissions collection, behind an enquiry compartment, with no third-party bot check (F-028, refines D-030, settles A-041)

status: proposed (a default taken while building F-028 slice 1 on 2026-10-05, on the owner's "ok do whats best"; the owner decides) | refs: R-088, R-054, R-005, R-042, AC-038, AC-039, D-025, D-030, D-052, D-063, D-072, A-041, A-050, U-007, U-008, U-013, U-015, U-094, F-026, F-028, F-035, SCR-022, SCR-047, SCR-054
Requirement: R-088 asks for public forms whose fields authorised staff configure, with a privacy notice, bot protection and a rate limit, every submission stored and routed to the role mailbox configured for its form. R-054 stores an enquiry before any email is attempted. AC-038 puts it in the configured role's queue and mailbox and confirms it to the visitor; AC-039 refuses a source over the configured limit without storing it, leaving other sources unaffected. The platform guardrails make enquiry data its own compartment, keep personal data out of logs and fixtures, and keep values that change in configuration.
Recommendation and reason:
- `forms` (cms module): one record per form and site, with a key unique per site, a title, an introduction, an ordered list of fields (name, label, type of text, email, telephone or long text, required, maximum length), the role whose queue receives it, the mailbox notified, the confirmation text and the privacy notice. The privacy notice carries a version that the server raises whenever its text changes, so a submission names exactly what the visitor was shown. Edited only by holders of the new privileged permission `cms.forms.manage`, for the form's site; every change writes an audit event. Not a workflow collection: a form is configuration, and its publishing is the page that places it. A form can be closed, which keeps its submissions and refuses new ones.
- `form-submissions`: one row per accepted submission, holding the form, the site, the values as typed (only the form's own fields, validated on the server against the same Zod schema the browser uses), the notice version shown, a keyed hash of the source address (HMAC-SHA-256 with the server secret, never the address itself), and the handling state (new, handled), who handled it and when. The application only inserts submissions and changes their handling state; no one deletes one until the retention period is decided (U-013). Read and handled only by holders of the new permission `enquiries.handle` for the submission's site: a separate compartment that no content, Trust or shop role holds (platform guardrails). It is privileged, so it needs a second factor, because it reads the public's personal data. A new default role, Enquiry handler, holds only it.
- The endpoint: `POST /api/submit-form`, a Next route handler (outside the forms collection's own REST addresses), not Payload's REST create (which stays closed). In one transaction it checks that the form is open on the request's site, checks the bot traps and the rate limit, validates, inserts the submission and queues one outbox email to the form's mailbox (R-054: stored before any email is attempted, and both exist together or neither does). Field errors return in the form's schema shape (architecture.md interface table).
- The email carries no personal data: the form's name, the site, the time and a link to the submission in the admin panel. Reason: outbox messages are kept for good and read by audit readers (D-052), who are outside the enquiry compartment; the person handling it signs in to read it. The owner may choose to include the message text later (A-050).
- Bot protection with no third party (U-094 stays open): a hidden field a person never fills, and a signed render time that refuses a submission sent sooner than 3 seconds after the form was shown or later than 24 hours. A refused bot gets the same confirmation as a person and nothing is stored, so it learns nothing. An invisible challenge from a provider can be added behind the same check once the owner chooses one.
- The rate limit (AC-039): the number of submissions accepted from one source hash, across all forms of the site, in the last hour, compared with the configuration key `forms.rate-limit-per-hour` (default 5). Over it, the request is refused with 429 and nothing is stored. Counting stored rows needs no new table and survives a restart. The source address is the proxy's `X-Real-IP`, otherwise the last `X-Forwarded-For` entry, the one Traefik adds (DS-2), otherwise one shared bucket; checked on staging (A-050). **Amended after the review of 2026-10-05 (finding 1, HIGH):** a header is trusted only when the environment names it (`IADP_CLIENT_IP_HEADER`: `x-real-ip` or `x-forwarded-for`, default `none`), because a header the proxy does not overwrite is the visitor's to forge, and staging has no proxy in front yet. With `none`, every request is one source, so the limit holds for all visitors together and never for nobody. Production, and the restore target treated like it, refuse to start with `none`; before forms go live, the proxy of DS-2 is configured to overwrite the named header and that is proved (F-003).
- On the page: a Form block, among the page blocks only, that places one form of the page's own site. A published page shows an open form with its fields, its privacy notice and a submit button, and shows the form's confirmation text in place once a submission is accepted. Client validation repeats the server's Zod schema; no form library is added (the staff sign-in forms set the precedent, and a few fields do not need one).
- In the admin panel: the submissions list (SCR-054) for enquiry handlers, newest first, with the form, state and time, and a handled mark; the new enquiries in the dashboard work queue (SCR-047) of holders of `enquiries.handle` whose role the form names.
Accepted after the same review (finding 2, LOW): the public REST listing returns open forms of every site (title, fields, confirmation, notice; never the mailbox or the role, which are field-protected). They are what each site shows its visitors anyway, so no site filter is added; revisit if a form ever holds anything not meant for every visitor.
Rejected: Payload's form-builder plugin (A-041): its emails are sent inside the save, bypassing the outbox and R-054, its submissions collection would need its access and fields rewritten for the compartment, and it adds a dependency; a third-party challenge now (U-094 is the owner's); keeping the raw address for the limit (personal data with no need); an acknowledgement email to the visitor (it lets anyone make the Academy's domain send mail to any address; the on-screen confirmation meets AC-038).
Consequences: one migration adds the forms table with its fields array, the form-submissions table, and the Form block table of pages with its version table. Production is held until the privacy notice text (U-008, F-035), the data-protection obligations and retention period (U-013) and the real mailbox (U-007) are settled.
Reversibility: reversible before production; the tables are new and hold synthetic data only.

## D-098: The payments module as built in Milestone 2: intents, an insert-only event ledger, provider adapters and one confirmation path (amends D-029 and D-037)

status: proposed | refs: D-016, D-029, D-037, D-040, D-049, A-067, A-068, F-038, R-098 to R-113, AC-052 to AC-062, platform-guardrails.md
Recommendation:
- Money is a safe integer of minor units with an ISO currency code (LKR by default, 2 minor digits), parsed and formatted only by `src/modules/payments/money.ts`. Floating point never holds an amount.
- `legal-entities` (D-037, A-068): one record per entity, each with its site. `payments`: one record per payment attempt of a subject (a donation, later an order), carrying its public reference, purpose, subject id, entity, amount, currency, provider, provider reference and current status. Its status is written only by the payment service; no API write reaches it. `payment-events`: insert-only, protected in the database like the audit log (D-021, D-040), one row per thing that happened: created, checkout started, confirmed, failed, cancelled, refunded, amount or currency mismatch, rejected webhook, unverified return. A provider event id is unique, so a repeated webhook or verification adds nothing (AC-053).
- One confirmation path: a payment becomes confirmed only from a provider's signed webhook or the payment service's own server-to-server verification call, never from the payer's browser return (AC-052). The return only triggers a verification. The amount and currency confirmed must equal the payment's, or the payment becomes an exception that stays visible to staff and is never paid (AC-055). The step into confirmed happens once, under a row lock, and only then calls the subject's owner (fundraising, later commerce) to record the gift or the order (AC-053).
- Statuses: created, pending, confirmed, failed, cancelled, refunded, exception. A subject has at most one open payment: paying again reuses it (AC-059); a new attempt after failure or cancellation is a new payment, and at most one per subject is ever confirmed (AC-060).
- Provider adapters implement one interface (start checkout, parse a signed webhook, verify by reference) and live only in `src/modules/payments/providers/` (AC-057). The development gateway of A-067 is the first; it is not registered in production.
- Permissions: `payments.read` and `payments.manage` (record refunds, resolve exceptions) are a money compartment held by no content, Trust content or enquiry role (AC-029). Card data is never received (R-099).
Consequences: fundraising and the shop never call a provider and never set a payment status; they create a payment for a subject and are told when it is confirmed. Revisit: when the owner's gateway is chosen (U-026), against its webhook and verification model.
Addendum, 2026-10-20 (independent review of the payment core, findings 1 to 6, all accepted): a payment that is already settled (confirmed or refunded) keeps its status, but every later statement that contradicts it (a second confirmation, a failure, another amount) is recorded as a mismatch event and never dropped; the payment exceptions view (F-086) lists payments in exception and payments with any mismatch event. A confirmation after a failure or cancellation makes the payment an exception. The provider's checkout is started once per payment, under the payment's lock, and its address kept and reused, and `startCheckout` must be idempotent by reference for any adapter (a real gateway's adapter proves it before it is registered). A provider event id is stored with its provider's key, so two providers never collide. The payer's result address and the provider's return address are built from the site's own configured address, never from the caller or the request; the result path must be a path of the site. The webhook body is read up to 64 KB and no further.

## D-099: Nothing is registered in module memory at start-up; process singletons live on globalThis (amends D-098, D-025, D-021)

status: proposed | refs: D-098, D-025, D-021, reports/verification-2026-10-20-m2.md, debugging of 2026-10-20 ("No handler for donation payments")
Finding: the production server (Next.js) runs route handlers and pages in two module runtimes, each with its own copy of every module, while Payload is one instance per process and runs onInit once, in whichever runtime calls getPayload first. A registry filled in onInit is therefore empty in the other runtime. On staging the donation confirmation failed every time in the route runtime; the same flaw left the mailer and the audit writer unset in one runtime, so direct mail (set-password links) and sign-in audit events could fail silently depending on the order of requests after a start. Integration tests run one module graph and cannot see it.
Recommendation: what a module needs from another is wired by static import (the payment purposes, src/modules/payments/purposes.ts); a process singleton (the Payload instance for code outside a request, the Better Auth instance) is kept on globalThis, never in module scope. onInit may still create data (default sites, roles, entities), which is in the database and shared. Consequence: a smoke test against the production build (next start) is needed to catch this class of defect; until it exists, every staging deploy is followed by a check that loads a page first and then exercises a route handler that depends on start-up state.
