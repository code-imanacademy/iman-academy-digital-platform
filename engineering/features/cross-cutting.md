schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:30Z
status: proposed
based-on: Clarification Questions v0.1 R5; PRD 26.3; drafting finding 10 (review of 2026-09-23 (additions))
writer: eng-scope (INTENDED facet)

# Features that span milestones

F-084 | name: Personal data requests | state: Needs Decision | hold: Needs Decision (U-013)
class: Unknown or requires decision | critical: yes | journey step: none
source: Clarification R5 (asked, unanswered), PRD 26.3; drafting finding 10
1 user: enquirers now; donors, buyers, parents and guardians later; the staff role that handles requests | ASSUMED
2 problem: a person cannot ask what the Academy holds about them, or ask for it to be corrected or deleted | ASSUMED
3 value: requests handled in a recorded way, as the applicable obligations require | UNKNOWN (U-013)
4-6 trigger, workflow, result: a verified request, handled by an authorised role, with an audit event that holds no personal values | UNKNOWN until U-013
7 dependencies: needs F-022 (blocking), F-027 (blocking), U-013 (blocking, open)
  domains touched: data: touched, deletion and export of personal data | observability: none | dependency: none | delivery: none | rollout: none
  deferral type: architecturally important future requirement | revisit trigger: U-013 answered | structural: yes | a later addition would change: how personal data is located across modules | instruction to eng-architect: do not build, do not preclude (every personal field is tagged by data class, D-040 and the eng-data classes)
8 business rules: R-302 | 9 acceptance criteria: AC-183 | 10 MVP status: decided by U-013 | 11 future status: from Milestone 1 if the obligation applies to enquiries | 12 risk: an unanswered request (legal standing) | 13 uncertainty: U-013
refs: R-302, AC-183, U-013
