schema: 1
version: 2
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:55Z
revised: 2026-09-23T10:35Z (re-review corrections, reports/review-delivery-2026-09-23-2.md)
status: proposed
based-on: scope.md@2 (proposed), architecture.md@2 (proposed, sections 3 to 13), decisions-architecture.md (D-014 to D-041 proposed; D-045 DECIDED; D-046 to D-050 proposed), decisions.md (D-042, D-043, D-044 DECIDED; A-044), reports/review-delivery-2026-09-23.md, requirements/cross-cutting.md@1, requirements/m0-m1.md@1, features.md@1, features/m1-platform-and-cutover.md (F-032, F-036, F-037), open-questions/m0-m1.md@1, migration/*.csv (OBSERVED 2026-09-23), reports/audit-2026-09-23.md, dependencies.md (DP-053), repository at 0b4182c
writer: eng-data

# Migration plan (MIGRATION_PLAN)

This is the plan for how the platform's one PostgreSQL database comes into being and evolves, and how the WordPress content moves into it. It is written before any code exists, so every MG- record below is `planned`: no migration file, journal or database exists yet, and nothing has been tested or applied. Develop builds from an approved version of this file only, cited as `MIGRATION_PLAN@2`. The owner's approval is a D- record naming this version.

## Changes in version 2

Revision after the L2 review of 2026-09-23 (reports/review-delivery-2026-09-23.md). One line per finding this file addresses.

- RF-A1 and RF-B1: four database roles (D-045): a backup role with SELECT on every table, secret columns included, and no write; the read-only role is denied secret columns explicitly. Sections 4, 12, 13, MG-001; routed item R-DS-2 closed.
- RF-A6: the restore rehearsal runs on a separate locked-down restore target (D-044), and a restore passes only when a synthetic staff sign-in works on the restored copy. Section 12.
- RF-A12: the pre-migration backup check is defined once, here, as row counts and checksums per table plus a restore and sign-in on the restore target; the runbook must use the same check (routed R-DS-3). Section 12.
- RF-A13: the data side of rollback path B: the failed database is kept, rows written after the backup are listed by id, and their re-entry is an owner step; the switch of web and worker to the restored database is routed to eng-devsecops (R-DS-4). Section 12.
- RF-A26: database and media backups taken at one point in time: dump first, media copy after, then a reference check. Section 12.
- RF-B2 and RF-B7: the staging conflict of version 1 section 8 is settled by D-044: public content only on staging; production restores only on the restore target. Sections 7.10, 8, 9, 12; question Q-D1 answered.
- RF-B3: new MG-019 stores the migration inventory with dispositions, approval references and forms, so TS-015 can tell a keep URL from a retired one (D-050).
- RF-B4: the import creates drafts only and publishes only through the workflow; a re-run over a published item creates a new draft version for review (D-050). MG-018, section 7.3; R-DA-4 and Q-D4 closed.
- RF-B6: audit events store field names and changed markers, never personal before and after values, and no IP address (D-049). MG-005, section 10.
- RF-B12: the idempotency key gains a sub-key for rows split out of one page (D-050). Section 7.3.
- RF-B13: imported student images without recorded consent go to the `public-consent` zone, unpublished (D-047). MG-009, sections 7.2, 7.7.
- RF-B14: the Contact Form 7 form is inventoried (MG-019 kind form) and reconciled (section 7.9); its definition, never its entries, is read from the export; the CSV row is routed to eng-scope (R-SC-2).
- RF-B15: configuration history, workflow events and the outbox are insert-only for the application role, like audit_event (D-049). Section 4, MG-006, MG-007, MG-008.
- RF-B16: the baseline explicitly revokes secret columns from the read-only role; the migration ledger is SELECT-only for the application role; grant tests cover both. Sections 4, 13, MG-001, MG-017.
- RF-B17: reference data reaches production as data steps inside the migrations, run by the owner role; the target guard binds only the synthetic seed and generator scripts. Section 9.
- RF-B21: redirect status codes are 301 and 410 only; 308 removed so every redirect matches AC-042's 301. MG-015.
- RF-B26: `redirect.created_by` is classed personal by link. MG-015, section 10.
- RF-B27: the PostgreSQL version is cited to DP-053 (17 proposed for every environment until the F-002 integration tests prove 18; corrected after the re-review, which found version 2 had the two reversed); both support NULLS NOT DISTINCT. Section 1, MG-006.
- RF-B28: the import reads only the id and public display name of a user who authored a published post, by column allow-list, to build the author attribution; nothing else of the users table. Sections 7.1, 7.2.
- RF-B18 (data side): the `site` table loses its public column; FL-001 in flags.md is the one owner of "Trust site public". MG-002.
- RF-B29 (data side): the `trust-home` inventory row gets its disposition through MG-019; the proposal is in flags.md FL-001. Section 7.2.
- New question Q-D5 (full restore before every production migration or not), section 15; new routed items R-DA-5 (outbox split), R-DS-3 (runbook verification), R-DS-4 (rollback switch), R-SC-2 (form row).
- D-043: no staging or production host exists yet; the environments below describe the target, and every run today is local (E0) on a developer's PC. Section 1.

Status words follow the project's epistemic model: DECIDED, OBSERVED, INFERRED, ASSUMED, UNKNOWN, CONFLICTING. Nothing here holds a secret, a connection string or personal data; each is named by where it lives.

## 1. Store and anchor

```
store:               the platform database, PostgreSQL, one per environment | DECIDED (D-002, D-003). Version: 17 proposed by DP-053 (dependencies.md) for every environment, the developer PCs included; 18 only after the integration tests of F-002 prove Payload adapter support for it. Nothing in this plan needs a feature newer than PostgreSQL 15, so either candidate serves it
owner module map:    each table has one writing module (architecture.md section 3, D-015); this plan follows that map
migration tool:      Payload CMS 3.x migrations through its PostgreSQL adapter, the one migration tool (D-016) | ASSUMED (D-016 proposed)
journal path:        the Payload migrations folder inside the application; path fixed by eng-develop at Milestone 0 (UNKNOWN until the repository layout exists)
schema files path:   the Payload collection and global configs, plus module-owned table definitions in the same migration system (D-016)
environments:        local | E0 | each developer's own PC (Ahmed Azim, the owner), a local PostgreSQL; a disposable database for tests | primary, the only one that exists (D-043)
                     local CI | E0 | the pre-push check on the same PC (D-043); a disposable database per run once the application stages exist | primary
                     restore target | isolated | a separate, access-restricted instance only the owner or the designated administrator reaches, not reachable from the internet, destroyed after each rehearsal (D-044); until a central VPS exists, on the local environment the owner uses for it | not yet created
                     staging | E1 | a staging host once a central VPS exists (D-043, U-018); public content only (D-044); database by name only | not yet created
                     production | E3 | production VPS (U-018), database by name only | not yet created
read-only credential: the read-only database role of D-045, credential in each host's environment store (never in the repository)
backup credential:   the backup role of D-045, used only by the backup process, credential in the production environment store
anchor per environment: none exists yet | OBSERVED (repository at 7fbd018 holds 0 application source files, scope.md section 25)
drift:               none possible yet
file-number block:   not used (single writer, TEAM off)
retired numbers:     none
```

## 2. Schema evolution policy

These rules bind every schema change from the first migration onwards. Each rule cites its source.

1. **One migration tool.** Payload's migration system only. No schema push, no start-up schema sync, no hand-run DDL on a shared database. A schema made any other way is drift and stops the next run. | ASSUMED (D-016, architecture section 13)
2. **Payload's development push is off outside E0.** Payload's PostgreSQL adapter can push schema changes directly in development. It may be used only on a disposable local database, and every change it made is captured in a generated migration that a person reads before commit. A generated migration is a draft and is never applied unread. | INFERRED (tool behaviour, to confirm by eng-dependency's DP- record for Payload)
3. **One MG- record per intended schema change.** An MG- may span several migration files and releases. File numbers come from the tool and are never MG- ids.
4. **Expand, then contract.** A change that could break the running application is split: expand (additive, nullable or defaulted), deploy the compatible application, backfill if needed, switch reads, validate, and only then contract in a later release. The previous image must keep working after any expand, because rollback redeploys the previous image (D-027, R-053). | ASSUMED (architecture section 10 and 13)
5. **The contract step is its own A3.** Dropping a column, table or constraint, or deleting data, is a separate owner-authorised step in a later release, after a soak with evidence of zero reads and writes of the old structure. The soak is the owner's value; the default is one full release cycle plus 7 days (eng-data default, the owner may change it by a D-).
6. **Run by the owner database role.** Migrations run only as the owner role of D-045 (which keeps D-040's owner role), only from the migration release step, before traffic moves to the new image (D-027). The web and worker processes never connect as the owner role, so revoked grants bind them. The PostgreSQL bootstrap superuser only creates the roles and is the break-glass path (infrastructure.md DSF-5); no migration runs as it. | DECIDED (D-045)
7. **Dry run on synthetic data first.** Every migration runs first on a disposable E0 database seeded with synthetic data at a volume within one order of magnitude of production (section 9), then on staging (E1) once it exists, then on production. Old code on the new schema and new code on the old schema are both tested for each expand. | eng-data rule
8. **The production step is an owner-authorised A3 action, each occasion.** The approval D- names the environment, the phase, the plan hash or migration file hash, the image digest, the abort criteria, the recovery path and the executor (the owner or eng-devsecops through the pipeline). One approval covers one phase on one environment. A failed step is never retried; it is probed read-only and reported. | eng-data rule, architecture section 13
9. **A verified backup precedes every production migration.** The backup taken just before the step is the recovery path for a failed migration (R-053). What "verified" means is defined once, in section 12 (row counts and checksums, a restore on the restore target, a sign-in on the restored copy). Until U-011 sets the RTO and RPO, an unrestored backup blocks the production step unless the owner accepts the loss window by a D-.
10. **Timeouts on every migration.** Lock and statement timeouts are set at or below the lock limit of 1 second for any table of unknown size; greenfield tables are empty at creation, so the limit matters from the first content import onwards.
11. **Seed and reference data are idempotent upserts by a natural key**, never insert-only (section 9).
12. **No raw personal data in any migration, seed, fixture, log or plan.** Migration logs record counts, ids and durations only.

## 3. Compatibility window and deploy order

```
app versions in service:   one image per environment, but during a release the previous image and the new one may both run for the length of the rollout, and rollback redeploys the previous image; so treat as two (INFERRED from D-027)
window:                    from the migration job until the previous image is retired; length set by eng-devsecops in RELEASE_RUNBOOK (UNKNOWN)
deploy order:              1 verified pre-migration backup; 2 migration job as the owner role; 3 read-only check of the head and integrity counts; 4 web and worker rollout; 5 smoke checks. Goes to eng-devsecops for release-runbook.md
old-reader check:          the previous image retired from the host (read of the running containers), plus zero reads of the old structure in the database statistics over the soak
downtime budget:           none planned for Milestone 1 releases (architecture section 13) | ASSUMED
strategy owner:            eng-architect, D-016, D-027 (proposed), D-045 (DECIDED)
```

The Milestone 1 baseline (section 5) is created on an empty database, so every baseline MG- is classed backward compatible: no running reader exists. From the first production release onwards, rule 4 applies to every change.

## 4. Database roles and grants (D-045, amending D-040)

Four roles (D-045, DECIDED). Creating the roles and their credentials is database infrastructure and belongs to eng-devsecops (routed, section 14). The grants on each table are written by eng-data in the migrations.

| Role | Used by | Grants | Source |
| --- | --- | --- | --- |
| owner | the migration release step and restores only | owns every schema object; creates, alters and drops | D-045 |
| application | web and worker processes | SELECT, INSERT, UPDATE, DELETE on ordinary tables; INSERT and SELECT only on the insert-only tables (`audit_event`, `config_value`, `workflow_event`, `outbox_message`, `outbox_attempt`; later the payment-event ledger); SELECT only on the migration ledger (Payload's migrations table: no INSERT, UPDATE or DELETE); USAGE on sequences; secret columns are read only through the identity module (a code rule, since the identity tables need them) | D-045, D-049, D-016, D-021 |
| backup | the backup process only | SELECT on every table and sequence, secret columns included; no write privilege of any kind; no login from any other process | D-045 |
| read-only | reporting and the designated read-only checks of eng-data and eng-verify | SELECT on every table except the secret-class columns of section 10, which the baseline revokes from this role explicitly (column by column, REVOKE SELECT (column) after the table grant, or a table-level grant replaced by column grants where the engine needs it); never a write | D-045, platform guardrails |

Default privileges are set by the owner role before any table is created (MG-001), per role, so every later table receives the application, backup and read-only grants without a per-table step. Two things default privileges cannot do, so each migration that needs them does them itself: revoking a secret-class column from the read-only role (the migration that adds a secret column revokes it in the same file), and revoking UPDATE and DELETE on an insert-only table from the application role (in the migration that creates the table). The grant tests of section 13 prove both after every migration, and a test fails when a column classed secret in section 10 is readable by the read-only role.

Insert-only, and what it costs (D-049). The outbox was designed with a status row the sender updates. Insert-only means the message and its delivery attempts become two tables: `outbox_message` (written once) and `outbox_attempt` (one row per attempt, with outcome and next attempt time); the sender reads the latest attempt. This is INFERRED from D-049 and routed to eng-architect for confirmation (R-DA-5). A retention purge on an insert-only table, once U-013 sets a period, runs as the owner role in an owner-approved step, never as the application.

## 5. Milestone 1 baseline: planned MG- records

Common fields for MG-001 to MG-017 and MG-019, unless the record says otherwise:

```
status:              planned
store and environments: the platform database; local, CI, staging, production
compatibility class: backward compatible (new objects on an empty database)
path:                lite for the baseline itself (empty store, one application version at creation); full path for every change after the first production release
data can be lost:    no (creates objects only; no existing data)
table size:          0 rows at creation | OBSERVED (greenfield). Expected Milestone 1 volume per table is in section 9
growth:              UNKNOWN (U-014 current traffic; enquiry volume unknown)
recovery class:      restore from tested backup (production); drop and recreate the disposable database (E0)
phases:              expand only. Backfill, switch and contract do not apply: nothing exists to backfill or remove
verification:        after each apply, the head id, the list of tables and grants (catalog read as the read-only role; the catalog holds no secret values), and the grant tests of section 13
approving D-:        one per environment at apply time (production A3)
```

Every content, navigation, settings, role-assignment, template and form table carries `site_id` NOT NULL referencing `site` (D-023, architecture section 14). Every content collection gets Payload's versions table (drafts and published versions); the version count per document (Payload `maxPerDoc`) is set to Payload's default of 100 | ASSUMED (reversible, non-material; the owner may change it; F-084 erasure must reach versions, see section 11, Retention).

### MG-001 Schema ownership and default privileges

```
summary:   set the owner role as owner of the application schema and define default privileges for the application, backup and read-only roles (section 4)
data class: none
refs:      D-045, D-040, D-049, R-087, AC-037
depends on: the four roles provisioned by eng-devsecops (routed item R-DS-1, section 14)
note:      role creation is not in the migration; a migration that finds a role missing fails and changes nothing
```

### MG-002 Sites

```
summary:   table `site` (id, key, hostname unique, name, default display entity reference nullable for Milestone 2) and reference rows for iman.academy and trust.iman.academy. No public column: whether the Trust site is public has one owner, FL-001 in flags.md (a configuration key), and this table refers to it (review RF-B18)
data class: none
refs:      D-023, R-097, F-037, AC-050, FL-001
seed:      two rows by natural key (hostname), idempotent upsert, as a data step inside this migration (section 9); the Trust row is created whatever U-052 decides (D-023)
constraints: unique hostname; unique key
```

### MG-003 Identity

```
summary:   the identity engine's tables (user, account, session, verification, two-factor) and the Payload users collection that the bridge maps to (D-017, D-034); Payload's local strategy disabled, so no Payload password columns are used
data class: personal (name, email, image, IP address and user agent on a session); secret (password hash, TOTP secret, backup codes, session token, verification token)
refs:      D-017, D-034, R-081, R-298, R-306, AC-025 to AC-027, AC-186, AC-187
constraints: unique email per person (architecture section 5); session revocable; account status column checked on every request (AC-027)
retention: UNKNOWN (U-013), no deletion job until set
open:      A-040 (the bridge) and A-043 (backup codes, administrator reset) are proved in slice S1; the table set follows the identity library's schema, accepted through its DP- record
```

### MG-004 Access

```
summary:   tables `role` (key, name, permission codes, privileged flag), `role_assignment` (user, role, site), and `separation_rule` configuration references
data class: none (role); personal by link (role_assignment references a person)
refs:      D-018, R-082, A-005, A-006, AC-028, AC-029, AC-051
constraints: unique (user, role, site) (architecture section 5); role keys unique
seed:      the default roles of A-005 as idempotent upserts by role key, in every environment, as a data step inside this migration run by the owner role (reference data, not personal; section 9)
```

### MG-005 Audit ledger

```
summary:   table `audit_event` (id, occurred_at, actor account id, action code, outcome (done or refused), subject type, subject id, site id, changed fields, request id); application role gets INSERT and SELECT only; backup and read-only roles SELECT
changed fields (D-049): for each changed field, its name and a changed marker. The before and after values are stored only for fields classed none in section 10 (configuration values, workflow states, redirect targets, permission codes). Never a personal, sensitive or secret value, and no IP address or user agent in any column (D-049). So F-084 erasure never needs to touch this table beyond the actor link
refused edits (AC-037): an attempt to edit or delete an audit entry through the interface or the API is refused by the service and written as its own audit event (action audit.edit_refused, outcome refused), and emitted as telemetry TS-021
data class: personal by link (actor account id); no personal value
refs:      D-021, D-045, D-049, R-087, R-048, R-030, AC-037, AC-031, AC-035
table size: 0 at creation; grows with every audited action; UNKNOWN growth, treated as large for index and lock analysis
indexes:  (subject type, subject id, occurred_at), (actor, occurred_at), (action, occurred_at) for the filters of R-087; each confirmed against eng-develop's query patterns before it is added
retention: UNKNOWN (U-013). Nothing is deleted until the owner sets it (D-021)
proposal routed to eng-architect: a trigger that refuses UPDATE and DELETE on audit_event even for the owner role, as defence in depth beside the grants (R-DA-1, section 14)
```

### MG-006 Configuration

```
summary:   tables `config_value` (key, scope dimensions, effective_from, value as validated JSON, version, set_by) and `config_pending` (key, scope, proposed value, requested_by, approved_by, status); keys themselves are declared in code (D-020). `config_value` is the configuration history and is insert-only for the application role (D-049): a change is a new row with a new version and effective_from, never an update
scope dimensions: site_id, academic_year, grade_or_year_group, class_or_section, gender_grouping, all nullable; only site_id is used in Milestone 1; a further dimension is added as a nullable column without migrating values (D-036)
data class: none (values); personal by link (set_by, requested_by, approved_by reference persons)
refs:      D-020, D-036, R-083, R-004, AC-030, AC-031, AC-034, AC-045
constraints: one effective value per (key, scope, effective_from): a unique constraint over the key, every scope column and effective_from, with NULLS NOT DISTINCT (PostgreSQL 15 and later, so available on 17, the DP-053 proposal, and on 18)
seed:      the default value of each declared key is held in code, not seeded; environment-specific values are set through the configuration service
```

### MG-007 Workflow

```
summary:   tables `workflow_definition` (versioned: states, transitions, allowed roles, approvals required, external status label), `workflow_instance` (subject, definition version, current state), `workflow_event` (transition, approval, return, comment); `workflow_event` is insert-only for the application role by grant (D-049), not only by the service's habit
data class: none (definitions); personal by link (actors); internal free text (review comments), which may mention people, so classed personal | INFERRED, to confirm
refs:      D-019, D-038, R-084, R-046, R-085, A-004, AC-028, AC-032 to AC-035
seed:      the default editorial workflow of A-004 per site, idempotent by (site, workflow key, version), as a data step inside this migration (section 9)
```

### MG-008 Notifications and outbox

```
summary:   tables `notification_template` (module, site, key, version, body, editable by role), `outbox_message` (id, idempotency key unique, channel, recipient, template version, rendered payload, created_at, request id) and `outbox_attempt` (message id, attempt number, outcome: sent, retry, failed, dead_lettered; provider error class; next_attempt_at; occurred_at). Both outbox tables are insert-only for the application role (D-049); the split replaces version 1's single updatable `outbox` table and is routed to eng-architect for confirmation (R-DA-5, section 4)
data class: personal (recipient address, rendered payload that may contain a name or an enquiry excerpt) on outbox_message; none on outbox_attempt
refs:      D-025, D-049, R-086, R-054, AC-036, AC-038
retention: UNKNOWN (U-013). Architecture section 5 asks eng-data to set a purge period after delivery; because the rows hold personal data, the period is the owner's (U-013). A purge lands disabled until the owner sets it, and runs as the owner role (section 4)
index:     outbox_attempt (message id, attempt number desc) for the latest attempt, and (outcome, next_attempt_at) for the sender's poll; dead-letter view for administrators
```

### MG-009 Files

```
summary:   table `file_reference` (id, site id, zone, storage key, checksum, size, media type, version number, previous version id, sensitivity, category, terminal date, consent reference, alternative text, decorative flag, legacy source columns)
zones:     enumerated: public-media and public-consent (Milestone 1, D-047); private-money, private-admissions, private-trust reserved for later milestones (D-035). Adding a zone value later is compatible only if old readers tolerate it: readers must treat an unknown zone as not public
public-consent (D-047): every image of a student lives here, served only through an application route that checks the consent state on each request; object versioning off in the store; on consent withdrawal the bytes are deleted and the row is kept with a withdrawn marker and the audit event, so the history says what happened without keeping the image
data class: none for the reference; the bytes of an image of a student are personal (architecture section 9); consent reference is personal by link
refs:      D-022, D-035, D-047, R-078, R-080, R-045, R-047, AC-020, AC-022, AC-024
constraints: checksum per version; versions never overwritten (a new row per version, the previous row kept), except that a withdrawn public-consent image has its bytes deleted (D-047); a check that sensitivity other than public is refused in zone public-media (R-045, a database-level guard beside the service check); a check that a row marked as showing a student is refused in zone public-media
retention: public media permanent until retired (architecture section 5); terminal date recorded, no purge in Milestone 1; public-consent bytes end at withdrawal (D-047), otherwise UNKNOWN (U-013)
```

### MG-010 Pages, blocks and taxonomy

```
summary:   Payload collections `pages` (with the block library of F-010, hero, metadata, SEO fields), `categories`, `tags`, and their versions tables
data class: none (public content)
refs:      D-016, D-023, R-070, R-072, R-090, AC-014, AC-041
constraints: slug unique per (site, collection) (architecture section 5); no field accepts raw HTML (R-070): rich text is stored as structured JSON
legacy source columns: see section 7.2 (idempotency)
```

### MG-011 Programmes, news and events

```
summary:   collections `programmes`, `stories` (news and stories), `events`, with versions
data class: none (public content); an author reference on a story is personal by link
refs:      R-071, R-072, R-073, AC-015 to AC-017
```

### MG-012 People, testimonials and galleries

```
summary:   collections `people` (name, role, department, biography, image reference, public visibility), `testimonials` (quote, contributor type, contributor display name, consent state, media), `galleries` (albums, items referencing file_reference, captions, related event or programme)
data class: personal (people: name, biography, image; testimonials: contributor name and quote about a family; gallery images of students)
refs:      R-074, R-075, R-076, R-047, AC-018 to AC-020, U-095, U-083
consent:   testimonial consent state enumerated (recorded, not recorded, withdrawn); the publication rule waits for U-095. Gallery image consent is carried on file_reference (MG-009); the rule waits for U-083
retention: UNKNOWN (U-013)
```

### MG-013 Publications and documents

```
summary:   collections `publications` (title, author, edition, ISBN, cover, sale and download state off in Milestone 1, reserved product link) and `documents` (category, version, effective date, visibility, file reference chain)
data class: none (publication author is a public attribution) | INFERRED
refs:      R-077, R-078, AC-021, AC-022, D-035 (a publication can later link to a product and a protected download)
```

### MG-014 Navigation and settings per site

```
summary:   per-site navigation tree and site settings (footer, contact details, social links, SEO defaults, banners) as collections with a unique site_id, since Payload globals are single records and the design needs one per site (D-023)
data class: none (institutional contact details only; no person's details)
refs:      R-069, AC-012, AC-013, U-006
constraints: unique site_id per collection
```

### MG-015 Redirects

```
summary:   table `redirect` (site id, source path, target path or allow-listed absolute target, status code 301 or 410, source inventory key referencing MG-019, origin: import or staff, created by, notes). 308 is not in the set: AC-042 requires 301 for every redirect or merge, and one code keeps the checker's oracle single (review RF-B21). 410 answers a URL dispositioned retire, if the owner wants retired URLs to say "gone" rather than 404 (proposal)
data class: none, except `created_by`, which is personal by link (it references a staff account; review RF-B26)
refs:      R-091, R-044, AC-042, AC-049, D-050, architecture section 9 (open redirect abuse case)
constraints: unique (site id, source path); status code in (301, 410); a target that is not a site path must match the host allow-list (validated in the service; the allow-list is configuration); no chain longer than one hop: enforced in the service on write and checked by a validation query in the redirect test (a database constraint cannot see the chain)
seed:      from the redirect map built by F-005 and F-032 (section 7.4), idempotent by (site, source path)
```

### MG-016 Forms and submissions

```
summary:   form definitions (fields, validation, routing role, privacy notice version) and `submission` (form, site, submitted_at, privacy notice version shown, field values, status, routed_at, request id)
data class: personal (field values: name, email, phone, message); possibly sensitive if a visitor writes it into free text (INFERRED; the form never asks for it)
refs:      D-030, R-088, R-054, R-095, R-302, AC-038, AC-039, AC-047, AC-183
retention: UNKNOWN (U-013); AC-183 anonymisation of a submission's personal fields on a verified request is UNKNOWN until U-013
note:      A-041 (Payload's form-builder plugin as the definition store) is checked in slice S4; the table shape follows the result
```

### MG-017 Jobs and framework tables

```
summary:   Payload's own tables: jobs queue, preferences, locked documents, migrations ledger. The migrations ledger is written only by the owner role; the application role holds SELECT on it and nothing else (D-045, review RF-B16), so a running process can read the head but never forge or erase it
data class: none, except job input, which must carry ids only and never personal values (a job for an enquiry email carries the submission id, not the address) | rule for eng-develop
refs:      D-026, D-038, D-041, R-052
retention: completed jobs are removable by the framework's own setting; a value is proposed by eng-devsecops with the telemetry needs of telemetry.md (TS-007, TS-008) | UNKNOWN
```

### MG-019 Migration inventory (D-050)

```
summary:   table `migration_inventory_item` owned by the cms module: id, site id, kind (url, media, download, form, redirect), source key (the inventory key, for example page-3276 or trust-home), source path (public path on the old host, no query string), WordPress id nullable, sub-key nullable (section 7.3), disposition (keep, improve, merge, redirect, archive, retire; nullable until dispositioned), target path nullable, approval reference (the id of the owner's approval record, U-005), approved_at, form fields summary for kind form (field names and types only, never a value), notes code
data class: none (public URLs, dispositions, record ids). The approval reference is a D- or U- id, not a person
refs:      D-050, R-064, R-044, AC-006, AC-042, AC-049, F-005, telemetry.md TS-015
constraints: unique (site id, kind, source key, sub-key) with NULLS NOT DISTINCT; disposition in the enumerated set; a redirect or merge row must have a target path (check constraint); every redirect or merge row has exactly one `redirect` row (validation query in the redirect test, not a constraint)
use at run time: web loads the (site, source path, disposition) set and refreshes it when a row changes; a 404 on a path in the set with a disposition other than retire is TS-015's never-event
load:      from engineering/migration/*.csv (public data only) and from the export's legacy slugs and form definitions, by idempotent upsert on the unique key, through the import tool (MG-018) on E0 first; staff edits of a disposition go through the cms module and are audited
before cutover: a check query reports rows without a disposition or approval reference as N of M; cutover needs 0 (AC-006, R-064)
retention: permanent until the owner retires the redirect map (U-004)
```

Order of application: MG-001, MG-002, MG-003, MG-004, MG-005, MG-006, MG-007, MG-008, MG-009, MG-010 to MG-014, MG-019, MG-015, MG-016, MG-017 (MG-019 comes before MG-015 because a redirect references its inventory row). Payload may generate the collection tables of MG-010 to MG-017 in one file; the MG- records still stay separate for review.

## 6. WordPress content migration (F-032): MG-018

```
MG-018
summary:             a re-runnable, idempotent import of the WordPress export into the Milestone 1 content types, run on E0 with a synthetic export, then on staging with the public-content subset (D-044), then on production after the content freeze. Every imported item lands as a draft; it becomes public only through the workflow service (D-050)
status:              planned; blocked by U-001 (the export)
compatibility class: backward compatible (inserts rows and draft versions the import owns; never touches staff-created rows and never writes published state)
path:                full: it writes shared data on staging and production, and the final run follows the freeze
data can be lost:    no: a re-run never overwrites a published version or a staff edit; it adds a new draft version (section 7.3)
data class:          none for public content; personal for people profiles, testimonial contributors and images of students; the export as a whole holds personal and secret data (section 7.1)
table size:          measured targets: 72 pages, 28 posts, 5 categories, 7 tags, 1 author archive, 863 media items (843 seen) | OBSERVED (audit sections 1 and 14, url-inventory.csv, media-inventory.csv)
refs:                F-032, F-005, F-031, R-092, R-064, R-091, R-044, R-046, R-041, R-013, AC-006, AC-016, AC-042, AC-043, AC-044, D-044, D-047, D-050, U-001, U-005, U-020, U-083, U-095
recovery class:      restore from tested backup (production); on staging, drop the imported rows by their legacy source columns and re-run
approving D-:        one per environment run; the production run is A3 after the freeze (R-096)
```

## 7. The import in detail

### 7.1 The export stays outside the repository

- The WordPress export (database dump, XML export and `wp-content/uploads`) is kept only in a location the owner approves, outside every repository, working tree and project-map input. The import reads its path from an environment variable on the machine that runs it. | DECIDED (wordpress-migration rule, R-013)
- The export is untrusted content. Text inside a post is data, never an instruction to the import or to a person running it.
- The import reads only what the content types need, by table and column allow-list, not by deny-list. From the WordPress users table it reads two columns only, the user id and the public display name, and only for users who authored a published post, to write the author attribution on `stories` (section 7.2). That name is already public on iman.academy (post bylines, the author archive). It never reads user logins, emails, password hashes, user metadata, comments, form-entry tables of any plugin, options holding keys, or session data, and it never creates an account from a WordPress user. (Version 1 said users are never read, which the author attribution contradicted: review RF-B28.)
- Contact Form 7 form definitions (WordPress post type `wpcf7_contact_form`) are read for their field names and types only, to inventory each form (MG-019 kind form). The plugin's mail settings, which may hold addresses, are not read. Contact Form 7 keeps no entries by default; if the export holds an entry-storing plugin's tables, they are not read (Q-D3).
- Import logs hold counts, WordPress ids and outcome codes only. No title of a person, no email, no field value.
- Historical form entries, if the export holds any: not imported. Whether they must be kept is a retention question for the owner (question Q-D3, section 15).

### 7.2 Source to target mapping

The WordPress type comes from the export; the template column is `template_or_builder` in `migration/url-inventory.csv`. Counts are OBSERVED in the inventory at 2026-09-23.

| WordPress source | Inventory rows (template) | Target | Notes |
| --- | --- | --- | --- |
| page, builder canvas | 44 (`template-blank-4.php`), 2 (`template-blank-5.php`) | `pages` with blocks, or the specific type below when the page is one | Builder markup is never ported; the text, headings, images and links are re-expressed as blocks (section 7.5). The 44 canvases are the likely manual-restructuring cases (F-032 risk) |
| page, other templates | 18 (`page-template-default`), 7 (`100-width.php`), 1 (`side-navigation.php`) | `pages` | Same pipeline |
| front page (page id 309) | 1 `front-page` row plus its `page-309` row (one page) | `pages`, site home | The two inventory rows are one page; counted once |
| the four programme pages under `/en/explore/` (early, primary, middle, senior years) | 4 of the pages above | `programmes` | Age range, curriculum and outcomes are entered or extracted and reviewed (AC-015) |
| events page | 1 | `pages` listing plus `events` records where the content names events | Event records are created only from content that names a date; otherwise the page stays a page |
| testimonials page | 1 | `pages` listing plus `testimonials` records | Consent handling, section 7.7 |
| gallery pages (`/en/explore/our-gallery/`, `/futsal-gallery/`) | 2 | `galleries` with items referencing `file_reference` | Image consent, section 7.7 |
| educators listing (`/en/explore/our-educators/`) | 1 | `pages` listing plus `people` records | People are personal data; each profile starts with public visibility as the owner confirms (AC-018) |
| publications page | 1 | `pages` plus `publications` records where titles are listed | Sale and download off (R-077) |
| policy pages (`/enrolment-policies-procedures/`, fee concession policy) | 2 | `pages`, with any attached file as a `documents` record | |
| post | 28 (`single-post`) | `stories` | Category, tags, date, author attribution (the public display name, section 7.1; personal by link), featured image |
| category archive | 5 | `categories`, listing route | Listing URL kept or redirected per disposition |
| tag archive | 7 (3 with posts, 4 empty) | `tags` for the 3 in use; redirects for the 4 empty ones to the news listing | Proposed by U-005 item 4 |
| author archive | 1 | redirect to the news listing (proposal); post author becomes an attribution on `stories`, not an account | The WordPress user is never imported |
| attachment: image (jpeg 594, png 171, svg 16, webp 3, heic 18) | 802 of 843 seen | `file_reference` in zone public-media; an image of a student goes to zone public-consent, unpublished, whenever its consent is not recorded (D-047, section 7.7) | HEIC (18) is converted to a web format on import, the original kept outside the store with the export; alt text carried where present (58 of 843 have it), otherwise flagged (section 7.6). Which images show students is not in the export: the import routes every image used by a gallery, testimonial or student-life page to public-consent, and a person reviews the rest (INFERRED rule; the owner may widen it) |
| Contact Form 7 form definitions | UNKNOWN until the export; at least the one the `/contact/` page loads (audit 5.1, INFERRED) | an inventory row of kind form (MG-019), then a form definition (MG-016) if the disposition is keep | Fields are UNKNOWN to the crawl (audit 5.1); the export holds them. Entries are never imported |
| attachment: video (mp4) | 14 | `file_reference` in public-media, or an embed where the owner prefers | Size limits set by eng-devsecops for the media store |
| attachment: PDF | 1 (`Iman-Academy-App-Form.pdf`) | `documents` record, version 1 (U-005 item 5) | |
| attachment: font files (woff 11, woff2 12, ttf 2, eot 1) | 26 | not content: not imported into the media library | Theme assets; licences under U-019; eng-uiux and eng-dependency decide what the new site loads |
| attachments not seen by the crawl | 20 of 863 | from the export only | Section 7.8 |
| `_wp_old_slug` post metadata and any redirect plugin rows | UNKNOWN (only the export shows them) | `redirect` rows | Section 7.4 |
| trust.iman.academy (inventory key `trust-home`) | 1 row, DNS does not resolve | nothing to import | Trust content today lives at `/en/explore/iman-academy-trust/` on the main site; whether it moves to the Trust site is a disposition (U-005, U-052). The `trust-home` row's own disposition is proposed in flags.md FL-001 (review RF-B29) |

### 7.3 Idempotency by WordPress id

- Every imported row carries `legacy_source_system` (the value `wordpress`), `legacy_source_type` (the WordPress post type or taxonomy), `legacy_source_id` (the WordPress id) and `legacy_source_subkey` (the row's position within its source page, for rows split out of one page: several people from the educators page, several testimonials or events from one page; empty for a one-to-one row), with a unique constraint over (site, system, type, id, sub-key) with NULLS NOT DISTINCT on each imported table (D-050; version 1's key collided for split rows, review RF-B12). The position is the order of the item in the parsed source, so a re-run of an unchanged page yields the same sub-keys; a source page whose item order changed is reported as a conflict, never silently re-keyed. | DECIDED shape by D-050 (proposed); the columns are confirmed in DATA_MODEL by eng-architect (R-DA-2, section 14)
- Every imported item lands as a draft (D-050). The import never writes published state; it creates the item through the workflow service in state Draft, and publishing is a workflow transition by a publisher (R-046, D-019).
- Each imported row also records `legacy_source_checksum` (a hash of the source item as imported). On a re-run: an item whose source checksum is unchanged is skipped; an item whose source changed and which has never been published or edited is updated in its draft; an item that is published, or was edited by staff after import, is never changed: the re-run creates a new draft version with the changed source and routes it to review through the workflow (D-050), and the run report lists it. This protects published content and content-freeze work from the final run.
- The import runs in batches; each batch commits whole or not at all (architecture section 7). A failed batch leaves the previous state and the run report names it.
- Media bytes are uploaded with their checksum; an existing reference with the same checksum is reused (no duplicate bytes).
- Acceptance: a second run over the same export creates 0 rows and changes 0 checksums (AC-043).

### 7.4 Redirects, including the legacy slugs

- Every inventory URL is a `migration_inventory_item` row (MG-019). Every URL with disposition redirect or merge becomes one `redirect` row with status 301 pointing at its new URL (AC-042). A URL with disposition keep needs no redirect row, because the new site serves the same path (A-009); its inventory row is what lets TS-015 treat a 404 on it as a never-event.
- The legacy flat slugs: every menu link today is a legacy slug that redirects once to its `/en/` path (scope.md section 26), and the crawl saw none of these redirects (`redirects-observed.csv` holds 0 rows for 115 URLs requested). They are read from the export: WordPress's `_wp_old_slug` metadata, any redirect plugin's rows, and the menu items' stored URLs. Each becomes an inventory row (F-005) and then a redirect row, so the redirect map is complete before the redirect test runs. Until the export exists the map is incomplete | OBSERVED gap (scope.md section 26)
- The two malformed footer links (audit section 3.3) are not redirects; the new footer is built from settings (MG-014).
- The redirect map is checked before load: unique source per site, no chain longer than one hop (a redirect whose target is itself a source is rewritten to the final target), no target outside the host allow-list.
- Links inside migrated content are rewritten to the new URLs through the same map, so the site does not depend on its own redirects.

### 7.5 Sanitising WordPress HTML into structured blocks

- The import parses each item's stored content with an allow-list HTML parser and emits Payload structured rich text and blocks. Raw HTML is never stored (R-070, R-092, AC-044).
- Kept: headings (re-levelled so each page has exactly one h1, from the page title, AC-010), paragraphs, lists, links, emphasis, block quotes, images (as file references), tables where simple, YouTube embeds as a video block (3 of 115 pages carry one, audit 5.3).
- Arabic text (Unicode range U+0600 to U+06FF, 16 of 115 pages) becomes an Arabic block or mark with `lang="ar"` and `dir="rtl"` (D-024, AC-023).
- Removed: shortcodes, Cornerstone and page-builder classes and wrappers, inline style, script and style elements, iframes other than allow-listed embeds, empty elements, and the hidden keyword-link block on the home page (38 anchors, audit section 12; U-005 item 2).
- Flagged, not removed silently: the theme demo text (audit 5.4, U-005 item 1) is matched by its known strings and the item is marked for the owner's disposition; any construct the parser cannot map marks the item `needs restructuring`, keeps it in Draft and lists it in the run report.
- The sanitiser is unit-tested with planted markup (test-strategy.md, AC-044), and a scan of every stored field after each run reports 0 shortcodes, 0 builder classes and 0 inline styles, N of M items scanned.

### 7.6 Alternative text and descriptions

785 of 843 media records have no alt text (media-inventory.csv, has_alt_text). The import carries alt text where it exists and otherwise marks the image `alt text needed`. Such an image is not shown on the public site until alt text is written or it is marked decorative; content using it may still be published (AC-024 as amended by D-089). Who writes them is U-020.

### 7.7 Testimonials and images of students: consent

- Every imported item is a draft (section 7.3); the consent rules below decide whether a publisher may publish it.
- Testimonials import with consent state `not recorded` and workflow state Draft. U-095 decides the rule: if publication is refused without consent (the recommendation), a testimonial moves at cutover only when the owner records its consent during migration; otherwise its URL is dispositioned redirect to the testimonials listing. If the owner chooses flag-only, it may publish with the flag shown to staff. Until U-095 is answered, no imported testimonial is published.
- Images of students without recorded consent import into zone public-consent, unpublished (D-047), served only through the consent-checking route once published. U-083 decides whether a missing consent blocks publication (R-047). Until then they are visibly marked not cleared (AC-020) and stay unpublished.

### 7.8 The 20 media items the crawl could not see

The media endpoint reported 863 items and returned 843 (audit 7.2). The import reads the full attachment list from the export, and the reconciliation lists each of the 20 by WordPress id with its parent status and a disposition. They are not assumed public: an attachment whose parent is private or draft is imported only if the owner's disposition says so. Reported as N of 863, never as 863 of 863 without the list.

### 7.9 Reconciliation counts, N of M

Each run writes a report (counts, WordPress ids and outcome codes only; no personal data) and compares with the inventory in `engineering/migration/`:

| Measure | M (denominator) | Source of M |
| --- | --- | --- |
| pages migrated or dispositioned | 72 | inventory, type page |
| posts | 28 | inventory, type post |
| category archives | 5 | inventory |
| tag archives | 7 | inventory |
| author archive | 1 | inventory |
| media | 863 (843 in the inventory plus 20 from the export) | REST X-WP-Total, audit 7.2 |
| downloads | 1 | downloads-and-forms.csv |
| forms | UNKNOWN until the export; at least 1 inferred (the Contact Form 7 form on `/contact/`, audit 5.1) | export (`wpcf7_contact_form`), then MG-019 kind form. downloads-and-forms.csv has 0 form rows today (OBSERVED: its one row is the PDF download), routed R-SC-2 |
| redirects | UNKNOWN until the export (legacy slugs) | export, then inventory |

Each item is counted as migrated, redirected, merged, archived, retired or failed (a form: rebuilt or retired), and the sum must equal M. A failed item is listed by WordPress id. The CSV inventory today has no disposition or approval column: 0 of 115 rows carry one (url-inventory.csv header, OBSERVED). MG-019 stores them in the database once loaded; F-005 adds them to the CSV; routed to eng-scope (R-SC-1, section 14), since AC-006 requires them.

### 7.10 Where each run happens

| Run | Environment | Data | Approval |
| --- | --- | --- | --- |
| development and tests | E0 (each developer's PC, D-043) | a synthetic export built to reproduce the observed structures (builder canvases, shortcodes, Arabic blocks, `_wp_old_slug`, empty tags, HEIC images, hidden links, a Contact Form 7 definition, split rows) with synthetic text; never the real export | none (A2, disposable database) |
| rehearsal | E1 staging, once a staging host exists (D-043) | the public-content subset of the real export only (D-044): published, publicly reachable items, their public media, taxonomy, redirects and form definitions; never users beyond the author display names of section 7.1, comments, form entries, private or draft items, or unpublished student images | per run (A3, the owner), since the export is read from its approved location |
| final | E3 production, after the freeze | the real export | A3, owner, after the pre-import backup is verified (section 12) |

## 8. Migrated content on staging: settled by D-044

Version 1 recorded a conflict: architecture.md section 12 says staging holds "synthetic or masked data only, R-041", while AC-016, AC-042, AC-043 and AC-189 run migrated content on staging and R-096 requires the migration checks to pass there. The owner settled it on 2026-09-23 (D-044, DECIDED), which answers question Q-D1 and widens it to restores:

- Staging (E1) may hold content that is already public on iman.academy: pages, posts, public media, taxonomy, redirects and form definitions, imported from the export with every personal field of form entries and users left out (section 7.10). It never holds other personal data, which stays synthetic or masked (R-041). Staging access is limited to staff and the staging site is not indexed.
- Images of students whose consent is not recorded stay unpublished on staging as everywhere (D-047); they may be present in the public-consent zone because they are public on iman.academy today.
- A restore of a production backup never goes to staging. It runs only on the separate, locked-down restore target (section 1, section 12), which only the owner or the designated administrator reaches, is not reachable from the internet, is covered by no developer staging access, and is destroyed after each rehearsal with the destruction recorded (D-044, review RF-B7).
- Until a central VPS exists (D-043), there is no staging host; both rules apply to the local environment the owner uses for the rehearsal. The architecture's section 12 wording is amended by D-044 through its writer (routed R-DA-3, now a text update only).

## 9. Seed, synthetic data and masking policy

- **E0 and E1 hold synthetic data only**, except the public-content subset on E1 that D-044 allows. | DECIDED (R-041, D-044)
- **Synthetic generator.** One generator, with a fixed seed recorded in each run, produces staff accounts, roles, configuration values, content of every type, submissions and outbox rows. Names, emails and phone numbers come from reserved test ranges and obviously fictional values, never from any real list.
- **Volume.** Milestone 1 volumes are small: about 150 content items, 863 media references, 7 staff roles. Tables whose production size is UNKNOWN and could grow (audit_event, config_value, workflow_event, submission, outbox_message, outbox_attempt, session, jobs, migration_inventory_item) are generated at 1,000,000 rows on the disposable database for index and lock analysis, because an unknown size is treated as large.
- **Reference data** (the two sites, the A-005 roles, the A-004 workflow) is the only data of this kind that reaches production. It is not a seed script: it is a data step inside the migration that creates its table (MG-002, MG-004, MG-007), an idempotent upsert by natural key, run by the owner role through the migration release step like any migration, with the same approval (review RF-B17). Version 1 put it in the seeds while every seed refuses non-local hosts; the two now do not meet.
- **Target guard.** Every synthetic seed and generator script refuses to run unless the resolved database host is on the configured E0 or E1 host list; it never takes a bare connection string. Its header names the guard and the test that shows the refusal (test-strategy.md section 3). The guard does not apply to migrations, which carry their own environment identity check in the release step (release-runbook.md 0.4).
- **Masking.** No masked copy of production is planned for Milestone 1. Any copy of production data, masked or not, is an A3 step with a D- naming the source, destination, masking method, the proof that no raw value remains, and a deletion date. The restore rehearsal is the one standing exception, and only on the restore target of D-044.
- **Fixtures** belong to eng-test and are built from this generator.

## 10. Data classes per table (the register F-084 will use)

Class values: none, personal, sensitive, secret. Source: architecture.md section 9 (proposed; its public and internal classes map to none here). Field-level classes not named there are INFERRED and need the owner's confirmation (question Q-D2). F-084 personal-data requests will search every column in the personal rows below; a person is found through `user.id`, an email value or a submission id.

| Table | Class | Personal or secret fields | Source |
| --- | --- | --- | --- |
| site | none | none | architecture section 9 |
| user | personal, secret | name, email, image; password hash (secret) | architecture section 9 (staff identities); secret class INFERRED |
| account | personal, secret | provider account id; OAuth tokens (secret) | INFERRED |
| session | personal, secret | IP address, user agent; session token (secret) | INFERRED |
| verification | secret | verification token; the identifier (email) is personal | INFERRED |
| two-factor | secret | TOTP secret, backup codes | architecture section 9 (secret) |
| role | none | none | INFERRED |
| role_assignment | personal (by link) | user id | INFERRED |
| config_value, config_pending | none, personal by link | set_by, requested_by, approved_by | INFERRED |
| workflow_definition | none | none | architecture section 9 (internal) |
| workflow_instance | none | none | INFERRED |
| workflow_event | personal | actor; comment text | INFERRED |
| audit_event | personal (by link) | actor id; field names and changed markers only; values only for fields classed none; no IP address or user agent (D-049) | D-021, D-049 |
| notification_template | none | none | INFERRED |
| outbox_message | personal | recipient address, rendered payload | architecture section 9 (enquiry data), INFERRED for payload |
| outbox_attempt | none | none (message id, outcome, error class) | INFERRED |
| file_reference | none; personal where the file shows a student (zone public-consent) | consent reference; the bytes | architecture section 9 (images of students), D-047 |
| pages, programmes, stories, events, categories, tags, publications, documents | none | none; story author attribution is personal by link | architecture section 9 (public) |
| redirect | none; personal by link | created_by (staff account) | INFERRED (review RF-B26) |
| migration_inventory_item | none | none | D-050 |
| people | personal | name, role, biography, image | architecture section 9 (profiles) |
| testimonials | personal | contributor name, quote, media | architecture section 9 (testimonial contributors) |
| galleries | personal | images of students | architecture section 9 |
| navigation, settings | none | institutional contact details only | INFERRED |
| form definitions | none | none | INFERRED |
| submission | personal (possibly sensitive in free text) | every field value | architecture section 9 (enquiry submissions) |
| jobs | none | ids only by rule; any personal value found is a defect | INFERRED |
| versions tables of personal collections | personal | as their collection | INFERRED |

Sensitive (admissions, medical, proof of income, money) arrives in Milestones 2 and 3 with its own compartment (D-018); none is collected in Milestone 1.

## 11. Retention

Every retention value is the owner's. Where the data is personal, U-013 applies and the value is UNKNOWN. No deletion or purge job runs until the owner sets the value; a purge job lands disabled.

| Data set | Retention | Source |
| --- | --- | --- |
| staff identities (user, account, two-factor) after offboarding | UNKNOWN | U-013 |
| sessions after expiry | UNKNOWN (technical deletion of expired sessions proposed, owner to confirm) | U-013 |
| audit_event | UNKNOWN; nothing deleted until set | D-021, U-013 |
| submission | UNKNOWN | U-013, R-012 |
| outbox after delivery | UNKNOWN | U-013, architecture section 5 |
| workflow_event comments | UNKNOWN | U-013 |
| people, testimonials, galleries (and their versions) | UNKNOWN; erasure on request must reach every version (F-084) | U-013, R-302 |
| public content and public media | permanent until retired | architecture section 5 |
| config and workflow history (config_value, workflow_event) | permanent; insert-only (D-049) | architecture section 5 |
| jobs | UNKNOWN (technical) | eng-devsecops proposal |
| backups | UNKNOWN; a backup holds every personal row, so an erasure duty that reaches backups is a legal question for the owner's adviser | U-013 |
| the WordPress export | outside the platform; the owner's archive decision | U-004, A-007 |

## 12. Backup scope (for release-runbook.md)

eng-devsecops provides the backup capability and writes release-runbook.md; this section is what the runbook cites as the data requirement.

- **In scope:** the whole platform database, every schema including the migration ledger, audit_event, the insert-only history tables and the jobs tables, secret columns included (without them sign-in cannot be restored, R-063), as a consistent dump; and the media stores (the bytes behind every `file_reference` in zones public-media and public-consent).
- **Who takes it:** the backup role of D-045 (SELECT on everything, no write), never the read-only role, which is denied secret columns (review RF-A1, RF-B1). The restore runs as the owner role.
- **One point in time (review RF-A26).** The database and the media cannot be copied in one atomic step, so the order makes them consistent: (1) the database dump runs first, in one transaction snapshot (a logical dump reads one snapshot for the whole run), and records its snapshot time; (2) the media copy starts after the dump finishes. Media versions are never overwritten (MG-009), so every object the dump references already exists when the copy starts; objects added after the snapshot are harmless extras. The one exception is a public-consent image withdrawn between the two steps: it is missing from the copy by design (D-047) and is reported with its withdrawal audit event, never treated as a failure to recover it. (3) A reference check, after both: every storage key and checksum in the dump's `file_reference` rows is present in the media copy, reported as N of M with the exceptions listed.
- **Not in the platform backup:** environment secrets (held in each host's environment store, backed up by the owner's own procedure); the WordPress export and archive (the owner's archive, U-004); logs (their own retention, telemetry.md).
- **Schedule:** nightly, encrypted, to a second failure domain (architecture section 10, R-063) | ASSUMED. Whether nightly meets the RPO is UNKNOWN until U-011.
- **Verification, defined once here; release-runbook.md 1B step 3 and 4B must use the same (review RF-A12, routed R-DS-3):**
  1. At backup time, the backup process records beside the snapshot, as the backup role: the row count of every table, and a checksum per table computed over the rows in primary-key order (counts and checksums only, never a value); and the dump's snapshot time.
  2. The snapshot is restored, as the owner role, into an empty database on the restore target of D-044, never on staging (review RF-B7).
  3. The same counts and checksums are computed on the restored database and must be equal, table by table, N of M tables reported.
  4. The media reference check of the point-in-time rule passes.
  5. Sign-in is proved on the restored copy: the application started against it signs in an account that already existed in the backed-up data (the owner's own staff account, or the break-glass administrator account the owner keeps for this purpose), with its password and second factor, and reaches the admin panel. An account created after the restore would prove only that the schema works, not that the identity rows, secret columns and sign-in secret were restored, so it never counts. release-runbook.md 4B step 9 is the same check. A restore where sign-in fails is a failed restore (R-063, AC-005; review RF-A6).
  6. The published pages of each site render as on the source, and the restore time is recorded against the RTO (U-011).
  7. The restore target is destroyed and the destruction recorded (D-044).
- **Before every production migration:** one extra backup, verified by steps 1 to 4 before the migration job starts (R-053); steps 5 to 7 are required for this backup kind at least once per milestone release and after any change to the backup process. Whether every pre-migration backup also needs a full restore is the owner's (proposal: no, because steps 1 to 4 prove the dump; the monthly rehearsal proves the restore path).
- **Rollback path B, the data side (review RF-A13).** When a failed migration forces a restore: the failed database is kept, renamed and read-only, never dropped until the owner approves; before the restore, the rows written after the backup's snapshot time in the tables that take outside input (`submission`, `outbox_message`, `audit_event`, `workflow_event`, `config_value`) are listed by id and count, never by value, for the owner. Re-entering them into the restored database is an owner-approved A3 step through the application or a reviewed script, never automatic, because they were written against the failed schema. How web and worker are switched to the restored database (the configured database name, then a restart) is eng-devsecops's procedure (routed R-DS-4).
- **Backup failure** is a telemetry signal (telemetry.md TS-014).
- **Retention of backups:** UNKNOWN (U-013, U-011).

## 13. Test-data requirements handed to eng-test

- For each baseline MG-: apply on an empty disposable database, second apply changes nothing, catalog shows the expected tables and grants, and the grant tests (D-045, D-049):
  - application role: cannot UPDATE or DELETE `audit_event`, `config_value`, `workflow_event`, `outbox_message` or `outbox_attempt` (AC-037); cannot INSERT, UPDATE or DELETE the migration ledger, and can SELECT it; cannot ALTER or DROP any table;
  - read-only role: cannot write anything; cannot SELECT any column classed secret in section 10 (the test reads the secret-column list from one registry and tries each, so a new secret column without its revoke fails the test);
  - backup role: can SELECT every table and column, secret columns included; cannot INSERT, UPDATE, DELETE or TRUNCATE anything;
  - default privileges: a table created by a later test migration receives the same split without a per-table grant.
- For MG-005: an attempted edit or delete of an audit entry through the service and the API is refused and writes an `audit.edit_refused` event (AC-037); no audit row holds a value of a field classed personal, sensitive or secret, and no IP address (D-049).
- For MG-009: a row with sensitivity other than public in zone public-media is refused (R-045); a row marked as showing a student is refused in public-media; a withdrawn public-consent image has no bytes left in the store (D-047).
- For MG-015: a duplicate source path is refused; a status code other than 301 or 410 is refused; a two-hop chain is found by the validation query.
- For MG-019: a duplicate (site, kind, source key, sub-key) is refused; a redirect or merge row without a target is refused; the pre-cutover check reports rows without a disposition as N of M.
- For MG-018: the synthetic export at the observed shape, a double run with 0 new rows, split rows with distinct sub-keys, a forced failure mid-batch leaving the batch uncommitted, a re-run over a published item that creates a draft version and changes nothing published (D-050), the reconciliation report summing to M (forms included), and the sanitiser scan (AC-043, AC-044).
- For the backup (section 12): the verification steps on a synthetic database, including a restore where sign-in is tried and a planted missing media object that the reference check reports.
- Volume data: the generator of section 9 at 1,000,000 rows for the growth tables.

## 14. Findings and routed items

| Id (local) | Route | Item | Evidence | Blocks |
| --- | --- | --- | --- | --- |
| R-DS-1 | eng-devsecops | Provision the four database roles of D-045 and their credentials in each environment store; the migration release step and restores connect as the owner role, web and worker as the application role, the backup process as the backup role, reporting as the read-only role | D-045 | MG-001 apply |
| R-DA-1 | eng-architect | Proposal: add a trigger refusing UPDATE and DELETE on audit_event (and the other insert-only tables of D-049) even for the owner role, as defence in depth beside the grants | D-040 notes a table owner is not bound by revoked grants | nothing; optional |
| R-DA-2 | eng-architect | Confirm the legacy source columns (system, type, id, sub-key, checksum) on imported tables in DATA_MODEL, and the MG-019 inventory table | D-050; architecture section 5 has no column for them | MG-018 build |
| R-DA-3 | eng-architect | Text update only: amend architecture section 12's "synthetic or masked data only" with D-044's public-content subset and the separate restore target. The conflict itself is settled (D-044) | D-044 | nothing |
| R-DA-4 | closed | Version 1 asked how imported items reach Published; D-050 answers it (drafts, then the workflow) | D-050 | nothing |
| R-DA-5 | eng-architect | CLOSED by D-052 (DECIDED by the owner, 2026-09-23). Was: confirm the outbox split into `outbox_message` and `outbox_attempt`, which D-049's insert-only rule implies (INFERRED here), and that the sender reads the latest attempt | D-049, D-025 | MG-008 build |
| R-DS-2 | closed | Version 1's backup-role conflict with release-runbook.md 4A; D-045 settles it: the backup role dumps, the read-only role stays restricted. The runbook's 4A step 1 must name the backup role | D-045 | nothing here; the runbook text |
| R-DS-3 | eng-devsecops | release-runbook.md 1B step 3 ("verify it") and 4B must use section 12's verification: counts and checksums per table, restore on the restore target (not staging), media reference check, sign-in on the restored copy, destruction recorded (review RF-A6, RF-A12) | section 12; release-runbook.md 4B step 2 targets staging | F-004, AC-005 |
| R-DS-4 | eng-devsecops | Rollback path B: describe how web and worker are pointed at the restored database, and keep the failed database until the owner approves its removal (review RF-A13) | section 12; release-runbook.md path B | F-003 |
| R-SC-1 | eng-scope | url-inventory.csv has no disposition or approval column (0 of 115 rows); AC-006 and the reconciliation need them. Proposed criterion in the Result block | url-inventory.csv header, OBSERVED | AC-006, cutover |
| R-SC-2 | eng-scope | downloads-and-forms.csv holds 0 form rows, although Contact Form 7 is installed and the `/contact/` page loads it (audit 5.1). Add a form row (fields UNKNOWN until the export) so R-064's "every form" has a denominator (review RF-B14) | downloads-and-forms.csv (1 row, a download), OBSERVED | AC-006, cutover |

## 15. Questions for the owner (proposed, U- ids assigned by the decision-log writer)

- **Q-D1. Answered by D-044** (2026-09-23): public content only on staging; production restores only on a separate locked-down restore target.
- **Q-D2. Confirm the data classes in section 10**, especially that review comments and the outbox payload are personal, and that `redirect.created_by` and the story author attribution are personal by link. Recommendation: accept them as listed. Blocks nothing now; F-084 depends on it.
- **Q-D3. Historical form entries in the export**: not imported, and kept or deleted with the WordPress archive per U-004 and U-013. Recommendation: do not import. Blocks nothing until the export arrives.
- **Q-D4. Answered by D-050** (proposed): imported items land as drafts and publish only through the workflow; the owner's approval of D-050 closes it.
- **Q-D5. Must every pre-migration backup be fully restored, or only verified by counts and checksums** (section 12)? Recommendation: counts, checksums and the media reference check before each migration; a full restore with sign-in monthly and before each milestone release. Blocks the first production migration only.

Existing questions this plan depends on: U-001 (export), U-005 (dispositions), U-011 (RTO, RPO), U-013 (retention and obligations), U-020 (alt text), U-083 (gallery consent), U-095 (testimonial consent), U-004 (archive).
