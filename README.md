---
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-24T07:00Z
version: 5 (2026-09-24T16:45Z: pages, the editorial workflow and the design tokens, slice S1)
---

# Iman Academy Digital Platform

The institution-owned replacement for the iman.academy WordPress site: one modular monolith built with Next.js, Payload CMS and PostgreSQL. The requirements are in `Iman_Academy_Digital_Platform_PRD_v1.0.docx`. Scope, decisions and the architecture are in `engineering/`, indexed by [features.md](engineering/features.md). Project conventions are in [CLAUDE.md](CLAUDE.md).

This is the F-002 scaffold (Milestone 0) with staff sign-in (F-021). It has the admin panel with a staff users collection ([payload.config.ts](src/payload.config.ts), with the REST routes in [route.ts](src/app/%28payload%29/api/%5B...slug%5D/route.ts)), the public pages ([page.tsx](src/app/%28frontend%29/%5B%5B...slug%5D%5D/page.tsx)) and the local CI. Features arrive slice by slice, starting with S1 ([scope.md](engineering/scope.md)).

## Local development

You need Node.js 24 or later, pnpm 10.30.3 (`corepack enable` picks it up from `package.json`), Docker and git.

```sh
node tools/project-map/setup.mjs   # once per clone: git hooks, the project map and the local CI
cp .env.example .env               # then set DATABASE_PORT, DB_APP_PASSWORD, PAYLOAD_SECRET and AUTH_SECRET
pnpm install --frozen-lockfile
pnpm db:up                         # PostgreSQL 17 in Docker, on 127.0.0.1 only (D-055)
pnpm identity:migrate              # the sign-in tables, in their own schema "identity"
pnpm dev                           # http://localhost:3000, staff sign-in at /staff/sign-in
```

After the first time, `pnpm dev:local` does the database, sign-in tables and dev server in one step.

If port 5432 is already in use (for example by a native PostgreSQL), set `DATABASE_PORT=5433` in `.env`. docker-compose.yml and the application both read it.

## Staff sign-in

Staff sign in at `/staff/sign-in` through Better Auth ([auth.ts](src/modules/identity/auth.ts)), never through Payload's own login, which is switched off (D-034). Every staff account needs a second factor from an authenticator app before it reaches `/admin` (A-006: until roles arrive with F-022, every account counts as privileged). Google sign-in for Academy Workspace accounts turns on when the three `GOOGLE_*` keys are set (D-058).

Create the first administrator from the command line, because nobody can sign in yet:

```sh
pnpm staff:create admin@example.test "Local Admin" password admin
```

To give an existing account a role from the command line: `pnpm staff:grant <email> <role-key> [site-key]`, for example `pnpm staff:grant someone@example.test publisher main`. Role keys: `system-administrator`, `content-contributor`, `content-reviewer`, `publisher`, `trust-content-editor`. Site keys: `main`, `trust`. In normal use, an administrator assigns roles on the account in the admin panel. A second factor is required for administrators and publishers (privileged roles, A-006), not for contributors or reviewers.

With no email provider yet (U-009), the set-password link is printed to the console in local development. Open it, choose a password, sign in, and enrol the authenticator the screen shows. Use local, synthetic accounts only, never real staff or family data (R-041).

## Pages and the editorial workflow

Pages are built in the admin panel from the approved Academy blocks (text, call to action, quote, statistics) and belong to a site. A page goes Draft, In review, Approved, Published through the workflow panel on its edit screen, which stands where Payload's Publish button was: a contributor submits, a reviewer approves or returns it with a comment, a publisher publishes. Only the workflow publishes (R-046). How many reviews are needed, and whether a reviewer may also publish, are settings of the workflow in the admin panel (Workflows), not code.

To see the public site with content in local development, `pnpm demo:home` publishes a placeholder home page through the real workflow, using three synthetic demo accounts. The public site is at http://localhost:3000/.

## Checks

Configuration: [next.config.ts](next.config.ts), [postcss.config.mjs](postcss.config.mjs) (Tailwind), [prettier.config.mjs](prettier.config.mjs) with [.prettierignore](.prettierignore), [vitest.config.mts](vitest.config.mts). The database integration test is [payload.int.test.ts](tests/int/payload.int.test.ts).

| Command | What it does |
| --- | --- |
| `pnpm lint` | ESLint with typescript-eslint |
| `pnpm typecheck` | `tsc --noEmit`, strict |
| `pnpm format:check` | Prettier over `src/`, `tests/` and the root config files |
| `pnpm test` | Vitest: unit tests beside their module, integration tests in `tests/int/` against a separate local database, `<DATABASE_NAME>_test`, created on first run so your development data is never touched |
| `pnpm run ci:local` | all four. The pre-push hook runs it through `tools/ci/local-ci.mjs` ([README](tools/ci/README.md)), so the database must be up (`pnpm db:up`) before you push |

## Database changes

Local development pushes the schema directly (`IADP_ENV=local`). Every other environment applies migrations from `src/migrations/`, starting with [the initial schema](src/migrations/20260924_063629_initial.json). After you change a collection, run `pnpm migrate:create <name>` and commit the migration with the change. Regenerate types with `pnpm generate:types`, and regenerate the admin import map with `pnpm generate:importmap` whenever you add admin components.
