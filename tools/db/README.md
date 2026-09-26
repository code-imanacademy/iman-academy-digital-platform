---
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-24T12:40Z
version: 3 (2026-09-24T14:15Z: no sign-in data, D-062; decision ids after the merge with dev-ahmed)
---

# Staging database copy

From 2026-09-26 the staging database is `iadp_staging`, built only by migrations; `iadp` on the same server is Ahmed Azim's development database (D-075). A PC set up before that date changes `IADP_PULL_SOURCE_DB` in its `.env` from `iadp` to `iadp_staging`.

Decisions D-064, D-065 and D-062. The main staging database lives on Ahmed Azim's PC. [pull-staging.mjs](pull-staging.mjs) replaces the local copy on the owner's PC with a fresh one over the office LAN. Nothing flows back, so work that must survive lives in code, migrations or seed scripts in git, never only in the local copy.

## Setup, once per PC

1. The PostgreSQL client tools, of the same major version as the source or newer, on the PATH, or their folder in `IADP_PULL_PG_BIN`.
2. The git-ignored `.env` at the repository root names the source. Addresses are never committed (infrastructure.md section 4):
   ```
   IADP_PULL_SOURCE_HOST=<the source PC's LAN address>
   IADP_PULL_SOURCE_PORT=<its PostgreSQL port>
   IADP_PULL_SOURCE_DB=iadp_staging
   IADP_PULL_SOURCE_USER=iadp_sync
   ```
   The target defaults to database `iadp` as user `postgres` on `localhost:5432`; override with `IADP_PULL_TARGET_*`. The target must be this machine: the script refuses any other host.
3. Both passwords in the PostgreSQL password file (`%APPDATA%\postgresql\pgpass.conf` on Windows, `~/.pgpass` elsewhere), one line each: the source's read-only user and the local administrator. The script never reads, prints or passes a password.
4. On the source, the read-only user may read the `public` schema only: `SELECT` on its tables and sequences, and the same by default privileges for new ones. It is never granted the `identity` schema or `pg_read_all_data` (D-062). The source's firewall admits only this PC on that port.

## Run

```sh
node tools/db/pull-staging.mjs
```

It stops at the first failure, and the local database is replaced only after the download has succeeded. The `identity` schema (password hashes, sessions, second-factor secrets) is neither read nor copied (D-062); no public table refers to it, so the copy restores without it. At the end it compares every table's row count with the source and fails on any difference.

## Schedule (the owner's PC)

The Windows scheduled task "IADP pull staging database" runs the copy every 30 minutes while the owner is logged in, with no window, through `%LOCALAPPDATA%\IADP\pull-staging-task.cmd`. Each run appends to `%LOCALAPPDATA%\IADP\pull-staging.log`. A run is skipped while the previous one is still going, and a failed run (the source PC off, for example) leaves the local copy unchanged.

- Run it now: `Start-ScheduledTask -TaskName 'IADP pull staging database'`, or `node tools/db/pull-staging.mjs` from the repository root.
- Pause or resume: `Disable-ScheduledTask` or `Enable-ScheduledTask` with the same `-TaskName`.
- Last result and next run: `Get-ScheduledTaskInfo -TaskName 'IADP pull staging database'`.
- The local copy is replaced every 30 minutes, which ends any open connection to it. Pause the task while working against the local database.
