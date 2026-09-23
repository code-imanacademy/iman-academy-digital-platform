---
name: sync-dev
description: Bidirectional sync of the two developer branches, dev-ahmed and dev-azim, in the IADP repository, then push both. Home-preserving, so it serves either developer unchanged, and it never touches main. Use when the owner or Ahmed asks to sync, converge or share work between the developer branches.
---

# /sync-dev: converge dev-ahmed and dev-azim

Merge `dev-ahmed` and `dev-azim` into each other and push both, so each branch carries both developers' work after a single run. `main` is the protected release branch. The sync never checks it out, merges into it or pushes it. Work reaches `main` only through a pull request, and only when the owner asks (PRD section 27.2).

Adapted on 23 September 2026 from the `sync-dev-eco` skill of the code-vault project. That skill handled a parent repository with nine submodules. IADP is one repository with no submodules, so the submodule, pointer and push-permission sections were dropped. If submodules are ever added, this skill must be extended before it is used on them.

## The developers

| Developer | GitHub account | Home branch |
| --- | --- | --- |
| Ahmed Azim | `AhmedAzim` | `dev-ahmed` |
| Azim, the owner | `code-imanacademy` | `dev-azim` |

The branch `dev-ahmed` is named after Ahmed Azim. It has nothing to do with the unrelated GitHub account `dev-ahmed`, which has no access to this repository. Both collaborators can push both branches, so whoever runs the sync pushes both.

## The invariant: every run ends on the branch it started on

The skill reads the current branch (the home branch, HB). It does the merges through temporary checkouts of the other branch (PEER), then returns to HB and checks that it did. The home branch is discovered, never assumed, so the same skill works for both developers without edits.

Name the variable `HB`, never `HOME`. Reassigning `$HOME` hides `~/.gitconfig` and the credential store from git. Merge commits then fail with "Author identity unknown" and pushes fail, which is a real bug from the original project.

## Phase 1: pre-flight (stop conditions)

```bash
cd "$(git rev-parse --show-toplevel)"
git branch --show-current
git status --porcelain
git worktree list
git fetch origin
node tools/project-map/setup.mjs
```

The last line makes sure this clone keeps the committed project map current: it turns on the hooks in `.githooks/` and the `merge=ours` driver for `map/`, and changes nothing when both are already set. Every merge and commit in this sync then adds a map-only commit, "chore(map): update the project map", which is expected and is pushed with the rest. The same setup turns on the pre-push hook, so each push in the recipe first runs the local CI (`tools/ci/README.md`, D-043). A push it stops is a STOP: report the failing stage and fix it, never skip it.

Stop, report and do not work around any of these:

1. **The home branch is not `dev-ahmed` or `dev-azim`.** On `main`, the developer switches to their own branch first. On a feature branch or an `eng/WF-*` team-mode branch, that work reaches the pair through its own merge or pull request, not through this sync. First run only: if the developer's branch does not exist anywhere yet, create it from `main` with `git switch -c <home> origin/main` (owner's go-ahead), then run the sync.
2. **The working tree is dirty** (any line from `git status --porcelain`). Ask the developer to commit or stash first. Never stash, reset or clean on their behalf.
3. **A merge, rebase or cherry-pick is already in progress** (`git status` says so). Finish or abort it with the developer first.
4. **Another session is working in this tree.** Before each checkout, confirm the branch and the clean tree again. Stop if HEAD moved under you.

## Phase 2: assess

```bash
for b in dev-ahmed dev-azim; do
  echo "$b: local=$(git rev-parse --short "$b" 2>/dev/null || echo none) origin=$(git rev-parse --short "origin/$b" 2>/dev/null || echo none)"
done
git rev-list --left-right --count origin/dev-ahmed...origin/dev-azim 2>/dev/null
```

The last line prints two numbers: commits on `dev-ahmed` that `dev-azim` lacks, then commits on `dev-azim` that `dev-ahmed` lacks. State them in words before acting. If both are 0 and nothing is unpushed, report "already in sync" and stop.

## Phase 3: the recipe

Paste this function into a Bash shell and run `sync_pair`. It returns (never exits) at the first problem, with a message naming the step.

```bash
sync_pair() {
  local HB PEER
  cd "$(git rev-parse --show-toplevel)" || return 1
  HB="$(git branch --show-current)"
  case "$HB" in
    dev-ahmed) PEER=dev-azim ;;
    dev-azim)  PEER=dev-ahmed ;;
    *) echo "STOP: on '$HB'. Switch to dev-ahmed or dev-azim first."; return 1 ;;
  esac
  [ -z "$(git status --porcelain)" ] || { echo "STOP: working tree is dirty."; return 1; }
  git fetch -q origin || { echo "STOP: fetch failed."; return 1; }

  # 0) Absorb origin/HB into HB first, so HB carries everything already pushed on its own line.
  if git show-ref -q --verify "refs/remotes/origin/$HB"; then
    git merge --no-edit "origin/$HB" || { echo "CONFLICT at step 0 on $HB. Resolve, commit, then continue from step 1."; return 1; }
  fi

  # 1) Converge PEER = origin/PEER + HB, and push it.
  if ! git show-ref -q --verify "refs/heads/$PEER"; then
    if git show-ref -q --verify "refs/remotes/origin/$PEER"; then git branch "$PEER" "origin/$PEER"; else git branch "$PEER" "$HB"; fi
  fi
  git checkout -q "$PEER" || { echo "STOP: could not check out $PEER."; return 1; }
  if git show-ref -q --verify "refs/remotes/origin/$PEER"; then
    git merge --no-edit "origin/$PEER" || { echo "CONFLICT at step 1a on $PEER. Resolve, commit, continue from step 1b, then return to $HB."; return 1; }
  fi
  git merge --no-edit "$HB" || { echo "CONFLICT at step 1b on $PEER. Resolve, commit, push $PEER, then return to $HB and continue from step 2."; return 1; }
  git push -q -u origin "$PEER" || { git checkout -q "$HB"; echo "STOP: push of $PEER failed. Back on $HB."; return 1; }

  # 2) Return to HB and take PEER. After step 1 this is always a fast-forward.
  git checkout -q "$HB" || { echo "STOP: could not return to $HB."; return 1; }
  git merge --ff-only "$PEER" || { echo "STOP: $HB did not fast-forward to $PEER. Something moved $HB during the run."; return 1; }
  git push -q -u origin "$HB" || { echo "STOP: push of $HB failed."; return 1; }

  # 3) Verify.
  [ "$(git branch --show-current)" = "$HB" ] || { echo "FAIL: not on $HB."; return 1; }
  git fetch -q origin
  echo "home=$HB dev-ahmed=$(git rev-parse --short origin/dev-ahmed) dev-azim=$(git rev-parse --short origin/dev-azim) dirty=$(git status --porcelain | wc -l)"
}
```

**Conflicts.** `git checkout` is refused while the index has conflicts, so a conflict stops the function where it stands. Resolve each file (table below), `git add` it, `git commit --no-edit`, then continue from the step the message names. If it cannot be resolved now, run `git merge --abort`. Then `git checkout <HB>`, and report the sync as NOT DONE. Never end a turn on the other branch or in the middle of a merge. A clean tree on PEER is still a failure.

## Phase 4: verify

A completed sync ends with all of these, taken from the function's last line and `git status`:

- the current branch is the home branch recorded in Phase 1;
- `origin/dev-ahmed` and `origin/dev-azim` point to the same commit. After step 2 they always do, so different hashes mean someone pushed during the run: fetch and run the sync again;
- no unmerged paths, and `dirty=0`;
- `main` did not move: `git rev-parse origin/main` is unchanged from Phase 1.

## Resolving conflicts in this project

| Files | Preference |
| --- | --- |
| Application code (`.ts`, `.tsx`) | Keep both sides' intent. Re-run the type check and tests on the merged result before committing. |
| Payload collections and database migrations | Combine additively and never drop a field or a collection. Keep both migration files. If two migrations change the same table, stop and route to `eng-data`. |
| `package.json` and the lockfile | Merge `package.json` by hand, then regenerate the lockfile with the project's package manager. Never hand-merge a lockfile. |
| `map/` (the generated project map) | Never resolve by hand. With the setup above, a merge keeps one side and the post-merge hook rebuilds and commits the map. If a conflict does appear (the setup was missing), take either side, finish the merge, then run `node tools/project-map/setup.mjs` and `node tools/project-map/build.mjs` and commit `map/`. |
| `engineering/` records | Append-only: keep both developers' entries. If two workflow records claim the same id, stop and ask the owner. |
| `CLAUDE.md`, `.claude/rules/` | Combine both sides' text. |
| `.claude/agents/`, generated `.claude/skills/` (files with a "Generated by" marker) | Take either side, then on the owner's machine run `link-workspace.mjs --apply --project IADP` so the copy matches the workspace source again. |
| `.docx` specification files | Binary and cannot be merged. Stop and ask the owner which version is current. |

Write commit messages and any documents you touch without em dashes or en dashes. Use commas, colons or parentheses.

## Never

- Never check out, merge into or push `main`, and never open a pull request to it unless the owner asks.
- Never force-push (`--force` or `--force-with-lease`), `reset --hard`, `clean`, stash on someone's behalf or skip hooks (`--no-verify`) without the owner's explicit approval.
- Never `exit` inside the recipe. It kills the whole shell and leaves a half-finished sync.
- Never leave the repository on the other branch or mid-merge.

## Arguments

None needed. `check` runs Phases 1 and 2 only and reports divergence without merging or pushing.
