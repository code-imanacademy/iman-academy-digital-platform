schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T09:20Z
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
Recommendation: twelve modules, each the single writer of its data: `identity` (people, accounts, sessions, MFA), `access` (roles, permission bundles, compartments, the policy function), `sites` (sites and hostnames), `config` (typed configuration and its versions), `workflow` (definitions and instances of state machines), `audit` (append-only events), `notify` (templates, outbox, channels), `files` (file references, versions, storage zones), `cms` (pages, programmes, news, events, people, testimonials, galleries, publications, documents, navigation, redirects, forms and submissions), and, built later, `payments`, `fundraising`, `commerce`, `admissions`. `system` holds health, jobs and settings glue.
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
