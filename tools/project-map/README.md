# Project map

Author: M Azim Abdul Majeed. Assisted-by: Claude Code. Created: 2026-09-23T07:16Z. Version: 1.

The project map is an Obsidian-style map of this repository. It shows every file, how the files connect, which spec ids each file defines or mentions, and the git history of each file. It is a core requirement of the project (owner, 23 September 2026), kept from day one.

Git is the record of changes. The map is a view of the working tree and the history, rebuilt from them at any time. It is not committed.

## Use it

```
node tools/project-map/build.mjs            # build map/ from the working tree and git history
node tools/project-map/build.mjs --json     # print the graph as JSON, write nothing
node --test tools/project-map/build.test.mjs
```

Open the repository root as an Obsidian vault and start at `map/Home.md`. The graph view opens filtered to `path:map/` and coloured by area. `map/Project Map.canvas` is the mind map: one box per area, one card per file, and an arrow for each explicit link or import.

Needs Node 20 or later and git. It has no package dependencies.

## Keeping it current

The hooks in `.githooks/` rebuild the map after every commit, merge, checkout and rebase. Turn them on once per clone:

```
git config core.hooksPath .githooks
```

A hook never blocks git. If a build fails it prints one line, and you run the build by hand to see why. After you write files without committing, run the build yourself when you want the map to show them. Uncommitted files appear with the tag `state/uncommitted`.

## What it produces

| Path in `map/` | Holds |
| --- | --- |
| `Home.md` | Counts, the areas and how they connect (a Mermaid diagram), spec id counts, the last 20 commits, unlinked files and broken references |
| `Project Map.canvas` | The mind map for Obsidian Canvas |
| `files/<path>.md` | One note per file: links out, links in, spec ids defined and mentioned, packages imported, and its recent commits |
| `ids/<ID>.md` | One note per spec id (F-, R-, AC-, D-, U-, A-, C-, GP-, V-, RF-, DB-, WF-, FL-, MG-, DP-, TS-) and per Open Questions id (W, PAY, FUN, SHOP, GOV, ADM): where it is defined and where it is mentioned |
| `packages/<name>.md` | One note per third-party package, with the files that import it |
| `changes/<YYYY-MM>.md` | Every commit in the month with the files it touched |
| `areas/<Area>.md` | The files of one area |

## How connections are found

| Kind | Found in | Rule |
| --- | --- | --- |
| import | code files | a relative `import`, `export ... from`, `require()` or dynamic `import()` that resolves to a file. Bare package names become package notes |
| link | markdown | a relative `[label](path)` link. A link to a missing file is listed under broken references |
| wikilink | markdown | `[[target]]`, resolved by path or unique file name |
| mention | any text file | a path written out, such as `engineering/scope.md`, or a unique file name with its extension |
| cites | any text file | a source alias from `config.json`, such as the word PRD pointing at the current PRD file |

One connection is kept per pair of files, the strongest kind found. The canvas draws imports, links and wikilinks only, so it stays readable.

A spec id counts as defined in a file when it starts a heading, a list item or a table row there. Anywhere else it is a mention.

## Configuration

`config.json` holds the areas and their colours, the paths left out, the id prefixes and the source aliases. The generated harness copies listed in `.claude/.workspace-link.json` are left out because they describe the workspace, not this platform. `skipContent` names files that are mapped but not read for connections: the tool itself and its tests, which contain sample links and ids.

## Safety

The build deletes and rewrites `map/` only when the folder carries its marker file `map/.generated-by-project-map`. It refuses to touch a `map/` folder it did not write. It creates `.obsidian/app.json` and `.obsidian/graph.json` only when they do not exist, and never overwrites a person's Obsidian settings.
