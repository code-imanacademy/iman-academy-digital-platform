# Project map

Author: M Azim Abdul Majeed. Assisted-by: Claude Code. Created: 2026-09-23T07:16Z. Version: 5 (2026-09-23: graph.json is ignored, D-052).

The project map is an Obsidian-style map of the platform, organised by its screens and workflows. Each workflow shows its steps and the screens they pass through. Each screen shows its surface, route and milestone, the workflows that use it, the current-site pages it replaces, the files that specify it and, once the application exists, the route file that builds it. Underneath, every file keeps a note with its connections and its git history. The map is a core requirement of the project (owner, 23 September 2026), kept from day one.

The screens and workflows come from one spec file, the screen inventory [engineering/ux/screens.md](../../engineering/ux/screens.md), which eng-uiux owns. Change the screens by editing that file; the map follows on the next commit.

The map is committed, on every developer branch, so every clone has it and Obsidian opens it without a build (owner, 23 September 2026, D-042). It is built from the committed content only: the files of the HEAD commit and the history, never uncommitted edits. So anyone who builds at the same commit gets byte-identical notes, and a clean tree stays clean.

## Use it

```
node tools/project-map/setup.mjs            # once per clone: turn on the hooks and the map merge rule
node tools/project-map/build.mjs            # rebuild map/ from the HEAD commit and its history
node tools/project-map/build.mjs --json     # print the screens, workflows and file graph as JSON, write nothing
node --test tools/project-map/build.test.mjs
```

Open the repository root as an Obsidian vault and start at `map/Home.md`. The graph view opens on the screens, workflows and surfaces, coloured by surface. `map/Project Map.canvas` is the screen and workflow canvas: the workflows on the left, one box per surface holding its screens, and an arrow from each workflow to every screen it passes through. `map/Files.canvas` is the file canvas: one box per area, one card per file, and an arrow for each explicit link or import.

Needs Node 20 or later and git. It has no package dependencies.

## Keeping it current

After every commit, merge and rebase, the hooks in `.githooks/` ([post-commit](../../.githooks/post-commit), [post-merge](../../.githooks/post-merge) and [post-rewrite](../../.githooks/post-rewrite), each calling [update-map](../../.githooks/update-map)) rebuild the map from the new commit and, when it changed, add a separate commit "chore(map): update the project map". That commit is pushed with the rest, so every branch carries a current map. The map leaves these map-only commits out of its own history, so the update stops after one extra commit.

- Run `node tools/project-map/setup.mjs` once per clone. Git cannot switch hooks on by itself. It sets `core.hooksPath` to `.githooks` and turns on the `merge=ours` driver that `.gitattributes` names for `map/`. The sync-dev skill runs it for whoever syncs.
- Merging two branches never conflicts on `map/`: the merge keeps one side and the post-merge hook rebuilds and commits the map of the merged result.
- A checkout never rebuilds the map, so switching branches leaves the tree clean.
- The map commit is made through a temporary index. It runs no hooks and leaves anything else you have staged untouched.
- A hook never blocks git. If a build fails it prints one line; run `node tools/project-map/build.mjs` to see why.
- Uncommitted work is not in the map. Commit it, and the map follows.

## What it produces

| Path in `map/` | Holds |
| --- | --- |
| `Home.md` | Counts; the workflows; how the workflows cross the surfaces (a Mermaid diagram); the screens of each surface by milestone; gaps in the inventory; the file areas; the last 20 commits; unlinked files and broken references |
| `workflows/<name> (<id>).md` | One note per workflow: its milestone, actor and status, its steps with the screens each passes through, a Mermaid diagram of the steps, and the files that name it |
| `screens/<name> (<SCR-id>).md` | One note per screen: surface, route, milestone, users, the workflows and steps through it, the current-site pages it replaces, the route file that builds it, and the files that specify it |
| `surfaces/<surface>.md` | One note per surface: its screens with route, milestone, workflows and status |
| `Project Map.canvas` | The screen and workflow canvas |
| `Files.canvas` | The file canvas |
| `files/<path>.md` | One note per file: the screens and workflows it concerns, links out, links in, packages imported, and its recent commits |
| `packages/<name>.md` | One note per third-party package, with the files that import it |
| `changes/<YYYY-MM>.md` | Every commit in the month with the files it touched |
| `areas/<Area>.md` | The files of one area |

## How screens and workflows connect to files

| Connection | Rule |
| --- | --- |
| A workflow's steps to screens | the Screens column of each step row in the inventory |
| A file specifies a screen | the file names the screen's id (SCR-nnn), or names one of the features (F-nnn) the screen's row lists. The note shows which |
| A file specifies a workflow | the file names the workflow's id, such as J1 or J-ADM |
| A file builds a screen | a page file of the Next.js App Router (`config.json` pageFiles) whose route, without route groups, equals the screen's route. A Trust site route `trust:/x` matches the page file for `/x` |

Home lists two gaps: screens no workflow passes through, and steps that name a screen the inventory does not define.

## How file connections are found

| Kind | Found in | Rule |
| --- | --- | --- |
| import | code files | a relative `import`, `export ... from`, `require()` or dynamic `import()` that resolves to a file. Bare package names become package notes |
| link | markdown | a relative `[label](path)` link. A link to a missing file is listed under broken references |
| wikilink | markdown | `[[target]]`, resolved by path or unique file name |
| mention | any text file | a path written out, such as `engineering/scope.md`, or a unique file name with its extension |
| cites | any text file | a source alias from `config.json`, such as the word PRD pointing at the current PRD file |

One connection is kept per pair of files, the strongest kind found. The file canvas draws imports, links and wikilinks only, so it stays readable.

## Configuration

`config.json` holds the screen inventory's path (`screensFile`), the page-file pattern (`pageFiles`), the surfaces and their colours, the file areas and their colours, the paths left out and the source aliases. The generated harness copies listed in `.claude/.workspace-link.json` are left out because they describe the workspace, not this platform. `skipContent` names files that are mapped but not read for connections: the tool itself and its tests, which contain sample links.

## Safety

The build deletes and rewrites `map/` only when the folder carries its marker file `map/.generated-by-project-map`. It refuses to touch a `map/` folder it did not write. The two canvases in `map/` are generated in every clone (by the hooks and by `setup.mjs`) but not committed, because Obsidian re-saves a canvas in its own node order whenever it opens one, which would leave the tree dirty. It creates `.obsidian/app.json` and `.obsidian/graph.json` only when they do not exist, and never overwrites them. `app.json` is committed, and a change to it made in Obsidian is committed like any other change. `graph.json` is ignored (D-052), because Obsidian rewrites its zoom and panel state whenever the graph is used; each clone gets the default graph view from the build, and a change to the default is made in `defaultGraphSettings` in `build.mjs`. Every other file Obsidian writes to `.obsidian/` is per-person state and is ignored.
