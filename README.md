---
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-24T07:00Z
version: 2 (2026-09-24T07:20Z: links to the scaffold files for the project map)
---

# Iman Academy Digital Platform

The institution-owned replacement for the iman.academy WordPress site: one modular monolith built with Next.js, Payload CMS and PostgreSQL. The requirements are in `Iman_Academy_Digital_Platform_PRD_v1.0.docx`. Scope, decisions and the architecture are in `engineering/`, indexed by [features.md](engineering/features.md). Project conventions are in [CLAUDE.md](CLAUDE.md).

This is the F-002 scaffold (Milestone 0). It has the admin panel with a staff users collection ([payload.config.ts](src/payload.config.ts), with the REST routes in [route.ts](src/app/%28payload%29/api/%5B...slug%5D/route.ts)), a placeholder home page ([page.tsx](src/app/%28frontend%29/page.tsx)) and the local CI. Features arrive slice by slice, starting with S1 ([scope.md](engineering/scope.md)).

## Local development

You need Node.js 24 or later, pnpm 10.30.3 (`corepack enable` picks it up from `package.json`), Docker and git.

```sh
node tools/project-map/setup.mjs   # once per clone: git hooks, the project map and the local CI
cp .env.example .env               # then set DATABASE_PORT, DB_APP_PASSWORD and PAYLOAD_SECRET
pnpm install --frozen-lockfile
pnpm db:up                         # PostgreSQL 17 in Docker, on 127.0.0.1 only (D-055)
pnpm dev                           # http://localhost:3000, admin at /admin
```

If port 5432 is already in use (for example by a native PostgreSQL), set `DATABASE_PORT=5433` in `.env`. docker-compose.yml and the application both read it. On a fresh database, `/admin` asks you to create the first user. Use a local, synthetic account and never real staff or family data (R-041).

The admin login is Payload's own local login for now. Slice S1 replaces it with Better Auth, MFA and Google sign-in (D-017, D-034).

## Checks

Configuration: [next.config.ts](next.config.ts), [postcss.config.mjs](postcss.config.mjs) (Tailwind), [prettier.config.mjs](prettier.config.mjs) with [.prettierignore](.prettierignore), [vitest.config.mts](vitest.config.mts). The database integration test is [payload.int.test.ts](tests/int/payload.int.test.ts).

| Command | What it does |
| --- | --- |
| `pnpm lint` | ESLint with typescript-eslint |
| `pnpm typecheck` | `tsc --noEmit`, strict |
| `pnpm format:check` | Prettier over `src/`, `tests/` and the root config files |
| `pnpm test` | Vitest: unit tests beside their module, integration tests in `tests/int/` against the local database |
| `pnpm run ci:local` | all four. The pre-push hook runs it through `tools/ci/local-ci.mjs` ([README](tools/ci/README.md)), so the database must be up (`pnpm db:up`) before you push |

## Database changes

Local development pushes the schema directly (`IADP_ENV=local`). Every other environment applies migrations from `src/migrations/`, starting with [the initial schema](src/migrations/20260924_063629_initial.json). After you change a collection, run `pnpm migrate:create <name>` and commit the migration with the change. Regenerate types with `pnpm generate:types`, and regenerate the admin import map with `pnpm generate:importmap` whenever you add admin components.
