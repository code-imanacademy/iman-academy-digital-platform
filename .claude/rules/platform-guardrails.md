# Platform guardrails: configuration, children's data, money and scope

Why this exists. The platform stores data about children and families: identity documents, proof of income, medical and learning-support information. It also takes money for three purposes: donations, shop orders and admission fees. And the owner has fenced off a separate operations application. These rules turn the PRD's standing principles (sections 3.3, 22 and 26) into checks a change can fail.

## Configuration first

- A business value that the PRD says will change goes in the configuration service, never into code. Examples are capacity (18 per class, 36 per grade today), fees, deadlines, offer acceptance periods, freshness windows, workflow stages and transitions, role permissions, form fields and the operations-app link.
- Permissions and approvals attach to roles and workflow states, never to a named person.
- Protected core fields (identifiers, relationships, workflow state, timestamps and audit data) are never exposed as freely editable configuration.

## Children's and families' data

- Authorisation is enforced on the server for every protected record and file. Hiding a control in the interface is not access control.
- Medical and learning-support information, proof of income and guardian restrictions are separate permission compartments. Content, Trust and shop roles receive none of them by default.
- Real applicant or donor data never appears in fixtures, logs, analytics events, error reports, screenshots or prompts to a model.
- Documents are versioned and never overwritten or deleted by a new upload. Waivers, decisions, role changes and configuration changes write an audit event.
- Automation manages process and completeness only. An admissions decision is always recorded by an authorised person.

## Money paths fail closed

- Every gateway sits behind the internal payment interface. No module calls a provider directly.
- Card data is never stored or handled by the application. Use hosted or tokenised entry only.
- A payment counts as confirmed only after server-to-server verification or a signed webhook. Webhooks are idempotent. An unknown, mismatched or unverifiable state is an error that stays visible, never a silent fallback to "paid".
- Amounts are stored in the currency's minor units with an explicit currency code (LKR by default), never as floating point.
- Every donation belongs to an explicit fund, even when that fund is Unrestricted. Iman Academy and the Trust are never financially commingled until the owner confirms the legal treatment (open questions FUN1 and GOV4).

## Scope boundary

- Nothing from the separate operations application is rebuilt here: fees tracking, HR, payroll, receivables, expenses, banking or accounting. A request that drifts toward it is a scope change for `eng-scope` and the owner.
- One modular monolith. A new deployable service or a second database needs a decision record from `eng-architect` and the owner's approval.
