schema: 1
version: 1
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:54Z
status: proposed
based-on: architecture.md@2 (section 3 technology table, section 9), decisions-architecture.md (D-014, D-017, D-023, D-026, D-030, D-032, D-039, proposed), decisions.md (D-002), open-questions/m0-m1.md@1 (U-009, U-019, U-094), ux/tokens-proposed.md, reports/audit-2026-09-23.md section 6, infrastructure.md@1 (this run); public package registry records and project licence files read 2026-09-23
writer: eng-dependency

# Dependency inventory (DEPENDENCY_INVENTORY)

```
DEPENDENCY_INVENTORY
schema: 1 | version: 1 | status: proposed, anchor 7fbd018, 2026-09-23
lockfile root: none yet (F-002 creates package.json and pnpm-lock.yaml at the repository root)
transitive packages: UNKNOWN until the first lockfile exists
```

This is the pre-Develop touch point: every component the architecture names, and the options the open questions name, recorded as a proposed DP- entry before any code uses it. Nothing is installed, and no manifest or lockfile exists. Each entry is `proposed`; none is accepted. Acceptance of a new runtime dependency needs an owner D- at every tier, naming its DP- ids.

How each licence was checked (all on 2026-09-23): for npm packages, the `license` field of the latest version in the public npm registry record, plus the project's own licence file for Payload, Better Auth, Lucide, Node.js, PostgreSQL, restic, rclone, Caddy and the gitleaks action; for tools and services hosted as source repositories, the licence the repository declares. Only public package and repository names were sent; no project content. A licence that could not be read from an official source this session is UNKNOWN, and the entry is marked blocking.

Maintenance signals are OBSERVED from the same records on 2026-09-23: the latest version and its release date, how many accounts may publish the package, and whether the latest release carries a registry provenance attestation. The versions below are what the registry showed that day, not pins.

## Policy

The owner has named no licence rule. The licence policy below is therefore proposed: it holds nothing as allowed until the owner accepts it (proposed decision DPX-1). No entry here asserts licence compliance.

| Item | Value | Source |
| --- | --- | --- |
| Licence families proposed as acceptable without a per-case decision | MIT, MIT-0, ISC, BSD-2-Clause, BSD-3-Clause, 0BSD, Apache-2.0, PostgreSQL; for fonts OFL-1.1; for icon artwork CC-BY-4.0 with its attribution kept | proposed (DPX-1); the owner has named no rule |
| Families proposed to need an owner D- each time | weak copyleft: MPL-2.0, LGPL (including a native library linked by a package, such as libvips inside sharp), EPL | proposed (DPX-1) |
| Families proposed to be refused unless the owner decides after advice | strong copyleft (GPL) in shipped code; network copyleft (AGPL) in anything the platform runs for visitors; source-available or restricted licences (SSPL, BUSL, non-commercial terms); proprietary end-user licence agreements; commercial licences the Academy has not shown it holds; no licence found | proposed (DPX-1) |
| Registries and sources allowed | the public npm registry for packages; official images from the Docker official-images library; GitHub releases of the named tool projects, verified by published checksum; no git, tarball or URL package sources | proposed; a new source is an A3 step |
| Package manager | pnpm (DP-031), version pinned in the manifest's `packageManager` field | proposed |
| Pin rule | packages: exact version plus the integrity hash in `pnpm-lock.yaml`; no ranges in the manifest for runtime dependencies; container images: digest; pipeline actions: full commit SHA; downloaded binaries (gitleaks, Trivy, syft, restic): version plus published SHA-256 checksum | this skill (supply-chain checklists, section 7) |
| Lockfile rule | one lockfile, `pnpm-lock.yaml`, changed only by pnpm after a named manifest change; CI installs with `--frozen-lockfile`; never hand-edited or hand-merged; regenerated once after integration; every lockfile diff read for a changed registry host, a changed hash without a version change, a new git or URL source, and a package no manifest change explains | this skill |
| Install scripts | off by default (pnpm's allow-list of packages permitted to run build scripts); each package that needs one is listed with its script read, and allowed by an owner D- | this skill |
| Cooldown | a version is adopted only when it is at least 7 days old; the exception is a fix for a known-exploited vulnerability in a reachable production dependency, with the owner's D- | SKILL.md default |
| Update cadence | weekly update pull requests, grouped (framework, Payload family, test tools, lint tools, actions, base images), through GitHub's own dependency update service configured by eng-devsecops; security updates as soon as an advisory lands; one group per pull request; a major upgrade needs an owner D- | architecture section 12 ("weekly by pull request"); grouping proposed |
| Advisory handling | scanned in CI on every pull request and weekly (infrastructure.md section 7, stages 9 and 12); severity set by the harm test on this platform's exposure, scanner label kept beside it; at T3 an unaccepted CRITICAL or HIGH blocks the merge and the release; an exception is an owner D- with the advisory id, exposure and a revisit date 90 days out | risk-and-gates limits table; T3 |
| Scanner | Trivy (DP-061) with its local advisory database; the database date recorded on every run; `pnpm audit` as a second opinion sends only public package names and versions | proposed |
| SBOM | CycloneDX JSON, generated per release from the image and the lockfile with syft (DP-063), cited as `path@digest` in the release record; required at release at T3 | this skill, T3 |
| Unmaintained | archived, or 24 months without a release; entering or staying needs an owner D- | risk-and-gates limits table |
| Approval needed (D-) | a new runtime dependency; any exception; a breaking major upgrade; a base image change | this skill |
| Provenance at T3 | name and publisher, release history and install scripts read at add time, plus a verified signature or registry attestation; where none exists, an owner D- naming the shortfall (DPX-2) | supply-chain checklists, section 6 |

## DP- entries

Columns: the DP- id and key; purpose and need; scope; licence as published; whether that licence was verified this session; maintenance and provenance signals; status. "Latest" is the registry's latest version on 2026-09-23, not a pin. "Attested" means the latest release carries a registry provenance attestation; "not attested" means none was shown.

### Application framework and CMS (D-002, D-014, D-016, D-023, D-030)

| DP- id and key | Purpose and need | Scope | Licence as published | Verified | Maintenance and provenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-001 npm:next | the application framework (D-002, DECIDED stack) | production | MIT | yes | latest 16.3.6, released 2026-09-22 (inside the 7-day cooldown on the day read); 4 publishers; attested. Payload's adapter accepts `>=16.3.3 <17.0.0` (OBSERVED peer range), so a 16.3 release older than 7 days fits | proposed |
| DP-002 npm:react | the UI library (D-002) | production | MIT | yes | latest 19.3.0, 2026-09-09; 2 publishers; attested | proposed |
| DP-003 npm:react-dom | React's renderer (D-002) | production | MIT | yes | latest 19.3.0, 2026-09-09; 2 publishers; attested | proposed |
| DP-004 npm:typescript | the language (D-002) | development | Apache-2.0 | yes | latest 7.0.2, 2026-07-08; 7 publishers; not attested. Compatibility of the 7.x compiler with Next.js and Payload type generation is UNKNOWN: F-002 pins the version the Payload project template uses | proposed |
| DP-005 npm:payload | the CMS core (D-002, D-016) | production | MIT | yes (registry and licence file) | latest 3.90.1, 2026-09-18 (inside the cooldown on the day read); 11 publishers; not attested. The architecture verified capabilities against 3.85.0 | proposed |
| DP-006 npm:@payloadcms/next | Payload's Next.js integration (admin panel and routes) | production | MIT | yes | latest 3.90.1, 2026-09-18; same publishers as Payload; not attested; must match the Payload version exactly (OBSERVED peer `payload: 3.90.1`) | proposed |
| DP-007 npm:@payloadcms/db-postgres | Payload's PostgreSQL adapter and migrations (D-016, D-003) | production | MIT | yes | latest 3.90.1, 2026-09-18; not attested; brings drizzle-orm (Apache-2.0) and pg (MIT) transitively | proposed |
| DP-008 npm:@payloadcms/richtext-lexical | rich text stored as structured data, rendered by components, never raw HTML (architecture section 9; AC-014, AC-044) | production | MIT | yes | latest 3.90.1, 2026-09-18; not attested | proposed |
| DP-009 npm:@payloadcms/plugin-multi-tenant | sites as tenants selected by hostname (D-023; A-042) | production | MIT | yes | latest 3.90.1, 2026-09-18; first published 2025-01-09; not attested | proposed |
| DP-010 npm:@payloadcms/plugin-form-builder | form definitions store, if slice S4 confirms it (D-030, A-041) | production | MIT | yes | latest 3.90.1, 2026-09-18; not attested | proposed, conditional on A-041 |
| DP-011 npm:graphql | a required peer of Payload even with GraphQL disabled (architecture section 6) | production | MIT | yes | latest 17.0.2, 2026-07-03; attested. Payload declares `^16.8.1` (OBSERVED), so the pin is a 16.x release, not 17 | proposed |
| DP-012 npm:sharp | image resizing and re-encoding of uploads (architecture section 9: image re-encoding) | production | Apache-2.0; its prebuilt native library `@img/sharp-libvips-*` is LGPL-3.0-or-later | yes (both read) | latest 0.35.4, 2026-08-26; 1 publisher; attested; no install script in the latest release | proposed; the LGPL native library needs an owner D- under the proposed policy |

### Identity (D-017, D-034)

| DP- id and key | Purpose and need | Scope | Licence as published | Verified | Maintenance and provenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-013 npm:better-auth | sign-in, sessions, TOTP second factor, Google sign-in with the hosted-domain check, email one-time codes (D-017, D-034) | production | MIT | yes (registry and licence file) | latest 1.7.5, 2026-09-14; 1 publisher account (a concentration signal to watch); attested. The architecture verified 1.6.23. Peer ranges accept Next 16, React 19 and drizzle-orm 0.45 (OBSERVED) | proposed; security-critical, T3 provenance reached by attestation |

### Interface and forms (D-002)

| DP- id and key | Purpose and need | Scope | Licence as published | Verified | Maintenance and provenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-014 npm:tailwindcss | styling with Academy tokens (D-002) | development (build) | MIT | yes | latest 4.3.3, 2026-07-16; 3 publishers; attested | proposed |
| DP-015 npm:@tailwindcss/postcss | Tailwind's build integration | development (build) | MIT | yes | latest 4.3.3, 2026-07-16; attested | proposed |
| DP-016 shadcn/ui, copied source (npm:shadcn as the copying tool) | component source copied into the repository and owned by the project (D-002); the tool is run only as a pinned development dependency, never through an unpinned one-off runner | vendored source; development (tool) | MIT (the `shadcn` package; the copied components come from the same MIT-licensed project) | yes | tool latest 4.21.0, 2026-09-04; 2 publishers; attested. Copied files are recorded with the tool version they came from | proposed |
| DP-017 npm:radix-ui | accessible primitives the shadcn components import | production | MIT | yes | latest 1.6.7, 2026-07-24; attested | proposed |
| DP-018 npm:class-variance-authority | component variants in the shadcn components | production | Apache-2.0 | yes | latest 0.7.1, 2024-11-26 (22 months without a release on the day read, near the 24-month unmaintained limit); 1 publisher; not attested | proposed; maintenance watch, revisit at each milestone |
| DP-019 npm:clsx | class-name joining in the shadcn components | production | MIT | yes | latest 2.1.1, 2024-04-23 (29 months without a release: over the 24-month limit); 1 publisher; not attested. A tiny, finished utility; the need test may prefer a few lines of project code | proposed; unmaintained by the limit, so it needs an owner D- to enter, or replacement by project code |
| DP-020 npm:tailwind-merge | merging Tailwind classes in the shadcn components | production | MIT | yes | latest 3.7.0, 2026-09-12; attested | proposed |
| DP-021 npm:react-hook-form | forms (D-002) | production | MIT | yes | latest 7.88.0, 2026-09-11; 1 publisher; not attested | proposed |
| DP-022 npm:zod | validation in the browser and on the server, configuration schemas (D-002, D-020) | production | MIT | yes | latest 4.6.5, 2026-09-13; attested | proposed |
| DP-023 npm:@hookform/resolvers | connects Zod to React Hook Form | production | MIT | yes | latest 5.9.1, 2026-08-17; 3 publishers; not attested | proposed |

### Testing (D-032) and code quality (D-014)

| DP- id and key | Purpose and need | Scope | Licence as published | Verified | Maintenance and provenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-024 npm:vitest | the unit and integration runner for TypeScript (D-032) | development | MIT | yes | latest 5.0.1, 2026-09-15; 5 publishers; attested | proposed |
| DP-025 npm:@playwright/test | end-to-end browser runner, and the screenshot comparison against `engineering/ux/baseline/` (R-300, AC-189) with no extra package | development | Apache-2.0 | yes | latest 1.63.0, 2026-09-04; 5 publishers; attested; downloads browser binaries at install, which CI caches by version | proposed |
| DP-026 npm:@axe-core/playwright | automated accessibility scan in the end-to-end runs (R-023, D-032); brings `axe-core` (MPL-2.0) | development | MPL-2.0 (both packages) | yes | latest 4.13.0, 2026-08-11; 5 publishers; attested | proposed; MPL-2.0 needs an owner D- under the proposed policy. Used only in tests, never shipped |
| DP-027 npm:@testcontainers/postgresql | real PostgreSQL in containers for integration tests (D-032); brings `testcontainers` (MIT) | development | MIT | yes | latest 12.1.0, 2026-08-04; 1 publisher; not attested | proposed |
| DP-028 npm:eslint | linting | development | MIT | yes | latest 10.11.0, 2026-09-18; not attested | proposed |
| DP-029 npm:eslint-plugin-boundaries | the module import-boundary rule of D-014 | development | MIT | yes | latest 7.2.0, 2026-08-09; 1 publisher; not attested | proposed |
| DP-030 npm:prettier | formatting | development | MIT | yes | latest 3.9.9, released 2026-09-23 (inside the cooldown); 11 publishers; not attested | proposed |
| DP-031 npm:pnpm | the package manager | build tool | MIT | yes | latest 12.5.1, 2026-09-18; attested; its own package runs preinstall and postinstall scripts, so CI installs it through the pinned setup action (DP-066), not through a global npm install | proposed |

### Email delivery (U-009; D-025)

The owner has not chosen between the Academy's Google Workspace relay and a transactional service (U-009). Both options use Payload's email adapter interface behind the `notify` channel adapter.

| DP- id and key | Purpose and need | Scope | Licence as published | Verified | Maintenance and provenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-032 npm:@payloadcms/email-nodemailer | Payload's SMTP adapter: fits the Workspace relay or any SMTP service | production | MIT | yes | latest 3.90.1, 2026-09-18; not attested | proposed, option for U-009 |
| DP-033 npm:nodemailer | the SMTP client under DP-032 | production | MIT-0 | yes | latest 10.0.10, 2026-09-14; 1 publisher; attested | proposed, option for U-009 |
| DP-034 npm:@payloadcms/email-resend | Payload's adapter for one transactional email service's HTTP interface, with no extra client package | production | MIT | yes | latest 3.90.1, 2026-09-18; not attested | proposed, option for U-009; the service's own terms are the owner's to read when chosen |

### Analytics (D-039; U-022)

Option 1 of D-039, first-party event tables in the one database, needs no third-party component and has no entry. Option 2, a self-hosted analytics service beside the application, has these candidates. Either would be a second deployable, which the platform guardrails allow only by a decision record and the owner's approval.

| DP- id and key | Purpose and need | Scope | Licence as published | Verified | Maintenance and provenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-035 service:umami (self-hosted) | D-039 option 2 | production (a separate service) | MIT | yes (repository) | latest release v3.4.0, 2026-09-17; not archived; active | proposed, only if the owner chooses option 2 |
| DP-036 service:plausible community edition (self-hosted) | D-039 option 2 | production (a separate service) | AGPL-3.0 | yes (repository) | latest release v3.2.1, 2026-05-15; not archived | proposed for information; network copyleft, refused under the proposed policy unless the owner decides after advice |

### Bot check on public forms (U-094; D-030)

Every hosted option below sends visitors' IP addresses to its provider, so the owner chooses (U-094), with the adviser on the data aspect (U-013). The self-hosted option sends nothing to a third party.

| DP- id and key | Purpose and need | Scope | Licence as published | Verified | Maintenance and provenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-037 npm:altcha | self-hosted proof-of-work challenge widget; no third party receives visitor data | production (browser) | MIT | yes | latest 3.2.3, released 2026-09-20 (inside the cooldown); 1 publisher; attested | proposed, recommended option for U-094 on privacy grounds |
| DP-038 npm:altcha-lib | server-side challenge creation and verification for DP-037 | production | MIT | yes | latest 2.5.0, 2026-09-10; 1 publisher; attested | proposed, with DP-037 |
| DP-039 service:Cloudflare Turnstile (with npm:@marsidev/react-turnstile as a wrapper) | hosted invisible challenge | production (browser script loaded from the provider) | service terms: UNKNOWN (not read this session); the wrapper is MIT and published by an individual, not by the provider | no | wrapper latest 1.6.1, 2026-08-26; attested | proposed, **blocking** if chosen: service terms unverified; the wrapper's publisher is not the provider |
| DP-040 service:hCaptcha (with npm:@hcaptcha/react-hcaptcha) | hosted challenge | production (browser script loaded from the provider) | service terms: UNKNOWN (not read this session); the wrapper is MIT | no | wrapper latest 2.2.0, 2026-08-25; 3 publishers; attested | proposed, **blocking** if chosen: service terms unverified |

### Fonts and icons (U-019; ux/tokens-proposed.md)

Fonts are self-hosted from pinned packages so the build fetches nothing and no font service receives visitors' addresses (today's site loads fonts from a Google font service, audit section 6).

| DP- id and key | Purpose and need | Scope | Licence as published | Verified | Maintenance and provenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-041 npm:@fontsource/nunito-sans | `font-sans`, the body face in use today | production (asset) | OFL-1.1 | yes | latest 5.3.0, 2026-07-19; attested | proposed |
| DP-042 npm:@fontsource/baskervville | `font-serif`, optional editorial face | production (asset) | OFL-1.1 | yes | latest 5.3.0, 2026-07-19; attested | proposed, optional |
| DP-043 font:"Hughs" display face (the current `Hughs.woff2`) | `font-display`, optional decorative face | production (asset) | UNKNOWN: a custom file served from the WordPress uploads; no licence found | no | no public source | proposed, **blocking**: do not ship until the owner shows the licence (U-019; tokens-proposed.md) |
| DP-044 font:Uthmani Quranic script face (the current `UthmanicHafs1Ver09.woff2`) | verbatim Qur'anic quotation only (tokens-proposed.md; F-019) | production (asset) | UNKNOWN: the publisher's terms were not read this session | no | no package source verified | proposed, **blocking** for F-019 until the owner confirms the licence (U-019); DP-045 is the open alternative |
| DP-045 npm:@fontsource/amiri-quran | an openly licensed Qur'anic face, the alternative if DP-044's licence is not confirmed; its fidelity to the Uthmani script is for the owner and a qualified reviewer to judge | production (asset) | OFL-1.1 | yes | latest 5.3.0, 2026-07-19; attested | proposed, alternative |
| DP-046 npm:@fontsource/ibm-plex-sans-arabic | `font-arabic` for Arabic interface text (tokens-proposed.md) | production (asset) | OFL-1.1 | yes | latest 5.3.0, 2026-07-19; attested | proposed |
| DP-047 npm:@fontsource/noto-naskh-arabic | Arabic fallback face | production (asset) | OFL-1.1 | yes | latest 5.3.0, 2026-07-19; attested | proposed |
| DP-048 icons:Font Awesome Pro | icons used on today's site | production (asset) | commercial licence; whether the Academy holds one is UNKNOWN | no | not applicable | proposed, **blocking** if kept: replace with DP-049 unless the Academy shows a current licence (U-019) |
| DP-049 npm:lucide-react | the recommended open icon set; also shadcn's default | production | ISC | yes (registry and licence file) | latest 1.47.0, released 2026-09-17 (inside the cooldown); 1 publisher; attested | proposed, recommended |
| DP-050 npm:@fortawesome/fontawesome-free | an alternative open icon set closest to today's icons | production (asset) | CC-BY-4.0 AND OFL-1.1 AND MIT (icons, fonts, code) | yes | latest 7.3.1, 2026-07-15; 8 publishers; not attested; CC-BY requires attribution | proposed, alternative |
| DP-051 service:Friendly Captcha (with npm:@friendlycaptcha/sdk) | a hosted, privacy-focused bot check, the third hosted option of U-094 | production | service terms: UNKNOWN (not read this session); the SDK is MPL-2.0 | no | SDK latest 1.1.1, 2026-08-26; attested | proposed, **blocking** if chosen: service terms unverified; the MPL SDK would also need a D- |

### Runtime images, proxy, platform and backup (infrastructure.md)

| DP- id and key | Purpose and need | Scope | Licence as published | Verified | Maintenance and provenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-052 image:node, 24 LTS on slim Debian (official image) | the application's base image | base image | Node.js: MIT (its licence file read); the image also carries Debian packages under many licences, listed per image by the SBOM | yes (Node.js) | Node 24: active LTS to 2026-10-20, maintenance to 2028-04-30 (release schedule, OBSERVED); image packaging project not archived | proposed; pinned by digest; a base image change needs an owner D- |
| DP-053 image:postgres, 18 (official image) | the database, and the PostgreSQL client for backups and CI | base image | PostgreSQL licence (its copyright file read); packaging MIT | yes | 18.6 is the current tag (official-images library, OBSERVED); Payload adapter support for 18 is UNKNOWN and is proved by the integration tests in F-002, with 17 as the fallback | proposed |
| DP-054 image:traefik, v3 | reverse proxy, TLS, rate limits (DS-2 recommendation) | base image | MIT | yes (repository) | latest release v3.7.13, 2026-09-04; active | proposed, if DS-2 |
| DP-055 image:caddy, 2 | reverse proxy (DS-2 runner-up) | base image | Apache-2.0 | yes (repository and licence file) | latest release v2.11.4, 2026-06-03; active | proposed, runner-up |
| DP-056 platform:coolify, v4 | deployment control plane (DS-1 runner-up) | platform | Apache-2.0 | yes (repository) | latest release v4.3.23, 2026-09-18; active | proposed, only if DS-1 chooses it |
| DP-057 binary:restic | encrypted, verified backups to the second failure domain (F-004) | build tool in the backup image | BSD-2-Clause | yes (licence file) | release date and archive status not read this session (the repository API refused further reads); read at add time | proposed; maintenance signal UNKNOWN, read at add time |
| DP-058 binary:rclone | transport to Google Drive, only if DS-6 chooses a Shared Drive | build tool in the backup image | MIT (its licence text read) | yes | release data not read this session | proposed, conditional on DS-6 |

### Pipeline tools and actions (infrastructure.md section 7)

| DP- id and key | Purpose and need | Scope | Licence as published | Verified | Maintenance and provenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-059 binary:gitleaks | secret scan of the tree and history (R-040, AC-004) | pipeline tool | MIT | yes (repository) | latest release v8.30.1, 2026-03-21; repository active 2026-09-23 | proposed; downloaded by version with its published checksum |
| DP-060 action:gitleaks/gitleaks-action | the vendor's GitHub Action wrapper for gitleaks | pipeline action | a proprietary end-user licence agreement, not an open-source licence (its licence file read) | yes | latest release v3.0.0, 2026-05-30 | proposed: **reject**; use DP-059 directly (finding DSF-2 in infrastructure.md) |
| DP-061 binary:trivy | dependency, licence, container and configuration scanning | pipeline tool | Apache-2.0 | yes (repository) | latest release v0.74.0, 2026-08-14; active | proposed; run as the binary by version and checksum, not through a wrapper action |
| DP-062 npm:@payloadcms/storage-s3 | public media in an S3-compatible object store, if the F-006 proof of concept chooses one (an application package, listed here in id order) | production | MIT | yes | latest 3.90.1, 2026-09-18; not attested | proposed, conditional on F-006 |
| DP-063 binary:syft | the CycloneDX SBOM per release | pipeline tool | Apache-2.0 | yes (repository) | latest release v1.52.0, released 2026-09-17 (inside the cooldown) | proposed |
| DP-064 action:actions/checkout | checkout in CI | pipeline action | MIT | yes | latest release v7.0.1, 2026-07-20 | proposed; pinned by commit SHA |
| DP-065 action:actions/setup-node | Node.js in CI | pipeline action | MIT | yes | latest release v7.0.0, 2026-07-14 | proposed; pinned by commit SHA |
| DP-066 action:pnpm/action-setup | pnpm in CI | pipeline action | MIT | yes | latest release v6.1.0, 2026-09-05 | proposed; pinned by commit SHA |
| DP-067 action:docker/setup-buildx-action | image builder | pipeline action | Apache-2.0 | yes | latest release v4.4.1, 2026-09-16 (7 days old on the day read) | proposed; pinned by commit SHA |
| DP-068 action:docker/build-push-action | build and push by digest | pipeline action | Apache-2.0 | yes | latest release v7.4.0, 2026-09-15 | proposed; pinned by commit SHA |
| DP-069 action:docker/login-action | registry login with the job token | pipeline action | Apache-2.0 | yes | latest release v4.6.0, 2026-07-29 | proposed; pinned by commit SHA |
| DP-070 action:docker/metadata-action | image labels (source revision) | pipeline action | Apache-2.0 | yes | latest release v6.2.0, 2026-07-02 | proposed; pinned by commit SHA |
| DP-071 action:github/codeql-action | static analysis, only if DS-8 chooses CodeQL | pipeline action | MIT (the action; the analysis engine has its own terms, not read this session) | yes (action) | latest bundle 2026-09-22 | proposed, conditional on DS-8 |

## Counts

- DP- records: 71 (DP-001 to DP-071).
- Licence verified this session: 65 of 71.
- Licence not verified, marked blocking: 6 of 71: DP-039 (Turnstile service terms), DP-040 (hCaptcha service terms), DP-043 (Hughs font), DP-044 (Uthmani font), DP-048 (Font Awesome Pro), DP-051 (Friendly Captcha service terms). DP-039, DP-040 and DP-051 block only if the owner chooses that bot check; DP-043 and DP-048 block only if the owner keeps them; DP-044 blocks F-019's Qur'anic text unless the open alternative DP-045 is accepted.
- Needing an owner D- under the proposed policy even though verified: DP-012 (LGPL native library in sharp), DP-026 (MPL-2.0, tests only), DP-019 (over the unmaintained limit), DP-036 (AGPL, only if chosen), DP-060 (proprietary, proposed for rejection).
- Latest release inside the 7-day cooldown on the day read (released after 2026-09-16): DP-001, DP-005 to DP-010, DP-028, DP-030, DP-031, DP-032, DP-034, DP-035, DP-037, DP-049, DP-056, DP-062, DP-063, DP-071. The pin for each is the newest release at least 7 days old on the day it is added.
- Not attested in the registry (a T3 provenance shortfall): DP-004 to DP-010, DP-018, DP-019, DP-021, DP-023, DP-027 to DP-030, DP-032, DP-034, DP-050, DP-062 (DPX-2).
- Scans: none run; no lockfile exists. Vulnerability status of every entry is UNKNOWN until F-002 creates the lockfile and CI stage 9 runs.

## Proposed owner decisions

Local keys; the orchestrator allocates D- ids. Recommendation first.

| Key | Decision | Recommendation and reason | Alternatives |
| --- | --- | --- | --- |
| DPX-1 | Adopt a licence policy | Accept the three bands in the policy table: permissive licences and OFL fonts allowed; weak copyleft by a D- each time; strong or network copyleft, restricted, proprietary or unlicensed refused unless you decide after advice. Reason: without a policy every licence stays UNKNOWN and the DEPENDENCY gate cannot pass for any package | Name your own list; or ask your adviser for one first (slower; nothing can be accepted meanwhile) |
| DPX-2 | Accept the T3 provenance shortfall for packages whose releases carry no registry attestation (Payload's packages among them) | Accept for Milestone 1 with a review before Milestone 2, relying on exact pins, integrity hashes, the 7-day cooldown and the publisher check. Reason: Payload is DECIDED (D-002) and publishes no attestation, so there is no attested alternative | Refuse, which blocks Payload and therefore the decided stack |
| DPX-3 | Fonts and icons (U-019) | Replace Font Awesome Pro with Lucide (DP-049) unless the Academy already holds a licence; confirm the Uthmani font's licence, or accept the open Qur'anic face DP-045 after a qualified reviewer checks its fidelity; ship "Hughs" only with a shown licence | Keep Font Awesome Pro with its licence shown; use Font Awesome Free (DP-050, attribution required) |
| DPX-4 | Accept the new runtime dependencies of Milestone 1 | Accept DP-001 to DP-003, DP-005 to DP-013, DP-016, DP-017, DP-018, DP-020 to DP-023, DP-041, DP-046, DP-047 and DP-049 in one decision once DPX-1 and DPX-2 are settled, each pinned at add time under the cooldown | Accept per feature as each is built (more decisions, same outcome) |

## Update records

None: nothing has been installed or updated.

## Exceptions

None granted.

## Retired

None.
