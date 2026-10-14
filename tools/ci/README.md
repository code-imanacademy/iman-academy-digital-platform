---
author: M Azim Abdul Majeed
assisted-by: Claude Code
created: 2026-09-23T10:11Z
version: 4 (2026-09-24T19:10Z: the reviewed allow-list, D-061)
---

# Local CI

Decision D-043. Until the GitHub Organization plan and a central VPS exist, each developer's PC runs the checks a CI server would run. The [pre-push](../../.githooks/pre-push) hook runs [local-ci.mjs](local-ci.mjs), and git refuses the push when a stage fails. When a central VPS exists, the same script moves there, as in the owner's other projects.

## Setup, once per clone

```sh
node tools/project-map/setup.mjs
```

This one command turns on every hook in `.githooks/`: the map hooks (D-042) and this pre-push check. It needs Node 24 (DP-052) and git, and pnpm once the application exists (DP-031). gitleaks is optional (DPX-8): when installed, the secret stage uses it.

## Stages

| Stage | What it checks | Fails when |
| --- | --- | --- |
| map-tests | `node --test` over `tools/project-map/build.test.mjs` (8), `tools/project-map/hooks.test.mjs` (6: the D-042 hooks H1 to H5 and the freshness check) and `tools/ci/local-ci.test.mjs` (6) | any of the 20 tests fails |
| map-fresh | the map rebuilt from the commit being pushed equals the committed `map/` | a commit was made with the hooks off (fix: `sh .githooks/update-map`), or the push also sends a branch that is not checked out (fix: check out each branch and push it from there, as sync-dev does) |
| secrets | the added lines of every commit being pushed, `map/` excluded. Uses gitleaks when it is installed, otherwise built-in patterns: private keys, cloud and GitHub tokens, connection strings with a password, and secret-named keys assigned a value, quoted or unquoted (`.env`, shell and YAML lines; an unquoted value counts when it mixes letters and digits and is not a placeholder). Code is not a secret: a value that is a code call (`z.string().min(1)`) or a `${...}` template is skipped. A line a person has read and judged not to be a secret, such as a made-up test value, is listed by fingerprint in [secret-allowlist.txt](secret-allowlist.txt) (D-061). The built-in set recognises fewer shapes than gitleaks, so installing gitleaks (DPX-8) is recommended | a possible secret is found. Only the file and the kind are printed, never the value |
| application | `pnpm run ci:local` (lint, type check and tests against the local database) | the script fails, or `package.json` exists without a `ci:local` script. It is skipped until the application exists (Milestone 0) |

Run it by hand at any time with `node tools/ci/local-ci.mjs`, and list the stages with `--list`. The tests are in `tools/ci/local-ci.test.mjs`.

## Rules

- When the scan flags a line that is not a secret, read it, then add the fingerprint the failure prints to `secret-allowlist.txt` with the reason. Never list a real credential: remove it from the commit and rotate it.

- Never push with `--no-verify` without the owner's approval (`.claude/skills/sync-dev/SKILL.md`, Never).
- A secret found in a commit is removed from that commit before pushing, and the credential is rotated. Deleting it in a later commit leaves it in history.
- The local CI is not branch protection. main is still reached only through a pull request the owner merges (D-004, D-043).
