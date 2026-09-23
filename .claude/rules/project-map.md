# Project map: every file connection and change stays visible

Author: M Azim Abdul Majeed. Assisted-by: Claude Code. Created: 2026-09-23T07:17Z. Version: 1.

Why this exists. The owner made a project map a core requirement from day one (23 September 2026). The map is an Obsidian-style view of every file, its connections, the spec ids it carries and its git history. A file nobody links to, or a record nobody cites, is how a requirement quietly disappears.

- Git is the record of changes. `map/` is generated from the working tree and history by `node tools/project-map/build.mjs`, and it is never committed or edited by hand.
- Turn on the hooks once per clone with `git config core.hooksPath .githooks`. They rebuild the map after every commit, merge, checkout and rebase.
- After writing files in a session, rebuild the map before you report the work. Read `map/Home.md` for its "Unlinked files" and "Broken references" sections. A new file you wrote that shows up in either is a finding to fix or explain, not to ignore.
- Link new records to what they depend on, so the connection appears on the map. A requirement cites its PRD section, a decision cites the ids it settles, code cites the AC- ids it serves, and a test names the AC- id it covers.
- Change what the map shows by editing `tools/project-map/config.json`, never the generated notes. The tool and its tests are in `tools/project-map/`, with a README.
