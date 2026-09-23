schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T10:05Z
status: snapshot (REVIEW_REPORT; the re-review after the revision is a new report that links back)
based-on: the nine delivery specs at commit 0b4182c (merged to main as 112c295); two reviewer agents, fresh contexts, independence L2

# Review of the delivery specs

Two independent reviewers, who wrote none of the specs, read them against the architecture (version 2, D-014 to D-041), the requirements, the decision log and the project rules. Nothing had been built, so this is a design review, and nothing was run.

- Reviewer A: infrastructure.md, environments.md, release-runbook.md, dependencies.md. Verdict: CHANGES REQUIRED (1 CRITICAL, 9 HIGH, 11 MEDIUM, 6 LOW).
- Reviewer B: migration-plan.md, telemetry.md, analytics.md, flags.md, test-strategy.md. Verdict: CHANGES REQUIRED (5 HIGH, 12 MEDIUM, 15 LOW).

The owner's answers of 2026-09-23 are D-043 (no Organization plan or central VPS yet; local development and a local CI), D-044 (staging data) and D-045 (a fourth, backup-only database role). Architecture revisions D-046 to D-050 settle the design findings.

The findings keep the reviewers' local keys. The route is the skill that owns the fix.

## Reviewer A: delivery and dependencies

| Key | Sev | Where | Finding | Settled by, or route |
| --- | --- | --- | --- | --- |
| RF-A1 | CRITICAL | infrastructure.md:110, :171; release-runbook.md:105; migration-plan.md:73, :484 | Backups run under the read-only role, which the data plan denies secret columns: the dump fails, or cannot restore sign-in, or reporting reads secrets | D-045; eng-devsecops, eng-data |
| RF-A2 | HIGH | infrastructure.md:165, :223, section 8 | Branch protection unavailable on the current plan (GitHub refused it); section 8 rules, CODEOWNERS, tag ruleset, environment secrets, deployment-branch policy unavailable; repository may be user-owned | D-043; eng-devsecops |
| RF-A3 | HIGH | infrastructure.md:95, :134, :142; environments.md:84, :112 | The staging deploy key is "main only" with no enforcing control; a developer-branch workflow could read it | D-043 (no staging host yet); eng-devsecops |
| RF-A4 | HIGH | infrastructure.md:158, :163 | Owner-authored pull requests on owner-only CODEOWNERS paths can never merge; sync-dev shares authorship across branches | D-043; eng-devsecops |
| RF-A5 | HIGH | environments.md:81; release-runbook.md:108; infrastructure.md:172 | The production host holds the backup credential and prunes: it can delete every backup; no append-only copy | eng-devsecops; the owner under DS-6 |
| RF-A6 | HIGH | release-runbook.md:121, :124, :214; environments.md:81 | The rehearsal cannot run (staging has no destination credential), does not prove sign-in after restore; no total-host-loss procedure | D-044; eng-devsecops, eng-data |
| RF-A7 | HIGH | environments.md:24, :56; release-runbook.md:113; infrastructure.md:176; architecture.md:202 | Production data copied to staging against R-041; Ahmed's staging access would see it | D-044; eng-devsecops |
| RF-A8 | HIGH | environments.md:74; release-runbook.md:146; infrastructure.md:108 | Emergency sign-out by rotating the auth secret is unproven and may break second factors; the fallback bypasses the audit log | D-046; eng-devsecops |
| RF-A9 | HIGH | infrastructure.md:28, :33, :37, :171 | The D-041 fail-safe cannot work with the purge in worker and the cache in web; withdrawn student images survive in versioned storage | D-047; eng-devsecops |
| RF-A10 | HIGH | infrastructure.md:187; architecture.md:160 | A per-request CSP nonce forces dynamic rendering, against static cached pages and R-050 | D-048; eng-devsecops |
| RF-A11 | MEDIUM | release-runbook.md:108; infrastructure.md:174 | Backup pruning settles a retention nobody decided (U-013) | eng-devsecops: label proposed |
| RF-A12 | MEDIUM | release-runbook.md:58; migration-plan.md:462, :47 | The pre-migration backup check is weaker than the data plan (row counts and checksums) | eng-devsecops |
| RF-A13 | MEDIUM | release-runbook.md:84 | Rollback path B loses enquiries written after the backup; the switch of web to the new database is not described | eng-devsecops, eng-data |
| RF-A14 | MEDIUM | infrastructure.md:163 | The specs ignore D-042: GitHub merges run no hooks; map conflicts on the web merge button; .githooks, .gitattributes and tools missing from CODEOWNERS | eng-devsecops |
| RF-A15 | MEDIUM | release-runbook.md:31, :47, :61, :107, :143, :145, :153, :182; infrastructure.md:56, :186 | Thresholds presented as settled with no owner source | eng-devsecops: label proposed or UNKNOWN |
| RF-A16 | MEDIUM | release-runbook.md:19, :25; infrastructure.md:88 | Not followable by a non-developer administrator: no commands, undefined terms, every step says "owner" | eng-devsecops |
| RF-A17 | MEDIUM | infrastructure.md:145, :95; release-runbook.md:63 | The weekly scan target (production digest) and the release tag have no workable mechanism | eng-devsecops |
| RF-A18 | MEDIUM | infrastructure.md:245; dependencies.md:45, :32, :67, :200 | Components accepted in effect without a D-: base images, backup binaries; DPX-4 bundles the LGPL sharp | eng-dependency |
| RF-A19 | MEDIUM | dependencies.md:21, :179, :184 | "Licence verified" not re-checkable (no URL, version or commit); DP-071 counted verified though CodeQL terms unread | eng-dependency |
| RF-A20 | MEDIUM | dependencies.md:188, :198 | Provenance of pipeline binaries and images not assessed at T3 | eng-dependency |
| RF-A21 | MEDIUM | environments.md:55, :60; release-runbook.md:132 | Every production action depends on one person; no stand-in for an S1 incident | the owner |
| RF-A22 | LOW | environments.md:82 | The registry pull credential may be personal | eng-devsecops |
| RF-A23 | LOW | release-runbook.md:14, :218 | Stale header: says the migration plan and telemetry spec are not yet written | eng-devsecops |
| RF-A24 | LOW | infrastructure.md:30; dependencies.md:156 | PostgreSQL 18 stated as settled while Payload support is UNKNOWN | eng-devsecops |
| RF-A25 | LOW | environments.md:72 | "reporting" named as a consumer of a credential but no service | eng-devsecops, eng-architect |
| RF-A26 | LOW | infrastructure.md:171; migration-plan.md:459 | Database and media backups not taken at one point in time | eng-devsecops |
| RF-A27 | LOW | infrastructure.md:223, :227, :165, :226 | Feasibility claims unverified: the education offer, CodeQL at no cost, environment secrets, start-then-stop under Compose | eng-devsecops, the owner |

## Reviewer B: data, telemetry, analytics, flags, test

| Key | Sev | Where | Finding | Settled by, or route |
| --- | --- | --- | --- | --- |
| RF-B1 | HIGH | migration-plan.md:73; infrastructure.md:110, :171; release-runbook.md:105, :117; analytics.md:137 | The backup-role conflict, wider than R-DS-2: reporting could read secrets | D-045; eng-data, eng-devsecops |
| RF-B2 | HIGH | migration-plan.md:386-390; test-strategy.md:111, :112, :138, :152 | The staging-data conflict; the production alternative would break DECIDED R-096 and AC-042 | D-044; eng-data, eng-test |
| RF-B3 | HIGH | telemetry.md:286, :290; migration-plan.md:331 | TS-015 cannot see "keep" URLs: no MG- stores the inventory or dispositions | D-050; eng-data, eng-telemetry |
| RF-B4 | HIGH | migration-plan.md:324, :483, :492 | A re-run of the import can change published content without the workflow | D-050; eng-data |
| RF-B5 | HIGH | test-strategy.md:13, :97, :154, :203-204 | Stale: cites 5 map tests where there are 7; the D-042 hooks have no test and no freshness check | eng-test |
| RF-B6 | MEDIUM | migration-plan.md:141-142, :420 | Audit events hold personal before and after values that can never be erased (F-084) | D-049; eng-data |
| RF-B7 | MEDIUM | migration-plan.md:463, :489; release-runbook.md:113, :126 | Restoring production to staging copies every personal and secret row | D-044; eng-devsecops, eng-data |
| RF-B8 | MEDIUM | telemetry.md:24, :98-100, :149, :251, :404, :563 | Ids that resolve to a person in one lookup are classed none | eng-telemetry |
| RF-B9 | MEDIUM | telemetry.md:20, :384 and eleven record lines | Label keys used outside the allow-list; the form-count limit contradicts itself | eng-telemetry |
| RF-B10 | MEDIUM | release-runbook.md:224, :232; telemetry.md:55, :86, :564 | Runbook abort criteria use numbers the telemetry spec marks UNKNOWN | eng-devsecops, eng-telemetry |
| RF-B11 | MEDIUM | test-strategy.md:133; telemetry.md:360-375 | AC-037's "refusal is itself logged" has no event or signal | eng-telemetry, eng-test |
| RF-B12 | MEDIUM | migration-plan.md:323, :303-306 | The import idempotency key collides for rows split out of one page | D-050; eng-data |
| RF-B13 | MEDIUM | migration-plan.md:313, :353; MG-009 | Imported student images without consent go to the public store, not a revocable URL | D-047; eng-data |
| RF-B14 | MEDIUM | downloads-and-forms.csv; migration-plan.md:363-372; test-strategy.md:188-199 | The Contact Form 7 form is not inventoried or reconciled | D-050; eng-data, eng-scope |
| RF-B15 | MEDIUM | migration-plan.md:72, :164, :450 | Configuration history and workflow events are not protected like the audit log | D-049; eng-data |
| RF-B16 | MEDIUM | migration-plan.md:75, :117-126, :259, :469 | No step revokes secret columns from the read-only role; the migration ledger is not SELECT-only; the grant tests miss both | D-045; eng-data, eng-test |
| RF-B17 | MEDIUM | migration-plan.md:397, :398 | Reference seeds reach production, yet every seed refuses non-local hosts | eng-data |
| RF-B18 to RF-B32 | LOW | as the reviewer listed | Trust public held twice (site column and FL-001); cutover option labelled wrongly; FL-003 fallback against policy; 308 against AC-042's 301; audit "from where" wording; device_class values differ; "cookieless" misattributed to D-039; unsupported claim about matching events; redirect.created_by class; PostgreSQL version; WordPress users read for authors; trust-home row needs a disposition; GraphQL missing from the R-042 sweep; the live-site baseline exception not stated; two failures in architecture section 10 without a signal | the routed skill per finding |

## Clean, per both reviewers

Secrets are named by location only; every production step is an owner A3 action; every header of architecture section 9 has a row; copyleft cases go to the owner. The site dimension, the D-036 scope dimensions, the D-035 file references, the redirect table, the export kept outside the repository, sanitisation and the N of M reconciliation are right. Every alert threshold in telemetry.md is sourced or UNKNOWN; no analytics event carries a personal field; 56 of 56 Version 1 criteria are mapped to tests, and every never-event has a test that fails when its protection is removed.
