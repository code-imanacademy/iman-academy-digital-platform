schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:55Z
status: proposed
based-on: scope.md@2 (sections 6, 13, 24), architecture.md@2 (sections 7, 8, 12, 13), decisions-architecture.md (D-017, D-020, D-023, D-027, D-028, D-039, proposed), requirements/m0-m1.md@1 (R-096, R-097, AC-048 to AC-051), features/m1-platform-and-cutover.md (F-034, F-036, F-037), open-questions/m0-m1.md@1 (U-002, U-003, U-014, U-021, U-022, U-094), analytics.md@1, telemetry.md@1
writer: eng-feedback

# Feature flag registry (FEATURE_FLAG_REGISTRY)

The flags the platform may use in Milestone 1, the policy every flag follows, and two release questions for the owner: whether the cutover (F-036) and the Trust launch (F-037) should be staged. No flag exists yet and none is switched on. Every field the owner must supply is UNKNOWN with its question, and a record with an UNKNOWN owner, fallback or date cannot be approved.

## 1. Flag policy

1. **Where flags live.** In the configuration service (D-020): a flag is a typed configuration key, changed by an authorised role without a deployment, with its change audited (R-048). No separate flag service or vendor is proposed. | recommendation, consistent with D-020
2. **When a flag is used.** Only for one of three reasons: to keep a built capability dark until the owner releases it (release flag); to turn off a dependency or a feature fast when it misbehaves (kill switch or operational flag); or an experiment the owner approves. A permanent difference in behaviour (a role's permission, a site setting) is ordinary configuration or application logic, never a flag.
3. **Who owns a flag.** A role, named by the owner for each flag. The owner of the flag decides when it changes; the system administrator carries out the change. Every change is audited.
4. **Safe fallback.** Each flag states what happens if its value cannot be read. The rule for Milestone 1: when evaluation fails, the platform behaves as if the flag were at its default, and every default is the safe state (dark for a release flag, on for a kill-switched capability that is normally on).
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
owner:           UNKNOWN (Q-F4)
refs:            F-037, R-097, AC-050, AC-051, D-023, U-051, U-052
default:         OFF: requests on the Trust hostname get a not-found answer and no Trust page is in any sitemap; staff can still build and preview Trust content
safe fallback:   OFF, because a failure to read the flag must never publish a site whose legal and financial separation is undecided (U-051)
service:         configuration service (D-020) | E0, E1 now; E3 only at release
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
safe fallback:   OFF: no event is sent when the flag cannot be read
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
safe fallback:   the last value read; if none, OFF, so no unverified provider path is open (staff with platform accounts can still sign in)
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
safe fallback:   OFF
service:         configuration service
review-by:       12 months, at most
note:            the banner itself already exists as a site setting (R-069); this record exists only if the owner wants it switchable by the incident responder without the publishing workflow. Otherwise it is not a flag and is dropped
```

## 3. Release questions: should the cutover and the Trust launch be staged?

Release intent for these two is not stated anywhere in the scope, so each is a question. Neither is decided here.

### Cutover (F-036)

What is fixed: the owner switches DNS; WordPress stays the rollback until the owner retires it; every check passes on staging first (R-096, DECIDED). A percentage rollout of a DNS switch needs a proxy that can split traffic, which does not exist (U-094 undecided) and would be eng-devsecops's traffic routing, not a flag.

The honest options:

1. **One switch, with WordPress as the rollback (the current plan).** The new platform is accepted on staging, the owner lowers the DNS time-to-live a few days before (U-002), freezes content, the final import runs, the owner switches DNS, and the one-hour URL check runs (AC-049). If it fails, the owner switches back. Simple; everyone sees the new site at once.
2. **A dark launch first, then the switch (recommended).** Before DNS moves, the production deployment runs on the production host under a private hostname, not indexed, reachable by the owner and the content representative (U-003), with the real imported content. The redirect test, the visual acceptance and the performance check run against production itself; then the DNS switch as in option 1. It finds production-only problems (host, media store, certificate, email) before any visitor does, without splitting traffic. It needs the owner to approve content on production before the switch (see migration-plan.md question Q-D1).
3. **A path-by-path move behind a proxy.** Some sections served by the new platform while WordPress serves the rest. Only possible with a proxy (U-094); two systems live at once, the redirect map changes twice, and the content freeze gets longer. Not recommended for a site of 115 URLs.

Question Q-F7 for the owner: option 2, option 1 or option 3. Cutover dates must also avoid the peak periods of U-021.

### Trust launch (F-037)

The capability is built in Milestone 1 (D-023); the public launch is the owner's (U-052), and money is not commingled until U-051 and U-032 are settled. The recommendation (features.md F-037) is capability in Milestone 1, public launch in Milestone 2. FL-001 keeps it dark until then.

Question Q-F5 for the owner: when Trust goes public, in one step, or first to named Trust staff and reviewers on staging and then publicly? Recommendation: build and test with FL-001 ON on staging only; go public in one step when U-051 and U-052 are answered, because the Trust audience is small and a partial public release gives no useful evidence.

## 4. Questions for the owner (proposed, U- ids assigned by the decision-log writer)

- **Q-F4. Who owns FL-001 and FL-003?** Recommendation: the system administrator for both, with the owner deciding when FL-001 turns on.
- **Q-F5. How the Trust site goes public** (above). Recommendation: one step, after U-051 and U-052.
- **Q-F6. Do you want a switchable site notice for incidents (FL-004)?** Recommendation: yes, so a responder can tell visitors how to reach the Academy without waiting for a review.
- **Q-F7. How the cutover is released** (above). Recommendation: a dark launch on the production host, then the DNS switch.

## 5. Findings

None raised against a flag; no flag exists yet.

## 6. Retired

None.
