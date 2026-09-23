#!/usr/bin/env node
// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-23T09:30Z | Version: 1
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
