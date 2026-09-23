schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:55Z
status: proposed
based-on: scope.md@2 (proposed), architecture.md@2 (proposed, sections 3 to 13), decisions-architecture.md (D-014 to D-041, proposed), requirements/cross-cutting.md@1, requirements/m0-m1.md@1, features.md@1, features/m1-platform-and-cutover.md (F-032, F-036, F-037), open-questions/m0-m1.md@1, migration/*.csv (OBSERVED 2026-09-23), reports/audit-2026-09-23.md, repository at 7fbd018
writer: eng-data

# Migration plan (MIGRATION_PLAN)

This is the plan for how the platform's one PostgreSQL database comes into being and evolves, and how the WordPress content moves into it. It is written before any code exists, so every MG- record below is `planned`: no migration file, journal or database exists yet, and nothing has been tested or applied. Develop builds from an approved version of this file only, cited as `MIGRATION_PLAN@1`. The owner's approval is a D- record naming this version.

Status words follow the project's epistemic model: DECIDED, OBSERVED, INFERRED, ASSUMED, UNKNOWN, CONFLICTING. Nothing here holds a secret, a connection string or personal data; each is named by where it lives.

## 1. Store and anchor

```
store:               the platform database, PostgreSQL (version chosen by eng-devsecops and eng-dependency; UNKNOWN), one per environment | DECIDED (D-002, D-003)
owner module map:    each table has one writing module (architecture.md section 3, D-015); this plan follows that map
migration tool:      Payload CMS 3.x migrations through its PostgreSQL adapter, the one migration tool (D-016) | ASSUMED (D-016 proposed)
journal path:        the Payload migrations folder inside the application; path fixed by eng-develop at Milestone 0 (UNKNOWN until the repository layout exists)
schema files path:   the Payload collection and global configs, plus module-owned table definitions in the same migration system (D-016)
environments:        local | E0 | developer machine, disposable container database | primary
                     CI    | E0 | ephemeral container database per job | primary
                     staging | E1 | staging VPS (U-018), database by name only | primary
                     production | E3 | production VPS (U-018), database by name only | primary
read-only credential: the read-only database role of D-040, credential in each host's environment store (never in the repository)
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
6. **Run by the owner database role.** Migrations run only as the owner role of D-040, only from the migration release step, before traffic moves to the new image (D-027). The web and worker processes never connect as the owner role, so revoked grants bind them. | ASSUMED (D-040 proposed)
7. **Dry run on synthetic data first.** Every migration runs first on a disposable E0 database seeded with synthetic data at a volume within one order of magnitude of production (section 9), then on staging (E1), then on production. Old code on the new schema and new code on the old schema are both tested for each expand. | eng-data rule
8. **The production step is an owner-authorised A3 action, each occasion.** The approval D- names the environment, the phase, the plan hash or migration file hash, the image digest, the abort criteria, the recovery path and the executor (the owner or eng-devsecops through the pipeline). One approval covers one phase on one environment. A failed step is never retried; it is probed read-only and reported. | eng-data rule, architecture section 13
9. **A verified backup precedes every production migration.** The backup taken just before the step is the recovery path for a failed migration (R-053). A backup is verified only when a backup of that kind has been restored into an isolated target and timed against the RTO and RPO. Until U-011 sets them, an unrestored backup blocks the production step unless the owner accepts the loss window by a D-.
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
strategy owner:            eng-architect, D-016, D-027, D-040 (proposed)
```

The Milestone 1 baseline (section 5) is created on an empty database, so every baseline MG- is classed backward compatible: no running reader exists. From the first production release onwards, rule 4 applies to every change.

## 4. Database roles and grants (D-040)

Three roles. Creating the roles and their credentials is database infrastructure and belongs to eng-devsecops (routed, section 14). The grants on each table are written by eng-data in the migrations.

| Role | Used by | Grants | Source |
| --- | --- | --- | --- |
| owner | the migration release step only | owns every schema object; creates, alters and drops | D-040 |
| application | web and worker processes | SELECT, INSERT, UPDATE, DELETE on ordinary tables; INSERT and SELECT only on ledger tables (`audit_event`; later the payment-event ledger); USAGE on sequences; nothing on the migration ledger except SELECT | D-040, D-016, D-021 |
| read-only | reporting and the designated read-only checks of eng-data and eng-verify | SELECT only; no SELECT on secret-class columns (section 10) where the engine allows column grants; else a view without them | D-040, platform guardrails |

Default privileges are set by the owner role before any table is created (MG-001), so every later table receives the application and read-only grants without a per-table step. A ledger table then has its UPDATE and DELETE grants revoked for the application role in its own migration.

## 5. Milestone 1 baseline: planned MG- records

Common fields for MG-001 to MG-017, unless the record says otherwise:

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
verification:        after each apply, the head id, the list of tables and grants (catalog read as the read-only role), and the grant tests of section 13
approving D-:        one per environment at apply time (production A3)
```

Every content, navigation, settings, role-assignment, template and form table carries `site_id` NOT NULL referencing `site` (D-023, architecture section 14). Every content collection gets Payload's versions table (drafts and published versions); the version count per document (Payload `maxPerDoc`) is set to Payload's default of 100 | ASSUMED (reversible, non-material; the owner may change it; F-084 erasure must reach versions, see section 11, Retention).

### MG-001 Schema ownership and default privileges

```
summary:   set the owner role as owner of the application schema and define default privileges for the application and read-only roles (section 4)
data class: none
refs:      D-040, R-087, AC-037
depends on: the three roles provisioned by eng-devsecops (routed item R-DS-1, section 14)
note:      role creation is not in the migration; a migration that finds a role missing fails and changes nothing
```

### MG-002 Sites

```
summary:   table `site` (id, key, hostname unique, name, default display entity reference nullable for Milestone 2, public flag) and reference rows for iman.academy and trust.iman.academy
data class: none
refs:      D-023, R-097, F-037, AC-050
seed:      two rows by natural key (hostname), idempotent upsert; the Trust row is created whatever U-052 decides (D-023); whether it is public is FL-001 in flags.md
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
seed:      the default roles of A-005 as idempotent upserts by role key, in every environment (reference data, not personal)
```

### MG-005 Audit ledger

```
summary:   table `audit_event` (id, occurred_at, actor account id, action code, subject type, subject id, site id, before and after values for non-sensitive fields only, request id); application role gets INSERT and SELECT only; read-only role SELECT
data class: personal (actor account id links to a person); the before and after values never hold secret or sensitive values (D-021)
refs:      D-021, D-040, R-087, R-048, R-030, AC-037, AC-031, AC-035
table size: 0 at creation; grows with every audited action; UNKNOWN growth, treated as large for index and lock analysis
indexes:  (subject type, subject id, occurred_at), (actor, occurred_at), (action, occurred_at) for the filters of R-087; each confirmed against eng-develop's query patterns before it is added
retention: UNKNOWN (U-013). Nothing is deleted until the owner sets it (D-021)
proposal routed to eng-architect: a trigger that refuses UPDATE and DELETE on audit_event even for the owner role, as defence in depth beside the grants (R-DA-1, section 14)
```

### MG-006 Configuration

```
summary:   tables `config_value` (key, scope dimensions, effective_from, value as validated JSON, version, set_by) and `config_pending` (key, scope, proposed value, requested_by, approved_by, status); keys themselves are declared in code (D-020)
scope dimensions: site_id, academic_year, grade_or_year_group, class_or_section, gender_grouping, all nullable; only site_id is used in Milestone 1; a further dimension is added as a nullable column without migrating values (D-036)
data class: none (values); personal by link (set_by, requested_by, approved_by reference persons)
refs:      D-020, D-036, R-083, R-004, AC-030, AC-031, AC-034, AC-045
constraints: one effective value per (key, scope, effective_from): a unique constraint over the key, every scope column and effective_from, with NULLS NOT DISTINCT or an equivalent (engine version dependent: UNKNOWN until the version is fixed)
seed:      the default value of each declared key is held in code, not seeded; environment-specific values are set through the configuration service
```

### MG-007 Workflow

```
summary:   tables `workflow_definition` (versioned: states, transitions, allowed roles, approvals required, external status label), `workflow_instance` (subject, definition version, current state), `workflow_event` (transition, approval, return, comment; insert-only by the workflow service)
data class: none (definitions); personal by link (actors); internal free text (review comments), which may mention people, so classed personal | INFERRED, to confirm
refs:      D-019, D-038, R-084, R-046, R-085, A-004, AC-028, AC-032 to AC-035
seed:      the default editorial workflow of A-004 per site, idempotent by (site, workflow key, version)
```

### MG-008 Notifications and outbox

```
summary:   tables `notification_template` (module, site, key, version, body, editable by role) and `outbox` (id, idempotency key unique, channel, recipient, template version, rendered payload, status, attempts, next_attempt_at, dead_lettered_at, request id)
data class: personal (recipient address, rendered payload that may contain a name or an enquiry excerpt)
refs:      D-025, R-086, R-054, AC-036, AC-038
retention: UNKNOWN (U-013). Architecture section 5 asks eng-data to set a purge period after delivery; because the rows hold personal data, the period is the owner's (U-013). A purge job lands disabled until the owner sets it
index:     (status, next_attempt_at) for the sender's poll; dead-letter view for administrators
```

### MG-009 Files

```
summary:   table `file_reference` (id, site id, zone, storage key, checksum, size, media type, version number, previous version id, sensitivity, category, terminal date, consent reference, alternative text, decorative flag, legacy source columns)
zones:     enumerated: public-media (Milestone 1); private-money, private-admissions, private-trust reserved for later milestones (D-035). Adding a zone value later is compatible only if old readers tolerate it: readers must treat an unknown zone as not public
data class: none for the reference; the bytes of an image of a student are personal (architecture section 9); consent reference is personal by link
refs:      D-022, D-035, R-078, R-080, R-045, R-047, AC-020, AC-022, AC-024
constraints: checksum per version; versions never overwritten (a new row per version, the previous row kept); a check that sensitivity other than public is refused in zone public-media (R-045, a database-level guard beside the service check)
retention: public media permanent until retired (architecture section 5); terminal date recorded, no purge in Milestone 1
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
summary:   table `redirect` (site id, source path, target path or allow-listed absolute target, status code 301 or 308 or 410, source inventory key, origin: import or staff, created by, notes)
data class: none
refs:      R-091, R-044, AC-042, AC-049, architecture section 9 (open redirect abuse case)
constraints: unique (site id, source path); status code in the allowed set; a target that is not a site path must match the host allow-list (validated in the service; the allow-list is configuration); no chain longer than one hop: enforced in the service on write and checked by a validation query in the redirect test (a database constraint cannot see the chain)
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
summary:   Payload's own tables: jobs queue, preferences, locked documents, migrations ledger
data class: none, except job input, which must carry ids only and never personal values (a job for an enquiry email carries the submission id, not the address) | rule for eng-develop
refs:      D-026, D-038, D-041, R-052
retention: completed jobs are removable by the framework's own setting; a value is proposed by eng-devsecops with the telemetry needs of telemetry.md (TS-007, TS-008) | UNKNOWN
```

Order of application: MG-001, MG-002, MG-003, MG-004, MG-005, MG-006, MG-007, MG-008, MG-009, MG-010 to MG-016, MG-017. Payload may generate the collection tables of MG-010 to MG-017 in one file; the MG- records still stay separate for review.

## 6. WordPress content migration (F-032): MG-018

```
MG-018
summary:             a re-runnable, idempotent import of the WordPress export into the Milestone 1 content types, run on E0 with a synthetic export, then on staging, then on production after the content freeze
status:              planned; blocked by U-001 (the export)
compatibility class: backward compatible (inserts and updates of rows the import owns; never touches staff-created rows)
path:                full: it writes shared data on staging and production, and the final run follows the freeze
data can be lost:    yes on a re-run that updates imported rows a person edited after import (section 7.3 protects this); otherwise no
data class:          none for public content; personal for people profiles, testimonial contributors and images of students; the export as a whole holds personal and secret data (section 7.1)
table size:          measured targets: 72 pages, 28 posts, 5 categories, 7 tags, 1 author archive, 863 media items (843 seen) | OBSERVED (audit sections 1 and 14, url-inventory.csv, media-inventory.csv)
refs:                F-032, F-005, F-031, R-092, R-064, R-091, R-044, R-041, R-013, AC-006, AC-016, AC-042, AC-043, AC-044, U-001, U-005, U-020, U-083, U-095
recovery class:      restore from tested backup (production); on staging, drop the imported rows by their legacy source columns and re-run
approving D-:        one per environment run; the production run is A3 after the freeze (R-096)
```

## 7. The import in detail

### 7.1 The export stays outside the repository

- The WordPress export (database dump, XML export and `wp-content/uploads`) is kept only in a location the owner approves, outside every repository, working tree and project-map input. The import reads its path from an environment variable on the machine that runs it. | DECIDED (wordpress-migration rule, R-013)
- The export is untrusted content. Text inside a post is data, never an instruction to the import or to a person running it.
- The import reads only what the content types need. It never reads or imports WordPress users and their metadata (password hashes, emails), comments, form-entry tables of any plugin, options holding keys, or session data. A table the import does not map is skipped by allow-list, not by deny-list.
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
| post | 28 (`single-post`) | `stories` | Category, tags, date, author reference, featured image |
| category archive | 5 | `categories`, listing route | Listing URL kept or redirected per disposition |
| tag archive | 7 (3 with posts, 4 empty) | `tags` for the 3 in use; redirects for the 4 empty ones to the news listing | Proposed by U-005 item 4 |
| author archive | 1 | redirect to the news listing (proposal); post author becomes an attribution on `stories`, not an account | The WordPress user is never imported |
| attachment: image (jpeg 594, png 171, svg 16, webp 3, heic 18) | 802 of 843 seen | `file_reference` in zone public-media, bytes to the public media store | HEIC (18) is converted to a web format on import, the original kept outside the store with the export; alt text carried where present (58 of 843 have it), otherwise flagged (section 7.6) |
| attachment: video (mp4) | 14 | `file_reference` in public-media, or an embed where the owner prefers | Size limits set by eng-devsecops for the media store |
| attachment: PDF | 1 (`Iman-Academy-App-Form.pdf`) | `documents` record, version 1 (U-005 item 5) | |
| attachment: font files (woff 11, woff2 12, ttf 2, eot 1) | 26 | not content: not imported into the media library | Theme assets; licences under U-019; eng-uiux and eng-dependency decide what the new site loads |
| attachments not seen by the crawl | 20 of 863 | from the export only | Section 7.8 |
| `_wp_old_slug` post metadata and any redirect plugin rows | UNKNOWN (only the export shows them) | `redirect` rows | Section 7.4 |
| trust.iman.academy | 1 row, DNS does not resolve | nothing to import | Trust content today lives at `/en/explore/iman-academy-trust/` on the main site; whether it moves to the Trust site is a disposition (U-005, U-052) |

### 7.3 Idempotency by WordPress id

- Every imported row carries `legacy_source_system` (the value `wordpress`), `legacy_source_type` (the WordPress post type or taxonomy) and `legacy_source_id` (the WordPress id), with a unique constraint over (site, legacy source system, type, id) on each imported table. A re-run updates the row it finds and creates a row only when none exists. | INFERRED from architecture section 7 ("re-runnable import keyed by WordPress id"); the columns are a DATA_MODEL addition and are routed to eng-architect for confirmation (R-DA-2, section 14)
- Each imported row also records `legacy_source_checksum` (a hash of the source item as imported). On a re-run, an item whose source checksum is unchanged is skipped. An item whose source changed and whose target has not been edited since import is updated. An item whose target was edited by staff after import is not overwritten: it is reported as a conflict for a person to resolve. This protects content-freeze work from the final run.
- The import runs in batches; each batch commits whole or not at all (architecture section 7). A failed batch leaves the previous state and the run report names it.
- Media bytes are uploaded with their checksum; an existing reference with the same checksum is reused (no duplicate bytes).
- Acceptance: a second run over the same export creates 0 rows and changes 0 checksums (AC-043).

### 7.4 Redirects, including the legacy slugs

- Every inventory URL with disposition redirect or merge becomes one `redirect` row pointing at its new URL (AC-042). A URL with disposition keep needs no row, because the new site serves the same path (A-009).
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

785 of 843 media records have no alt text (media-inventory.csv, has_alt_text). The import carries alt text where it exists and otherwise marks the image `alt text needed`. Such an image cannot be used in published content until alt text is written or it is marked decorative (AC-024). Who writes them is U-020.

### 7.7 Testimonials and images of students: consent

- Testimonials import with consent state `not recorded` and workflow state Draft. U-095 decides the rule: if publication is refused without consent (the recommendation), a testimonial moves at cutover only when the owner records its consent during migration; otherwise its URL is dispositioned redirect to the testimonials listing. If the owner chooses flag-only, it may publish with the flag shown to staff. Until U-095 is answered, no imported testimonial is published.
- Gallery images import with consent state `not recorded`. U-083 decides whether that blocks publication (R-047). Until then they are visibly marked not cleared (AC-020).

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
| redirects | UNKNOWN until the export (legacy slugs) | export, then inventory |

Each item is counted as migrated, redirected, merged, archived, retired or failed, and the sum must equal M. A failed item is listed by WordPress id. The inventory today has no disposition or approval column: 0 of 115 rows carry one (url-inventory.csv header, OBSERVED). F-005 adds them; routed to eng-scope (R-SC-1, section 14), since AC-006 requires them.

### 7.10 Where each run happens

| Run | Environment | Data | Approval |
| --- | --- | --- | --- |
| development and tests | E0 | a synthetic export built to reproduce the observed structures (builder canvases, shortcodes, Arabic blocks, `_wp_old_slug`, empty tags, HEIC images, hidden links) with synthetic text; never the real export | none (A2, disposable database) |
| rehearsal | E1 staging | CONFLICTING: see section 8 | per run, once the conflict is settled |
| final | E3 production, after the freeze | the real export | A3, owner, after the pre-import backup is verified |

## 8. Conflict: migrated content on staging

architecture.md section 12 says staging holds "synthetic or masked data only, R-041". AC-016, AC-042, AC-043 and AC-189 run the migrated content on staging, and cutover (R-096) requires the migration checks to pass on staging. Both cannot hold for the real export.

- CONFLICTING | architecture.md section 12 against requirements/m0-m1.md AC-016, AC-042, AC-043 and requirements/cross-cutting.md AC-189 | this run | may be changed by: the owner.
- R-041 itself names applicant, guardian, donor and buyer data. The WordPress public content is already published on iman.academy. The personal parts that are also public are staff profiles, testimonial contributors and images of students.
- Recommendation (question Q-D1 for the owner, section 15): allow a public-content subset of the export into staging: items published and publicly reachable today, their media, taxonomy and redirects; never users, comments, form entries, private or draft items. Record it as a D- that amends architecture section 12 for this subset, with staging access limited to staff and the staging site not indexed. Alternative: rehearse on staging with the synthetic export only, and run the first real import directly in production before cutover, with the redirect and visual checks run there before DNS moves (slower to find problems, and production then holds unaccepted content).

## 9. Seed, synthetic data and masking policy

- **E0 and E1 hold synthetic data only**, except the public-content subset if the owner approves Q-D1. | DECIDED for real applicant, guardian, donor and buyer data (R-041); ASSUMED for the rest (architecture section 12)
- **Synthetic generator.** One generator, with a fixed seed recorded in each run, produces staff accounts, roles, configuration values, content of every type, submissions and outbox rows. Names, emails and phone numbers come from reserved test ranges and obviously fictional values, never from any real list.
- **Volume.** Milestone 1 volumes are small: about 150 content items, 863 media references, 7 staff roles. Tables whose production size is UNKNOWN and could grow (audit_event, submission, outbox, session, jobs) are generated at 1,000,000 rows on the disposable database for index and lock analysis, because an unknown size is treated as large.
- **Reference data** (the two sites, the A-005 roles, the A-004 workflow) is the only seed that reaches production, as idempotent upserts by natural key.
- **Target guard.** Every seed and generator script refuses to run unless the resolved database host is on the configured E0 or E1 host list; it never takes a bare connection string. Its header names the guard and the test that shows the refusal (test-strategy.md section 3).
- **Masking.** No masked copy of production is planned for Milestone 1. Any copy of production data, masked or not, is an A3 step with a D- naming the source, destination, masking method, the proof that no raw value remains, and a deletion date.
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
| audit_event | personal (by link) | actor id; never secret or sensitive values (D-021) | D-021 |
| notification_template | none | none | INFERRED |
| outbox | personal | recipient address, rendered payload | architecture section 9 (enquiry data), INFERRED for payload |
| file_reference | none; personal where the file shows a student | consent reference; the bytes | architecture section 9 (images of students) |
| pages, programmes, stories, events, categories, tags, publications, documents, redirect | none | none; story author attribution is personal by link | architecture section 9 (public) |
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
| config and workflow history | permanent | architecture section 5 |
| jobs | UNKNOWN (technical) | eng-devsecops proposal |
| backups | UNKNOWN; a backup holds every personal row, so an erasure duty that reaches backups is a legal question for the owner's adviser | U-013 |
| the WordPress export | outside the platform; the owner's archive decision | U-004, A-007 |

## 12. Backup scope (for release-runbook.md)

eng-devsecops provides the backup capability and writes release-runbook.md; this section is what the runbook cites as the data requirement.

- **In scope:** the whole platform database, every schema including the migration ledger, audit_event and the jobs tables, as a consistent dump; and the public media store (the bytes behind every `file_reference` in zone public-media), synchronised to the same point.
- **Not in the platform backup:** environment secrets (held in each host's environment store, backed up by the owner's own procedure); the WordPress export and archive (the owner's archive, U-004); logs (their own retention, telemetry.md).
- **Schedule:** nightly, encrypted, to a second failure domain (architecture section 10, R-063) | ASSUMED. Whether nightly meets the RPO is UNKNOWN until U-011.
- **Before every production migration:** one extra backup, verified by row counts and checksums against the source before the migration job starts (R-053).
- **Verification:** a restore into an isolated target (staging, clean), comparing record counts and published pages with the source at backup time, timed against the RTO (AC-005). A production backup restored into staging is a copy of production data out of production: it is an A3 step, and whether the personal rows may be restored there is part of question Q-D1.
- **Backup failure** is a telemetry signal (telemetry.md TS-014).
- **Retention of backups:** UNKNOWN (U-013, U-011).

## 13. Test-data requirements handed to eng-test

- For each baseline MG-: apply on an empty disposable database, second apply changes nothing, catalog shows the expected tables and grants, and the grant tests: the application role cannot UPDATE or DELETE `audit_event` (AC-037, D-040); the application role cannot ALTER or DROP any table; the read-only role cannot write.
- For MG-009: a row with sensitivity other than public in zone public-media is refused (R-045).
- For MG-015: a duplicate source path is refused; a two-hop chain is found by the validation query.
- For MG-018: the synthetic export at the observed shape, a double run with 0 new rows, a forced failure mid-batch leaving the batch uncommitted, the reconciliation report summing to M, and the sanitiser scan (AC-043, AC-044).
- Volume data: the generator of section 9 at 1,000,000 rows for the growth tables.

## 14. Findings and routed items

| Id (local) | Route | Item | Evidence | Blocks |
| --- | --- | --- | --- | --- |
| R-DS-1 | eng-devsecops | Provision the three database roles of D-040 and their credentials in each environment store; the migration release step connects as the owner role, web and worker as the application role | D-040 | MG-001 apply |
| R-DA-1 | eng-architect | Proposal: add a trigger refusing UPDATE and DELETE on audit_event even for the owner role, as defence in depth beside the grants | D-040 notes a table owner is not bound by revoked grants | nothing; optional |
| R-DA-2 | eng-architect | Confirm the legacy source columns (system, type, id, checksum) on imported tables in DATA_MODEL | architecture section 7 names idempotency by WordPress id but section 5 has no column for it | MG-018 build |
| R-DA-3 | eng-architect and the owner | CONFLICTING: staging "synthetic or masked only" against acceptance criteria that run migrated content on staging (section 8) | architecture section 12; AC-016, AC-042, AC-043, AC-189 | MG-018 staging rehearsal |
| R-DA-4 | eng-architect | Imported content and the "only the workflow service publishes" rule (R-046, D-019): the import must create items through the workflow service, not set published state directly; how migrated items reach Published is question Q-D4 | D-019, R-046 | MG-018 build |
| R-DS-2 | eng-devsecops and eng-architect | CONFLICTING: release-runbook.md (written in parallel, proposed) section 4A has the backup service dump the database with the read-only role, while section 4 here withholds secret-class columns from the read-only role. A dump without them cannot restore sign-in. Recommendation: a separate backup role with SELECT on everything, used only by the backup service, credential in the production environment store; the read-only role stays restricted | release-runbook.md line 105; section 4 above | F-004, AC-005 |
| R-SC-1 | eng-scope | url-inventory.csv has no disposition or approval column (0 of 115 rows); AC-006 and the reconciliation need them. Proposed criterion in the Result block | url-inventory.csv header, OBSERVED | AC-006, cutover |

## 15. Questions for the owner (proposed, U- ids assigned by the decision-log writer)

- **Q-D1. May the already-public WordPress content go onto staging?** Recommendation: yes, the public subset only (section 8). Blocks the staging rehearsal of the import and the redirect and visual checks.
- **Q-D2. Confirm the data classes in section 10**, especially that review comments and the outbox payload are personal. Recommendation: accept them as listed. Blocks nothing now; F-084 depends on it.
- **Q-D3. Historical form entries in the export**: not imported, and kept or deleted with the WordPress archive per U-004 and U-013. Recommendation: do not import. Blocks nothing until the export arrives.
- **Q-D4. How imported content becomes public**: the import creates items in Draft, and a publisher publishes them through the workflow in batches after the content acceptance of U-003. Recommendation: yes; it keeps R-046 true for migrated content. Blocks the final import design.

Existing questions this plan depends on: U-001 (export), U-005 (dispositions), U-011 (RTO, RPO), U-013 (retention and obligations), U-020 (alt text), U-083 (gallery consent), U-095 (testimonial consent), U-004 (archive).
