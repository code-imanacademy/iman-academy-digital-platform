schema: 1
version: 2
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:55Z
revised: 2026-09-23T10:09Z
status: proposed
based-on: scope.md@2 (sections 6, 13, 24), architecture.md@2 (sections 7, 8, 12, 13), decisions-architecture.md (D-017, D-020, D-023, D-027, D-028, D-039, D-047, D-050, proposed), decisions.md (D-043, D-044), reports/review-delivery-2026-09-23.md, requirements/m0-m1.md@1 (R-096, R-097, AC-042, AC-048 to AC-051), features/m1-platform-and-cutover.md (F-034, F-036, F-037), open-questions/m0-m1.md@1 (U-002, U-003, U-005, U-014, U-021, U-022, U-094), migration/url-inventory.csv (row trust-home), analytics.md@2, telemetry.md@2, migration-plan.md@2
writer: eng-feedback

# Feature flag registry (FEATURE_FLAG_REGISTRY)

The flags the platform may use in Milestone 1, the policy every flag follows, and two release questions for the owner: whether the cutover (F-036) and the Trust launch (F-037) should be staged. No flag exists yet and none is switched on. Every field the owner must supply is UNKNOWN with its question, and a record with an UNKNOWN owner, fallback or date cannot be approved. The fallbacks written below are proposals: the owner decides every value that changes exposure, the fallback included.

## Changes in version 2

Revision after the L2 review of 2026-09-23 (reports/review-delivery-2026-09-23.md). One line per finding this file addresses.

- RF-B18: this file owns "Trust site public": FL-001 is the one place it is held. The `site` table's public column is removed (migration-plan.md MG-002), and analytics.md and telemetry.md refer here. FL-001, section 2.
- RF-B19: the cutover options are relabelled: option 2 is a production rehearsal under a private hostname, not a "dark launch" in the flag sense, and its approval is no longer pinned on migration-plan.md Q-D1, which was about staging and is now answered by D-044. Section 3.
- RF-B20: FL-003's fallback no longer uses "the last value read", which broke policy rule 4; rule 4 now says each flag's fallback is its declared safe state and never a cached or last-read value, and FL-003's safe state is OFF. Sections 1 and 2.
- RF-B29: the `trust-home` inventory row gets a proposed disposition (retire as a WordPress URL; the Trust site is new content released by FL-001), so TS-015 does not alert on a dark Trust host. FL-001; new question Q-F8.
- D-043: no staging or production host exists yet; "staging" in this file means the E1 host once a central VPS exists, and until then a flag is tested only in E0.

## 1. Flag policy

1. **Where flags live.** In the configuration service (D-020): a flag is a typed configuration key, changed by an authorised role without a deployment, with its change audited (R-048). No separate flag service or vendor is proposed. | recommendation, consistent with D-020
2. **When a flag is used.** Only for one of three reasons: to keep a built capability dark until the owner releases it (release flag); to turn off a dependency or a feature fast when it misbehaves (kill switch or operational flag); or an experiment the owner approves. A permanent difference in behaviour (a role's permission, a site setting) is ordinary configuration or application logic, never a flag.
3. **Who owns a flag.** A role, named by the owner for each flag. The owner of the flag decides when it changes; the system administrator carries out the change. Every change is audited.
4. **Safe fallback.** Each flag declares its safe state, and when its value cannot be read the platform behaves as if the flag were in that state. The fallback never depends on a cached or last-read value, because a stale value is exactly what cannot be trusted when evaluation fails. The safe state is the one that exposes nothing unverified: dark for a release flag; for a kill switch or operational flag, whichever state closes the risky path the flag exists to control. A flag's default (its value before anyone sets it) may differ from its safe state; the record states both. Each safe state is the owner's to accept.
5. **Retirement.** A release flag is removed within 90 days of the capability being fully released (the default limit; the owner may change it). A kill switch or operational flag has a review-by date at most 12 months ahead. Each flag has an open debt item in the decision log naming its date (added when the owner approves the record).
6. **Limits.** At most 2 flags interact on one code path; no flag is checked inside another flag's branch.
7. **Every flag state is tested:** ON, OFF and evaluation failure (test-strategy.md section 7), before any environment turns it on.
8. **Changing a flag in staging or production is an A3 step** for each occasion, with a read-back of the value after the change.
9. **The audience is small and its size unknown** (U-014). Below about 100 active users in the affected group, a release goes to a named group, not a percentage, and no experiment claim is made. Staff-facing features have fewer than 100 users, so any staged staff release is by named staff.

## 2. The FL- records

Four flags are proposed, which is below the five at which a record may be one line; each is still written in full because two of them decide public releases.

```
FL-001   key: sites.trust.public   kind: release
status:          proposed
purpose:         keep the Trust site (trust.iman.academy) dark while its capability is built and tested in Milestone 1, until the owner releases it (U-052)
single owner:    this flag is the one place that says whether the Trust site is public (review RF-B18). The `site` table has no public column (migration-plan.md MG-002); analytics.md, telemetry.md (TS-001's trust_home target) and every sitemap, probe and route read this key
owner:           UNKNOWN (Q-F4)
refs:            F-037, R-097, AC-050, AC-051, D-023, U-051, U-052
default:         OFF: requests on the Trust hostname get a not-found answer and no Trust page is in any sitemap; staff can still build and preview Trust content
safe fallback:   OFF (proposed), because a failure to read the flag must never publish a site whose legal and financial separation is undecided (U-051)
inventory row:   url-inventory.csv row `trust-home` (https://trust.iman.academy/) has no disposition; the host does not resolve today and has never served WordPress content (audit, OBSERVED). Proposed disposition, for the owner under U-005 (review RF-B29): retire as a WordPress URL, because there is nothing to keep, and the Trust site's home is new content released by this flag, not a migrated URL. Consequence: TS-015 does not treat a not-found answer on the Trust host as a never-event while this flag is OFF, and AC-042's keep check does not include it. If the owner prefers keep, the row must wait for this flag to be ON before AC-042 can pass
service:         configuration service (D-020) | E0 now; E1 once a staging host exists (D-043); E3 only at release
states tested:   none yet (AC-050 in E1 needs ON on staging)
interacts with:  none; the DNS record for the Trust hostname is the owner's act and a second, independent gate
population:      every visitor to trust.iman.academy once ON
stages:          UNKNOWN (Q-F5): whether the release is one step or first to named reviewers on staging then public
success:         UNKNOWN (owner)
abort:           switch OFF (the page answers not found again); the metric and threshold that would trigger it are UNKNOWN (owner)
monitoring:      TS-001 (add the Trust home to the probes), TS-003, TS-015
window:          not set
intended state:  OFF in every environment except staging for testing
observed state:  none (nothing deployed)
retire-by:       UNKNOWN: 90 days after the public release, date set by the owner at release
debt:            to be opened on approval
history:         none
```

```
FL-002   key: analytics.collection.enabled   kind: kill-switch
status:          proposed; exists only if U-022 enables analytics
purpose:         turn all analytics collection off at once, for example if a personal field is found in an event or the adviser's view changes (R-028, U-013)
owner:           UNKNOWN (Q-F1 in analytics.md)
refs:            F-034, R-028, R-094, AC-046, analytics.md
default:         OFF until the owner enables analytics
safe fallback:   OFF (proposed): no event is sent when the flag cannot be read
service:         configuration service | E0, E1; E3 when enabled
states tested:   none yet
interacts with:  none
population:      every public visitor
stages:          not a staged release: on or off
success, abort:  abort when any event fails the privacy test (AC-046) or the owner says so; no numeric threshold
monitoring:      the collector's rejected-event count (analytics.md section 1)
review-by:       12 months after first enabled, at most
debt:            to be opened on approval
```

```
FL-003   key: identity.google_sign_in.enabled   kind: operational
status:          proposed
purpose:         disable Google sign-in for staff if the provider or its configuration fails or is compromised; the architecture names this as the exit path (architecture section 7, D-017); platform-account sign-in keeps working
owner:           UNKNOWN (Q-F4); recommended: the system administrator
refs:            F-021, R-081, D-017, D-034, U-073
default:         ON once U-073 authorises Google sign-in; OFF before that
safe state and fallback: OFF (proposed): when the flag cannot be read, Google sign-in is closed, so no unverified provider path is open; staff with platform accounts can still sign in. Version 1 used "the last value read", which policy rule 4 does not allow (review RF-B20). The cost: while the configuration cannot be read, staff who have only Google sign-in cannot sign in; since the configuration lives in the one database, that is a moment when sign-in of any kind is failing anyway (INFERRED)
service:         configuration service
states tested:   none yet
interacts with:  none
population:      staff with Google Workspace accounts
review-by:       12 months after first enabled, at most
debt:            to be opened on approval
```

```
FL-004   key: site.maintenance_notice   kind: operational
status:          proposed; only if the owner wants it (Q-F6)
purpose:         show a site-wide notice (for example "enquiries are temporarily by phone") during an incident or emergency maintenance, without a deployment (R-299)
owner:           UNKNOWN (Q-F6)
refs:            R-299, R-050, telemetry.md TS-004 and TS-018 runbooks
default:         OFF
safe fallback:   OFF (proposed)
service:         configuration service
review-by:       12 months, at most
note:            the banner itself already exists as a site setting (R-069); this record exists only if the owner wants it switchable by the incident responder without the publishing workflow. Otherwise it is not a flag and is dropped
```

## 3. Release questions: should the cutover and the Trust launch be staged?

Release intent for these two is not stated anywhere in the scope, so each is a question. Neither is decided here.

### Cutover (F-036)

What is fixed: the owner switches DNS; WordPress stays the rollback until the owner retires it; every check passes on staging first (R-096, DECIDED). A percentage rollout of a DNS switch needs a proxy that can split traffic, which does not exist (U-094 undecided) and would be eng-devsecops's traffic routing, not a flag.

The honest options:

1. **One switch, with WordPress as the rollback (the sequence F-036 describes).** The new platform is accepted on staging, the owner lowers the DNS time-to-live a few days before (U-002), freezes content, the final import runs, the owner switches DNS, and the one-hour URL check runs (AC-049). If it fails, the owner switches back. Simple; everyone sees the new site at once.
2. **A production rehearsal under a private hostname, then the switch (recommended).** Version 1 called this a dark launch; it is not one in the flag sense, because no flag hides anything and no visitor reaches it (review RF-B19). Before DNS moves, the production deployment runs on the production host under a private hostname, not indexed, reachable by the owner and the content representative (U-003), with the real imported content. The redirect test, the visual acceptance and the performance check run against production itself; then the DNS switch as in option 1. It finds production-only problems (host, media store, certificate, email) before any visitor does, without splitting traffic. It needs the owner to approve the imported content on production before the switch: an owner act at the content acceptance of U-003, published through the workflow as every imported item is (D-050). Version 1 pointed this at migration-plan.md Q-D1, which was about staging and is now answered by D-044. It also needs a production host, which does not exist yet (D-043).
3. **A path-by-path move behind a proxy.** Some sections served by the new platform while WordPress serves the rest. Only possible with a proxy (U-094); two systems live at once, the redirect map changes twice, and the content freeze gets longer. Not recommended for a site of 115 URLs.

Question Q-F7 for the owner: option 2, option 1 or option 3. Cutover dates must also avoid the peak periods of U-021.

### Trust launch (F-037)

The capability is built in Milestone 1 (D-023); the public launch is the owner's (U-052), and money is not commingled until U-051 and U-032 are settled. The recommendation (features.md F-037) is capability in Milestone 1, public launch in Milestone 2. FL-001 keeps it dark until then.

Question Q-F5 for the owner: when Trust goes public, in one step, or first to named Trust staff and reviewers on staging (once a staging host exists, D-043) and then publicly? Recommendation: build and test with FL-001 ON on staging only; go public in one step when U-051 and U-052 are answered, because the Trust audience is small and a partial public release gives no useful evidence.

## 4. Questions for the owner (proposed, U- ids assigned by the decision-log writer)

- **Q-F4. Who owns FL-001 and FL-003?** Recommendation: the system administrator for both, with the owner deciding when FL-001 turns on.
- **Q-F5. How the Trust site goes public** (above). Recommendation: one step, after U-051 and U-052.
- **Q-F6. Do you want a switchable site notice for incidents (FL-004)?** Recommendation: yes, so a responder can tell visitors how to reach the Academy without waiting for a review.
- **Q-F7. How the cutover is released** (above). Recommendation: a production rehearsal under a private hostname on the production host, then the DNS switch.
- **Q-F8. The `trust-home` inventory row** (FL-001). Recommendation: disposition retire as a WordPress URL; the Trust site's home arrives as new content when FL-001 is ON. Part of U-005.

## 5. Findings

None raised against a flag; no flag exists yet.

## 6. Retired

None.
