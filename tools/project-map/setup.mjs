#!/usr/bin/env node
// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-23T09:30Z | Version: 2 (2026-09-23T16:04Z: builds once, so the uncommitted canvases exist)
// One-time setup of a clone for the committed project map. Git cannot switch hooks on by itself,
// so every developer runs this once (the sync-dev skill runs it for whoever syncs):
//   core.hooksPath = .githooks   the hooks rebuild and commit the map after commits and merges
//   merge.ours.driver = true     map/ merges keep one side, then the post-merge hook rebuilds it
// Usage: node tools/project-map/setup.mjs [--check]
import { execFileSync } from 'node:child_process';

const git = (...a) => { try { return execFileSync('git', a, { encoding: 'utf8' }).trim(); } catch { return ''; } };
const want = { 'core.hooksPath': '.githooks', 'merge.ours.driver': 'true' };
const check = process.argv.includes('--check');
let missing = 0;
for (const [key, value] of Object.entries(want)) {
  const now = git('config', '--local', '--get', key);
  if (now === value) { console.log(`ok       ${key} = ${value}`); continue; }
  missing++;
  if (check) { console.log(`missing  ${key} (is "${now}", wants "${value}")`); continue; }
  execFileSync('git', ['config', '--local', key, value]);
  console.log(`set      ${key} = ${value}`);
}
if (check && missing) process.exit(1);
// The canvases are generated, not committed (.gitignore), so build once to create them in this clone.
// Only once there is a commit to build from; a failed build never fails the setup.
if (!check && git('rev-parse', '--verify', '-q', 'HEAD')) {
  try {
    execFileSync(process.execPath, [new URL('./build.mjs', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), '--quiet'], { stdio: 'inherit' });
  } catch { console.log('project-map: build failed; run node tools/project-map/build.mjs to see why'); }
}
