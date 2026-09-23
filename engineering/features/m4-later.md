schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:15Z (no later than: first committed in 9e5d77f; the exact creation time was not recorded, corrected 2026-09-23)
status: proposed
based-on: PRD v0.3 sections 4.2, 20, 23, 24.1, 31; Open Questions v0.2 PAY2, ADM9; Clarification C2, O1, O2, Q5
writer: eng-scope (INTENDED facet)

# Features: Milestone 4 and later

Capabilities the sources name as later, optional or needing a separate approval. None is built before its revisit trigger. The two structural ones shape earlier design without being built.

```
F-078 | name: Operations application SSO or handoff | state: Deferred | hold: none
class: Important future capability | critical: no | journey step: none
source: PRD 4.2 scope boundary box ("may later support SSO or a controlled handoff if separately approved"), PRD 20
1 user: staff and parents who use both systems | ASSUMED
2 problem: two sign-ins | ASSUMED
3 value: one sign-in | ASSUMED
4-6 trigger, workflow, result: UNKNOWN until a separate integration scope exists
7 dependencies: needs F-021 (blocking), F-033 (blocking), F-056 (blocking), and a separately approved integration scope (PRD 20)
  domains touched: UNKNOWN until scoped (eng-architect)
  deferral type: architecturally important future requirement | revisit trigger: the owner approves an integration scope | structural: yes | a later addition would change: the identity model (a federated identity) | instruction to eng-architect: do not build, do not preclude (standards-based sign-in, no custom tokens that block federation)
8-9 rules and criteria: none until scoped
10 MVP status: out of Version 1 | 11 future status: Milestone 4 or later | 12 risk: drift into rebuilding the operations application (R-007) | 13 uncertainty: whole scope
refs: R-007, D-006
```

```
F-079 | name: SMS and WhatsApp notifications | state: Deferred | hold: none
class: Important future capability | critical: no | journey step: none
source: PRD 23 ("SMS or WhatsApp are not required for the initial scope, but the notification architecture should not prevent future providers"); Clarification Q5 (unanswered)
7 dependencies: needs F-026 (blocking)
  domains touched: dependency: touched later, a messaging provider | others none
  deferral type: architecturally important future requirement | revisit trigger: the owner asks for a channel | structural: yes | a later addition would change: the notification channel contract | instruction to eng-architect: do not build, do not preclude (channels behind one notification interface)
10 MVP status: out of Version 1 | 11 future status: Milestone 4 | 13 uncertainty: which messages, which provider
refs: F-026
```

```
F-080 | name: Parent and student portal functions | state: Needs Decision | hold: Needs Decision (U-069)
class: Unknown or requires decision | critical: yes (children's data) | journey step: none
source: Open Questions ADM9 ("Exact functions to expose first to parents and students after admissions is delivered"); Clarification C2 ("Yes, 10+", students have Workspace accounts); PRD 4.2 excludes "Broader student and parent operational portals belonging to the independent school operations application"
7 dependencies: needs F-056 (blocking), F-057 (blocking), F-071 (blocking), U-069 (blocking, open)
  domains touched: UNKNOWN until scoped (eng-data, eng-architect)
  deferral type: architecturally important future requirement | revisit trigger: U-069 answered at Milestone 3 start | structural: yes | a later addition would change: the identity model (student accounts) and authorisation compartments | instruction to eng-architect: do not build, do not preclude
10 MVP status: out of Version 1 | 12 risk: overlap with the operations application's portals (R-007) | 13 uncertainty: U-069
refs: U-069, R-007
```

```
F-081 | name: Dedicated search engine | state: Deferred | hold: none
class: Optional or speculative | critical: no | journey step: none
source: PRD 24.1 ("Start with PostgreSQL full-text search unless content scale or relevance testing justifies a dedicated engine")
7 dependencies: needs F-029 (blocking)
  domains touched: dependency: touched later | delivery: touched later
  deferral type: temporarily deferred | revisit trigger: relevance testing shows PostgreSQL full-text search is not enough | structural: no | instruction to eng-architect: do not build yet
refs: F-029, R-089
```

```
F-082 | name: Multi-currency settlement | state: Deferred | hold: none
class: Optional or speculative | critical: yes (money) | journey step: none
source: Open Questions PAY2 recommended default ("Settlement currency can remain LKR unless there is a clear need for multi-currency settlement"); PRD 22
7 dependencies: needs F-038 (blocking), U-027 (blocking, open)
  domains touched: data: touched later | dependency: touched later
  deferral type: architecturally important future requirement | revisit trigger: the owner states a need for foreign-currency settlement | structural: yes | a later addition would change: the money model | instruction to eng-architect: do not build, do not preclude (every amount carries its currency code, R-026 and the Milestone 2 structural item E-01)
refs: F-038, U-027
```
