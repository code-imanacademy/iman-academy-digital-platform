schema: 1
version: 2
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T08:54Z
revised: 2026-09-23T10:35Z (re-review corrections, reports/review-delivery-2026-09-23-2.md)
status: proposed
based-on: architecture.md@2 (section 3 technology table, section 9), decisions-architecture.md (D-014, D-017, D-023, D-026, D-030, D-032, D-039 proposed; D-045 DECIDED; D-047, D-048 proposed), decisions.md (D-002, D-042, D-043), open-questions/m0-m1.md@1 (U-009, U-019, U-094), ux/tokens-proposed.md, reports/audit-2026-09-23.md section 6, reports/review-delivery-2026-09-23.md (RF-A18, RF-A19, RF-A20, RF-A24), infrastructure.md@2 (this run); public npm registry records and public repository licence files and releases re-read 2026-09-23
writer: eng-dependency

# Dependency inventory (DEPENDENCY_INVENTORY)

```
DEPENDENCY_INVENTORY
schema: 1 | version: 2 | status: proposed, anchor 0b4182c, 2026-09-23
lockfile root: pnpm-lock.yaml at the repository root (created by F-002 on 2026-09-24, pnpm 10.30.3)
transitive packages: 655 entries with an integrity hash in pnpm-lock.yaml at F-002, all from registry.npmjs.org (no git, tarball or URL source)
```

This is the pre-Develop touch point: every component the architecture names, and the options the open questions name, recorded as a proposed DP- entry before any code uses it. Nothing is installed, and no manifest or lockfile exists. Each entry is `proposed`; none is accepted. Acceptance of a new runtime dependency, a base image or a binary that runs in the build, the backup or the CI needs an owner D- naming its DP- ids.

Under D-043 there is no hosted CI and no host yet. The components that run now are the ones on the developer PCs: Node.js (natively installed), Git and, for the local CI's secret scan, the gitleaks binary (DP-059). The pipeline actions (DP-064 to DP-071) and the host images are future items until DS-4 and U-018 are settled.

## Changes in version 2

| Key | How it is addressed |
| --- | --- |
| RF-A18 | The owner decisions are split: base images (DPX-5), backup binaries (DPX-6) and sharp's LGPL native library (DPX-7) each have their own decision; DP-012 left DPX-4 |
| RF-A19 | Every licence claim now carries a re-checkable source: the command pattern, the package or repository, and the version read, all re-read on 2026-09-23 (Licence source column). DP-071 is no longer counted verified: the CodeQL terms were read and are proprietary |
| RF-A20 | A provenance table for every binary, image and action records what its publisher offers (checksum, signature, attestation) and what the project will check |
| RF-A24 | DP-053 aligned with infrastructure.md section 3: the PostgreSQL major version is UNKNOWN; 17 is proposed for every environment until Payload support for 18 is proved |
| Local CI | DP-059 (the gitleaks binary) is also the secret scanner of the local CI on both developer PCs; it is not installed on the owner's PC today (OBSERVED), so DPX-8 asks to accept and install it |

## How each licence was checked

Two re-checkable sources, both read on 2026-09-23. Only public package and repository names were sent; no project content.

- **npm packages:** `npm view <name>@<version> license`, against the public npm registry. The Licence source column names the package and the exact version read, for example `npm next@16.3.6`. For sharp's native library the platform package `@img/sharp-libvips-linux-x64@1.3.3` was read.
- **Repositories (tools, images, actions, services):** `gh api repos/<owner>/<repo>/license` (the licence GitHub detects on the default branch), plus the licence file itself where GitHub reports NOASSERTION. The latest release was read with `gh api repos/<owner>/<repo>/releases/latest`. The Licence source column names the repository and the release tag, for example `gh restic/restic@v0.19.1`. The licence is read from the default branch on the date shown, not from the tagged release; F-002 re-reads it at the pinned version.

A licence that could not be read from an official source is UNKNOWN, and the entry is marked blocking. No entry here asserts licence compliance: the owner has named no licence rule (DPX-1).

## Accepted by D-054 (2026-09-24)

D-054 accepted DPX-1 and the F-002 core set. Pins as installed: DP-001 next 16.3.5, DP-002 react 19.3.0, DP-003 react-dom 19.3.0, DP-004 typescript 5.9.3, DP-005 payload 3.89.0, DP-006 @payloadcms/next 3.89.0, DP-007 @payloadcms/db-postgres 3.89.0, DP-008 @payloadcms/richtext-lexical 3.89.0, DP-011 graphql 16.14.2, DP-014 tailwindcss 4.3.3, DP-015 @tailwindcss/postcss 4.3.3, DP-022 zod 4.6.5, DP-024 vitest 5.0.1, DP-028 eslint 10.10.0, DP-030 prettier 3.9.8, DP-031 pnpm 10.30.3 (not 12.5.1: Payload's template declares pnpm ^9, ^10 or ^11). DP-053 (postgres:17 by digest) is accepted for local development only (D-055). The status column of the tables below is left as written; this section is the current state for these ids.

| DP- id and key | Purpose and need | Scope | Licence as published | Licence source | Maintenance and provenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-072 npm:@types/node, npm:@types/react, npm:@types/react-dom | type definitions without which DP-004 cannot check Node and React code | development | MIT | npm @types/node@24.13.5, @types/react@19.3.0, @types/react-dom@19.3.0 | DefinitelyTyped, released 2026-09-15 and 2026-09-09 | accepted (D-054) |
| DP-074 npm:pg, npm:@types/pg | direct use of the PostgreSQL client that DP-007 already brings, at the same version, for Better Auth's connection pool in its own schema (F-021) | production (pg), development (@types/pg) | MIT | npm pg@8.20.0, @types/pg@8.20.0 | the version already in the lockfile under DP-007; no new component | accepted (D-054 transitive, made direct 2026-09-24) |
| DP-073 npm:typescript-eslint | the TypeScript parser and rules without which DP-028 cannot lint TypeScript | development | MIT | npm typescript-eslint@8.70.0 | released 2026-09-07; peer typescript <6.1.0, which is why DP-004 is 5.9.3 | accepted (D-054) |

DP-041 @fontsource/nunito-sans is pinned at 5.3.0 (OFL-1.1) and DP-049 lucide-react at 1.47.0 (ISC), both accepted by D-060 and added 2026-09-24 for F-008. DP-013 better-auth is pinned at 1.7.5 (released 2026-09-14, accepted by D-060, added 2026-09-24 for F-021). DP-046 @fontsource/ibm-plex-sans-arabic and DP-047 @fontsource/noto-naskh-arabic (accepted by D-060) and DP-045 @fontsource/amiri-quran (accepted under D-059) are pinned at 5.3.0 (OFL-1.1; each released 2026-07-19, the newest release, at least 7 days old) and added 2026-10-06 for F-019 (A-057); each lockfile integrity hash equals the registry's `dist.integrity`, and they bring no transitive package. Only their Arabic subsets are loaded. Amiri Quran is used for verbatim Qur'anic text only, and a qualified reviewer checks its fidelity before F-019 reaches production (D-059).

Install scripts: none allowed (`pnpm.onlyBuiltDependencies` is empty). pnpm skipped the scripts of esbuild 0.18.20, 0.25.12 and 0.28.2; the build and the tests pass without them.

Advisories at F-002 (`pnpm audit --prod`, 2026-09-24): 5 of 5 are low or moderate, none high or critical, so none blocks under the T3 rule. dompurify 3.4.8 (GHSA-55q2-fjhq-7xh7 moderate, GHSA-cmwh-pvxp-8882 moderate, GHSA-c2j3-45gr-mqc4 low, GHSA-vxr8-fq34-vvx9 low), reached only through Payload's admin code editor (@payloadcms/ui, monaco-editor); esbuild 0.18.20 (GHSA-67mh-4wv8-2f99 moderate), a development server issue that the production build does not run. Revisit at the next Payload upgrade.

## Policy

The owner has named no licence rule. The licence policy below is therefore proposed: it holds nothing as allowed until the owner accepts it (DPX-1).

| Item | Value | Source |
| --- | --- | --- |
| Licence families proposed as acceptable without a per-case decision | MIT, MIT-0, ISC, BSD-2-Clause, BSD-3-Clause, 0BSD, Apache-2.0, PostgreSQL; for fonts OFL-1.1; for icon artwork CC-BY-4.0 with its attribution kept | proposed (DPX-1) |
| Families proposed to need an owner D- each time | weak copyleft: MPL-2.0, LGPL (including a native library linked by a package, such as libvips inside sharp), EPL | proposed (DPX-1) |
| Families proposed to be refused unless the owner decides after advice | strong copyleft (GPL) in shipped code; network copyleft (AGPL) in anything the platform runs for visitors; source-available or restricted licences (SSPL, BUSL, non-commercial terms); proprietary end-user licence agreements and proprietary terms; commercial licences the Academy has not shown it holds; no licence found | proposed (DPX-1) |
| Registries and sources allowed | the public npm registry for packages; official images from the Docker official-images library; GitHub releases of the named tool projects, verified by published checksum (and signature where published); no git, tarball or URL package sources | proposed; a new source is an A3 step |
| Package manager | pnpm (DP-031), version pinned in the manifest's `packageManager` field | proposed |
| Pin rule | packages: exact version plus the integrity hash in `pnpm-lock.yaml`; no ranges in the manifest for runtime dependencies; container images: digest; pipeline actions: full commit SHA; downloaded binaries (gitleaks, Trivy, syft, restic, rclone): version plus published SHA-256 checksum, and the published signature verified where the provenance table says one exists | supply-chain checklists, section 7 |
| Lockfile rule | one lockfile, `pnpm-lock.yaml`, changed only by pnpm after a named manifest change; installs use `--frozen-lockfile`; never hand-edited or hand-merged; regenerated once after integration; every lockfile diff read for a changed registry host, a changed hash without a version change, a new git or URL source, and a package no manifest change explains | this skill |
| Install scripts | off by default (pnpm's allow-list of packages permitted to run build scripts); each package that needs one is listed with its script read, and allowed by an owner D- | this skill |
| Cooldown | a version is adopted only when it is at least 7 days old; the exception is a fix for a known-exploited vulnerability in a reachable production dependency, with the owner's D- | SKILL.md default |
| Update cadence | now: reviewed by hand at each milestone and on each advisory, because no hosted update service runs under D-043. Later: weekly grouped update pull requests (framework, Payload family, test tools, lint tools, actions, base images); a major upgrade needs an owner D- | architecture section 12; grouping proposed |
| Advisory handling | now: `pnpm audit` and Trivy (DP-061) run by hand or by the local CI's future stage d once the lockfile exists. Later: scanned on every pull request and weekly (infrastructure.md section 8). Severity set by the harm test on this platform's exposure, scanner label kept beside it; at T3 an unaccepted CRITICAL or HIGH blocks the merge and the release; an exception is an owner D- with the advisory id, exposure and a revisit date 90 days out | risk-and-gates limits table; T3 |
| Secret scan | the gitleaks binary (DP-059) in the local CI, over the commits being pushed; a built-in pattern check in the local CI script when gitleaks is absent (project code, not a third-party component) | infrastructure.md section 2.1 |
| SBOM | CycloneDX JSON, generated per release from the image and the lockfile with syft (DP-063), cited as `path@digest` in the release record; required at release at T3 | this skill, T3 |
| Unmaintained | archived, or 24 months without a release; entering or staying needs an owner D- | risk-and-gates limits table |
| Approval needed (D-) | a new runtime dependency; a base image; a binary that runs in the build, the backup or the CI; any exception; a breaking major upgrade | this skill |
| Provenance at T3 | name and publisher, release history and install scripts read at add time, plus a verified signature or registry attestation; where none exists, an owner D- naming the shortfall (DPX-2) | supply-chain checklists, section 6 |
| Local CI code | the local CI script (`tools/ci/local-ci.mjs`) is project code. If it ever needs a package, that package gets a DP- entry before it is added | this skill |

## DP- entries

Columns: the DP- id and key; purpose and need; scope; licence as published; the re-checkable licence source; maintenance and provenance signals; status. "Latest" is the registry's latest version on 2026-09-23, not a pin. "Attested" means the latest release carries a registry provenance attestation (read for version 1 on 2026-09-23; not re-read in version 2).

### Application framework and CMS (D-002, D-014, D-016, D-023, D-030)

| DP- id and key | Purpose and need | Scope | Licence as published | Licence source | Maintenance and provenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-001 npm:next | the application framework (D-002, DECIDED stack) | production | MIT | npm next@16.3.6 | latest 16.3.6, released 2026-09-22 (inside the cooldown); 4 publishers; attested. Payload's adapter accepts `>=16.3.3 <17.0.0` (OBSERVED peer range) | proposed |
| DP-002 npm:react | the UI library (D-002) | production | MIT | npm react@19.3.0 | latest 19.3.0, 2026-09-09; 2 publishers; attested | proposed |
| DP-003 npm:react-dom | React's renderer (D-002) | production | MIT | npm react-dom@19.3.0 | latest 19.3.0, 2026-09-09; attested | proposed |
| DP-004 npm:typescript | the language (D-002) | development | Apache-2.0 | npm typescript@7.0.2 | latest 7.0.2, 2026-07-08; 7 publishers; not attested. Compatibility of 7.x with Next.js and Payload type generation is UNKNOWN: F-002 pins the version the Payload project template uses | proposed |
| DP-005 npm:payload | the CMS core (D-002, D-016) | production | MIT | npm payload@3.90.1 | latest 3.90.1, 2026-09-18 (inside the cooldown); 11 publishers; not attested. The architecture verified capabilities against 3.85.0 | proposed |
| DP-006 npm:@payloadcms/next | Payload's Next.js integration | production | MIT | npm @payloadcms/next@3.90.1 | same publishers as Payload; not attested; must match the Payload version exactly | proposed |
| DP-007 npm:@payloadcms/db-postgres | Payload's PostgreSQL adapter and migrations (D-016, D-003) | production | MIT | npm @payloadcms/db-postgres@3.90.1 | not attested; brings drizzle-orm (Apache-2.0) and pg (MIT) transitively, read in version 1. Which PostgreSQL majors it supports is UNKNOWN (DP-053) | proposed |
| DP-008 npm:@payloadcms/richtext-lexical | rich text stored as structured data, rendered by components, never raw HTML | production | MIT | npm @payloadcms/richtext-lexical@3.90.1 | not attested | proposed |
| DP-009 npm:@payloadcms/plugin-multi-tenant | sites as tenants selected by hostname (D-023; A-042) | production | MIT | npm @payloadcms/plugin-multi-tenant@3.90.1 | first published 2025-01-09; not attested | proposed |
| DP-010 npm:@payloadcms/plugin-form-builder | form definitions store, if slice S4 confirms it (D-030, A-041) | production | MIT | npm @payloadcms/plugin-form-builder@3.90.1 | not attested | proposed, conditional on A-041 |
| DP-011 npm:graphql | a required peer of Payload even with GraphQL disabled | production | MIT | npm graphql@17.0.2 | latest 17.0.2, 2026-07-03; attested. Payload declares `^16.8.1`, so the pin is a 16.x release; its licence is re-read at that version in F-002 | proposed |
| DP-012 npm:sharp | image resizing and re-encoding of uploads (architecture section 9) | production | Apache-2.0; its prebuilt native library `@img/sharp-libvips-*` is LGPL-3.0-or-later | npm sharp@0.35.4; npm @img/sharp-libvips-linux-x64@1.3.3 | latest 0.35.4, 2026-08-26; 1 publisher; attested; no install script in the latest release | accepted by D-087 (2026-10-01), pinned 0.35.4; licence and source notice in the image (third-party/libvips-NOTICE.md) |

### Identity (D-017, D-034)

| DP- id and key | Purpose and need | Scope | Licence as published | Licence source | Maintenance and provenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-013 npm:better-auth | sign-in, sessions, TOTP second factor, Google sign-in with the hosted-domain check, email one-time codes (D-017, D-034) | production | MIT | npm better-auth@1.7.5 | latest 1.7.5, 2026-09-14; 1 publisher account (a concentration signal to watch); attested. The architecture verified 1.6.23 | proposed; security-critical, T3 provenance reached by attestation |

### Interface and forms (D-002)

| DP- id and key | Purpose and need | Scope | Licence as published | Licence source | Maintenance and provenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-014 npm:tailwindcss | styling with Academy tokens (D-002) | development (build) | MIT | npm tailwindcss@4.3.3 | latest 4.3.3, 2026-07-16; attested | proposed |
| DP-015 npm:@tailwindcss/postcss | Tailwind's build integration | development (build) | MIT | npm @tailwindcss/postcss@4.3.3 | attested | proposed |
| DP-016 shadcn/ui, copied source (npm:shadcn as the copying tool) | component source copied into the repository and owned by the project (D-002); the tool runs only as a pinned development dependency | vendored source; development (tool) | MIT | npm shadcn@4.21.0 | tool latest 4.21.0, 2026-09-04; attested. Copied files are recorded with the tool version they came from | proposed |
| DP-017 npm:radix-ui | accessible primitives the shadcn components import | production | MIT | npm radix-ui@1.6.7 | latest 1.6.7, 2026-07-24; attested | proposed |
| DP-018 npm:class-variance-authority | component variants | production | Apache-2.0 | npm class-variance-authority@0.7.1 | latest 0.7.1, 2024-11-26 (22 months without a release, near the 24-month limit); not attested | proposed; maintenance watch |
| DP-019 npm:clsx | class-name joining | production | MIT | npm clsx@2.1.1 | latest 2.1.1, 2024-04-23 (29 months: over the 24-month limit); not attested | proposed; needs an owner D- to enter, or replacement by a few lines of project code |
| DP-020 npm:tailwind-merge | merging Tailwind classes | production | MIT | npm tailwind-merge@3.7.0 | latest 3.7.0, 2026-09-12; attested | proposed |
| DP-021 npm:react-hook-form | forms (D-002) | production | MIT | npm react-hook-form@7.88.0 | latest 7.88.0, 2026-09-11; not attested | proposed |
| DP-022 npm:zod | validation in the browser and on the server (D-002, D-020) | production | MIT | npm zod@4.6.5 | latest 4.6.5, 2026-09-13; attested | proposed |
| DP-023 npm:@hookform/resolvers | connects Zod to React Hook Form | production | MIT | npm @hookform/resolvers@5.9.1 | latest 5.9.1, 2026-08-17; not attested | proposed |

### Testing (D-032) and code quality (D-014)

| DP- id and key | Purpose and need | Scope | Licence as published | Licence source | Maintenance and provenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-024 npm:vitest | unit and integration runner (D-032) | development | MIT | npm vitest@5.0.1 | latest 5.0.1, 2026-09-15; attested | proposed |
| DP-025 npm:@playwright/test | end-to-end runner and screenshot comparison (R-300, AC-189) | development | Apache-2.0 | npm @playwright/test@1.63.0 | latest 1.63.0, 2026-09-04; attested; downloads browser binaries at install | accepted (D-093, 2026-10-14): pinned at 1.63.0, the newest release at least 7 days old (1.64.1 was inside the cooldown); runs the Chrome installed on the PC, so no browser binary is downloaded |
| DP-026 npm:@axe-core/playwright | accessibility scan in the end-to-end runs (R-023); brings `axe-core` | development | MPL-2.0 (both packages) | npm @axe-core/playwright@4.13.0; npm axe-core@4.13.0 | latest 4.13.0, 2026-08-11; attested | accepted (D-093, 2026-10-14): MPL-2.0 accepted for tests only, never shipped in an image or to a browser of the public; pinned at 4.13.0 with axe-core 4.13.0 (4.14.0 was inside the cooldown) |
| DP-027 npm:@testcontainers/postgresql | real PostgreSQL in containers for integration tests (D-032) | development | MIT | npm @testcontainers/postgresql@12.1.0 | latest 12.1.0, 2026-08-04; not attested. On the developer PCs the local PostgreSQL may serve instead (D-043) | proposed |
| DP-028 npm:eslint | linting | development | MIT | npm eslint@10.11.0 | latest 10.11.0, 2026-09-18; not attested | proposed |
| DP-029 npm:eslint-plugin-boundaries | the module import-boundary rule of D-014 | development | MIT | npm eslint-plugin-boundaries@7.2.0 | latest 7.2.0, 2026-08-09; not attested | proposed |
| DP-030 npm:prettier | formatting | development | MIT | npm prettier@3.9.9 | latest 3.9.9, 2026-09-23 (inside the cooldown); not attested | proposed |
| DP-031 npm:pnpm | the package manager | build tool | MIT | npm pnpm@12.5.1 | latest 12.5.1, 2026-09-18; attested; its package runs install scripts, so it is installed through Node's own package-manager shim or the pinned setup action, not a global install | proposed |

### Email delivery (U-009; D-025)

| DP- id and key | Purpose and need | Scope | Licence as published | Licence source | Maintenance and provenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-032 npm:@payloadcms/email-nodemailer | Payload's SMTP adapter | production | MIT | npm @payloadcms/email-nodemailer@3.90.1 | not attested | accepted (D-063, D-077): pinned 3.89.0 (published 2026-09-10) to match payload 3.89.0; added 2026-09-26 for F-026 |
| DP-033 npm:nodemailer | the SMTP client under DP-032 | production | MIT-0 | npm nodemailer@10.0.10 | latest 10.0.10, 2026-09-14; attested | accepted (D-063, D-077): 9.1.1 (MIT-0, published 2026-09-01, no install scripts), the version DP-032 3.89.0 requires (^9.0.1), not the 10.x read at proposal; transitive, in the lockfile only |
| DP-034 npm:@payloadcms/email-resend | Payload's adapter for one transactional email service | production | MIT | npm @payloadcms/email-resend@3.90.1 | not attested | proposed, option for U-009; the service's own terms are the owner's to read when chosen |

### Analytics (D-039; U-022)

Option 1 of D-039 needs no third-party component. Option 2 would be a second deployable, which the platform guardrails allow only by a decision record and the owner's approval.

| DP- id and key | Purpose and need | Scope | Licence as published | Licence source | Maintenance and provenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-035 service:umami (self-hosted) | D-039 option 2 | production (a separate service) | MIT | gh umami-software/umami (default branch) | latest release v3.4.0, 2026-09-17 (version 1 read); not archived | proposed, only if the owner chooses option 2 |
| DP-036 service:plausible community edition | D-039 option 2 | production (a separate service) | AGPL-3.0 | gh plausible/analytics (default branch) | latest release v3.2.1, 2026-05-15 (version 1 read); not archived | proposed for information; refused under the proposed policy unless the owner decides after advice |

### Bot check on public forms (U-094; D-030)

| DP- id and key | Purpose and need | Scope | Licence as published | Licence source | Maintenance and provenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-037 npm:altcha | self-hosted proof-of-work challenge widget | production (browser) | MIT | npm altcha@3.2.3 | latest 3.2.3, 2026-09-20 (inside the cooldown); attested | proposed, recommended for U-094 on privacy grounds |
| DP-038 npm:altcha-lib | server-side challenge creation and verification | production | MIT | npm altcha-lib@2.5.0 | latest 2.5.0, 2026-09-10; attested | proposed, with DP-037 |
| DP-039 service:Cloudflare Turnstile (wrapper npm:@marsidev/react-turnstile) | hosted invisible challenge | production (browser script from the provider) | service terms UNKNOWN; wrapper MIT, published by an individual | wrapper: npm @marsidev/react-turnstile@1.6.1; service terms: not read | wrapper attested | proposed, **blocking** if chosen |
| DP-040 service:hCaptcha (wrapper npm:@hcaptcha/react-hcaptcha) | hosted challenge | production (browser script from the provider) | service terms UNKNOWN; wrapper MIT | wrapper: npm @hcaptcha/react-hcaptcha@2.2.0; service terms: not read | wrapper attested | proposed, **blocking** if chosen |
| DP-051 service:Friendly Captcha (npm:@friendlycaptcha/sdk) | hosted, privacy-focused bot check | production | service terms UNKNOWN; SDK MPL-2.0 | SDK: npm @friendlycaptcha/sdk@1.1.1; service terms: not read | SDK attested | proposed, **blocking** if chosen; the MPL SDK would also need a D- |

### Fonts and icons (U-019; ux/tokens-proposed.md)

| DP- id and key | Purpose and need | Scope | Licence as published | Licence source | Maintenance and provenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-041 npm:@fontsource/nunito-sans | `font-sans` | production (asset) | OFL-1.1 | npm @fontsource/nunito-sans@5.3.0 | attested | proposed |
| DP-042 npm:@fontsource/baskervville | `font-serif`, optional | production (asset) | OFL-1.1 | npm @fontsource/baskervville@5.3.0 | attested | proposed, optional |
| DP-043 font:"Hughs" display face | `font-display`, optional | production (asset) | UNKNOWN: a custom file from the WordPress uploads; no licence found | none | no public source | proposed, **blocking** until the owner shows the licence (U-019) |
| DP-044 font:Uthmani Quranic script face | verbatim Qur'anic quotation only (F-019) | production (asset) | UNKNOWN: the publisher's terms were not read | none | no package source verified | proposed, **blocking** for F-019 until the owner confirms the licence; DP-045 is the open alternative |
| DP-045 npm:@fontsource/amiri-quran | the open Qur'anic face, if DP-044's licence is not confirmed; fidelity judged by the owner and a qualified reviewer | production (asset) | OFL-1.1 | npm @fontsource/amiri-quran@5.3.0 | attested | proposed, alternative |
| DP-046 npm:@fontsource/ibm-plex-sans-arabic | `font-arabic` | production (asset) | OFL-1.1 | npm @fontsource/ibm-plex-sans-arabic@5.3.0 | attested | proposed |
| DP-047 npm:@fontsource/noto-naskh-arabic | Arabic fallback face | production (asset) | OFL-1.1 | npm @fontsource/noto-naskh-arabic@5.3.0 | attested | proposed |
| DP-048 icons:Font Awesome Pro | icons used on today's site | production (asset) | commercial licence; whether the Academy holds one is UNKNOWN | none | not applicable | proposed, **blocking** if kept |
| DP-049 npm:lucide-react | the recommended open icon set | production | ISC | npm lucide-react@1.47.0 | latest 1.47.0, 2026-09-17 (inside the cooldown); attested | proposed, recommended |
| DP-050 npm:@fortawesome/fontawesome-free | an open icon set closest to today's icons | production (asset) | CC-BY-4.0 AND OFL-1.1 AND MIT | npm @fortawesome/fontawesome-free@7.3.1 | not attested; CC-BY requires attribution | proposed, alternative |

### Runtime images, proxy, platform and backup (infrastructure.md sections 3 to 6, 10)

| DP- id and key | Purpose and need | Scope | Licence as published | Licence source | Maintenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-052 image:node, 24 LTS on slim Debian (official image); Node.js natively on the developer PCs | the application's base image; the runtime of the local CI and the project map tool now | base image; developer tool now | Node.js: MIT (the MIT grant in Node's LICENSE file, which also carries bundled third-party licences, so GitHub reports NOASSERTION); image packaging MIT; the image's Debian packages under many licences, listed by the SBOM | gh nodejs/node LICENSE file (default branch); gh nodejs/docker-node (MIT) | Node 24: active LTS to 2026-10-20, maintenance to 2028-04-30 (release schedule); packaging repository not archived. OBSERVED on the owner's PC: Node.js 24.13.1; Ahmed Azim's PC UNKNOWN | accepted for staging (D-074): node:24-bookworm-slim@sha256:0e0ff40c39bc087845bfb27465a0df4ea419520094bc35842ff83dd8cbe6f9b6, Node 24.21.0 |
| DP-053 image:postgres (official image); PostgreSQL natively on the developer PCs | the database, and the PostgreSQL client for backups | base image; developer database now | PostgreSQL licence; image packaging MIT | gh postgres/postgres COPYRIGHT file (default branch); gh docker-library/postgres (MIT) | major version UNKNOWN: Payload support for 18 is unproved, so 17 is proposed for every environment, the developer PCs included, until the F-002 integration tests prove 18 (infrastructure.md section 3; RF-A24). The official-images library listed 18.6 as current when read for version 1 (not re-read). OBSERVED on the owner's PC: a PostgreSQL 17 installation | proposed; accepted only through DPX-5, which also fixes the major version |
| DP-054 image:traefik, v3 | reverse proxy, TLS, rate limits (DS-2) | base image | MIT | gh traefik/traefik@v3.7.13 | latest release v3.7.13, 2026-09-04; not archived | proposed, if DS-2 |
| DP-055 image:caddy, 2 | reverse proxy (DS-2 runner-up) | base image | Apache-2.0 | gh caddyserver/caddy (default branch) | latest release v2.11.4, 2026-06-03 (version 1 read); not archived | proposed, runner-up |
| DP-056 platform:coolify, v4 | deployment control plane (DS-1 runner-up) | platform | Apache-2.0 | gh coollabsio/coolify (default branch) | latest release v4.3.23, 2026-09-18 (version 1 read); not archived | proposed, only if DS-1 chooses it |
| DP-057 binary:restic | encrypted, verified backups (F-004) | tool in the backup image; the restore target | BSD-2-Clause | gh restic/restic@v0.19.1 | latest release v0.19.1, 2026-07-05; not archived | proposed; accepted only through DPX-6 |
| DP-058 binary:rclone | transport to Google Drive, only if DS-6 chooses a Shared Drive | tool in the backup image | MIT | gh rclone/rclone@v1.75.1 | latest release v1.75.1, 2026-09-04; not archived | proposed, conditional on DS-6; accepted only through DPX-6 |

### Pipeline tools and actions (infrastructure.md sections 2.1 and 8)

| DP- id and key | Purpose and need | Scope | Licence as published | Licence source | Maintenance | Status |
| --- | --- | --- | --- | --- | --- | --- |
| DP-059 binary:gitleaks | secret scan: now in the local CI on both developer PCs (the commits being pushed); later over the tree and the full history in the hosted pipeline (R-040, AC-004) | developer tool now; pipeline tool later | MIT | gh gitleaks/gitleaks@v8.30.1 | latest release v8.30.1, 2026-03-21; not archived. OBSERVED: not installed on the owner's PC (not on the path, 2026-09-23); Ahmed Azim's PC UNKNOWN | proposed; installed by version with its published checksum; accepted through DPX-8 |
| DP-060 action:gitleaks/gitleaks-action | the vendor's GitHub Action wrapper | pipeline action | a proprietary end-user licence agreement ("GITLEAKS-ACTION END-USER LICENSE AGREEMENT") | gh gitleaks/gitleaks-action, file LICENSE.txt (default branch; the API reports NOASSERTION) | latest release v3.0.0, 2026-05-30 (version 1 read) | proposed: **reject**; use DP-059 directly |
| DP-061 binary:trivy | dependency, licence, container and configuration scanning | pipeline tool; by hand now | Apache-2.0 | gh aquasecurity/trivy@v0.74.0 | latest release v0.74.0, 2026-08-14; not archived | proposed; run as the binary by version and checksum |
| DP-062 npm:@payloadcms/storage-s3 | media in an S3-compatible object store, if F-006 chooses one (an application package, listed here in id order); serves the `public-media` and `public-consent` zones (D-047) | production | MIT | npm @payloadcms/storage-s3@3.90.1 | not attested | proposed, conditional on F-006 |
| DP-063 binary:syft | the CycloneDX SBOM per release | pipeline tool | Apache-2.0 | gh anchore/syft@v1.52.0 | latest release v1.52.0, 2026-09-17 (inside the cooldown) | proposed |
| DP-064 action:actions/checkout | checkout (future hosted CI) | pipeline action | MIT | gh actions/checkout (default branch) | latest release v7.0.1, 2026-07-20 (version 1 read) | proposed, future (DS-4); pinned by commit SHA |
| DP-065 action:actions/setup-node | Node.js (future hosted CI) | pipeline action | MIT | gh actions/setup-node (default branch) | latest release v7.0.0, 2026-07-14 (version 1 read) | proposed, future; pinned by commit SHA |
| DP-066 action:pnpm/action-setup | pnpm (future hosted CI) | pipeline action | MIT | gh pnpm/action-setup (default branch) | latest release v6.1.0, 2026-09-05 (version 1 read) | proposed, future; pinned by commit SHA |
| DP-067 action:docker/setup-buildx-action | image builder | pipeline action | Apache-2.0 | gh docker/setup-buildx-action (default branch) | latest release v4.4.1, 2026-09-16 (version 1 read) | proposed, future; pinned by commit SHA |
| DP-068 action:docker/build-push-action | build and push by digest | pipeline action | Apache-2.0 | gh docker/build-push-action (default branch) | latest release v7.4.0, 2026-09-15 (version 1 read) | proposed, future; pinned by commit SHA |
| DP-069 action:docker/login-action | registry login | pipeline action | Apache-2.0 | gh docker/login-action (default branch) | latest release v4.6.0, 2026-07-29 (version 1 read) | proposed, future; pinned by commit SHA |
| DP-070 action:docker/metadata-action | image labels | pipeline action | Apache-2.0 | gh docker/metadata-action (default branch) | latest release v6.2.0, 2026-07-02 (version 1 read) | proposed, future; pinned by commit SHA |
| DP-071 action:github/codeql-action, with the CodeQL engine | static analysis, only if DS-8 chooses CodeQL | pipeline action and analysis engine | the action: MIT. The engine: "GitHub CodeQL Terms and Conditions", proprietary. The use rights read cover academic research, demonstration, and analysis of an open-source codebase; use on this private codebase is not among them (INFERRED: it needs a paid GitHub code-security licence) | action: gh github/codeql-action (default branch); engine: gh github/codeql-cli-binaries, file LICENSE.md, first section read 2026-09-23 | latest bundle 2026-09-22 (version 1 read) | proposed; **not verified** for this use; refused under the proposed policy unless the Academy holds the licence (DS-8) |

### Provenance of binaries, images and actions (RF-A20)

What each publisher offers, read from its latest release assets on 2026-09-23 with `gh api repos/<owner>/<repo>/releases/latest`, and what the project checks at add time. "Checksum only" is a T3 provenance shortfall that needs DPX-2.

| DP- id | Publisher offers (OBSERVED) | Check at add time | Provenance status at T3 |
| --- | --- | --- | --- |
| DP-052 node image, DP-053 postgres image | official images, pulled by digest; whether the pinned digests carry build provenance attestations is UNKNOWN (not read) | read the image's attestations with `docker buildx imagetools inspect` at the pinned digest; record the result | UNKNOWN until read; a shortfall goes to DPX-2 |
| DP-054 traefik | a checksums file (`traefik_v3.7.13_checksums.txt`); no signature asset seen | image by digest; attestation read as above | checksum only: shortfall, DPX-2 |
| DP-055 caddy, DP-056 coolify | not read this session | read at add time, only if chosen | UNKNOWN |
| DP-057 restic | `SHA256SUMS` and a PGP signature of it (`SHA256SUMS.asc`), plus a signed source archive | verify the checksum and the PGP signature against restic's published signing key | reachable by signature |
| DP-058 rclone | `SHA256SUMS`; no separate signature asset seen | verify the checksum; look for a signature at add time | checksum only unless a signature is found: shortfall, DPX-2 |
| DP-059 gitleaks | a checksums file (`gitleaks_8.30.1_checksums.txt`); no signature asset seen | verify the checksum on each developer PC and in the pipeline | checksum only: shortfall, DPX-2 |
| DP-061 trivy | a checksums file with a Sigstore bundle, and a Sigstore bundle per archive | verify the checksum; verifying the Sigstore bundles needs a verification tool that has no DP- entry yet | reachable by signature once a verifier is accepted; checksum only until then |
| DP-063 syft | a checksums file with a signature and certificate (`.sig`, `.pem`), and an SBOM per archive | verify the checksum; signature verification needs the same verifier as DP-061 | as DP-061 |
| DP-064 to DP-071 actions | GitHub Actions carry no release signature; the commit SHA pin is the integrity control | pin by full commit SHA; read the action's source at that commit at add time | pin only: shortfall, DPX-2; future items until DS-4 |

## Counts

- DP- records: 71 (DP-001 to DP-071).
- Licence read from a re-checkable source this session: 64 of 71. That is 44 entries read with `npm view` (including axe-core and sharp's libvips platform package) and 20 entries read from a repository's licence file or detected licence with `gh api`, all on 2026-09-23 (recounted from the Licence source column after the re-review; version 2 said 50 and 24, which do not sum to 64). The provenance table below reads 24 repositories, some for release provenance only.
- Licence not verified: 7 of 71. Blocking if chosen or kept: DP-039, DP-040, DP-051 (service terms not read), DP-043, DP-044 (font licences), DP-048 (Font Awesome Pro). Not verified for this use: DP-071 (proprietary CodeQL terms; version 1 counted it verified, which was wrong).
- Needing an owner D- under the proposed policy even though read: DP-012's LGPL library (DPX-7), DP-026 (MPL-2.0, tests only), DP-019 (over the unmaintained limit), DP-036 (AGPL, only if chosen), DP-060 (proprietary, proposed for rejection), DP-071 (proprietary engine terms).
- Latest release inside the 7-day cooldown on the day read: DP-001, DP-005 to DP-010, DP-028, DP-030, DP-031, DP-032, DP-034, DP-035, DP-037, DP-049, DP-056, DP-062, DP-063, DP-071. The pin for each is the newest release at least 7 days old on the day it is added.
- Not attested in the registry (a T3 provenance shortfall): DP-004 to DP-010, DP-018, DP-019, DP-021, DP-023, DP-027 to DP-030, DP-032, DP-034, DP-050, DP-062 (DPX-2).
- Binaries, images and actions with checksum or pin only, or UNKNOWN: DP-052, DP-053 (UNKNOWN), DP-054, DP-058, DP-059, DP-061 and DP-063 (until a verifier is accepted), DP-064 to DP-071 (DPX-2).
- Scans: none run; no lockfile exists. Vulnerability status of every entry is UNKNOWN until F-002 creates the lockfile and the scan runs.

## Proposed owner decisions

Local keys; the orchestrator allocates D- ids. Recommendation first.

| Key | Decision | Recommendation and reason | Alternatives |
| --- | --- | --- | --- |
| DPX-1 | Adopt a licence policy | Accept the three bands in the policy table: permissive licences and OFL fonts allowed; weak copyleft by a D- each time; strong or network copyleft, restricted, proprietary or unlicensed refused unless you decide after advice. Reason: without a policy every licence stays UNKNOWN and the dependency gate cannot pass | Name your own list; or ask your adviser first (nothing can be accepted meanwhile) |
| DPX-2 | Accept the T3 provenance shortfall where the publisher offers no attestation or signature: the unattested packages, and the binaries, images and actions marked "checksum only", "pin only" or UNKNOWN in the provenance table | Accept for Milestone 1 with a review before Milestone 2, relying on exact pins, integrity hashes and checksums, the 7-day cooldown and the publisher check. Reason: Payload is DECIDED (D-002) and publishes no attestation, and gitleaks, Traefik and the actions offer no signature | Refuse, which blocks Payload and therefore the decided stack |
| DPX-3 | Fonts and icons (U-019) | Replace Font Awesome Pro with Lucide (DP-049) unless the Academy holds a licence; confirm the Uthmani font's licence, or accept the open Qur'anic face DP-045 after a qualified reviewer checks its fidelity; ship "Hughs" only with a shown licence | Keep Font Awesome Pro with its licence shown; use Font Awesome Free (DP-050, attribution required) |
| DPX-4 | Accept the new runtime packages of Milestone 1 | Accept DP-001 to DP-003, DP-005 to DP-011, DP-013, DP-016, DP-017, DP-018, DP-020 to DP-023, DP-041, DP-046, DP-047 and DP-049 in one decision once DPX-1 and DPX-2 are settled, each pinned at add time under the cooldown. DP-012 is decided separately under DPX-7 | Accept per feature as each is built |
| DPX-5 | Accept the base images and the PostgreSQL major version | Accept the Node.js 24 official image on slim Debian (DP-052) and the PostgreSQL official image (DP-053), each pinned by digest, with PostgreSQL 17 on every environment, the developer PCs included, until the F-002 tests prove Payload on 18. Reason: an image carries a whole operating system into production, so it deserves its own decision (RF-A18) | PostgreSQL 18 from the start, accepting that Payload support is unproved; or another base distribution |
| DPX-6 | Accept the backup binaries | Accept restic (DP-057), verified by checksum and PGP signature; rclone (DP-058) only if DS-6 chooses a Shared Drive. Reason: the backup binary holds the encryption key and reads every table, secrets included (D-045) | Another backup tool, which then needs its own DP- entry |
| DPX-7 | Accept sharp with its LGPL-3.0-or-later native library (libvips) | Accept, using the prebuilt library unmodified and keeping its licence text and source offer with the image, because image re-encoding of uploads is a security control (architecture section 9) and sharp is the tool Payload expects. Reason for a separate decision: LGPL is weak copyleft and needs your D- under the proposed policy (RF-A18) | Ask your adviser first; or do without re-encoding (a weaker upload control) |
| DPX-8 | Accept gitleaks as the local CI's secret scanner | Accept DP-059 and install it on both developer PCs at the pinned version, verified by its published checksum. Reason: without it the local CI falls back to a narrower pattern check (infrastructure.md DSF-9) | Rely on the built-in pattern check only |

## Update records

None: nothing has been installed or updated.

## Exceptions

None granted.

## Retired

None.
