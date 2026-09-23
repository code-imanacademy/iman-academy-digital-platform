// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-23T10:34Z | Version: 1
// Tests for the D-042 hooks (test-strategy.md section 11, H1 to H5) and the local CI map-freshness
// stage. Each runs in a throwaway repository under the system temp folder with the real hooks
// installed by setup.mjs. Run: node --test tools/project-map/hooks.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { STAGES } from '../ci/local-ci.mjs';

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const repoRoot = path.resolve(here, '../..');
const MAP_SUBJECT = 'chore(map): update the project map';

function scratch() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'project-map-hooks-'));
  const g = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const w = (p, s) => { fs.mkdirSync(path.dirname(path.join(root, p)), { recursive: true }); fs.writeFileSync(path.join(root, p), s); };
  const copy = (p) => { fs.mkdirSync(path.dirname(path.join(root, p)), { recursive: true }); fs.copyFileSync(path.join(repoRoot, p), path.join(root, p)); fs.chmodSync(path.join(root, p), 0o755); };
  g('init', '-q', '-b', 'main');
  g('config', 'core.autocrlf', 'false');
  g('config', 'user.email', 'test@example.invalid');
  g('config', 'user.name', 'Test');
  for (const p of ['tools/project-map/build.mjs', 'tools/project-map/config.json', 'tools/project-map/setup.mjs', '.gitattributes',
    '.githooks/update-map', '.githooks/post-commit', '.githooks/post-merge', '.githooks/post-rewrite']) copy(p);
  w('engineering/scope.md', '# Scope\n\n## F-001 Public website\n');
  execFileSync(process.execPath, ['tools/project-map/setup.mjs'], { cwd: root, stdio: 'ignore' });
  g('add', '-A');
  g('commit', '-q', '-m', 'first');
  return { root, g, w };
}

const subjects = (g, n) => g('log', `-${n}`, '--format=%s').trim().split('\n');
const fresh = async (root) => STAGES.find((s) => s.key === 'map-fresh').fn(root, { head: '', pushed: [], ranges: [] });

test('H1 post-commit adds one map-only commit, and running the update again adds none', async () => {
  const { root, g, w } = scratch();
  assert.deepEqual(subjects(g, 2), [MAP_SUBJECT, 'first']);
  w('engineering/decisions.md', '# Decisions\n\n## D-001 For F-001\n');
  g('add', 'engineering/decisions.md');
  g('commit', '-q', '-m', 'second');
  assert.deepEqual(subjects(g, 3), [MAP_SUBJECT, 'second', MAP_SUBJECT]);
  assert.equal((await fresh(root)).ok, true);
  const before = g('rev-parse', 'HEAD');
  execFileSync('sh', ['.githooks/update-map'], { cwd: root, stdio: 'ignore' });
  assert.equal(g('rev-parse', 'HEAD'), before, 'the update converges: a second run adds no commit');
});

test('H2 a file staged but not committed stays staged and unchanged', () => {
  const { g, w } = scratch();
  w('engineering/scope.md', '# Scope\n\nEdited.\n');
  w('engineering/staged.md', 'staged, not committed\n');
  g('add', 'engineering/staged.md');
  g('commit', '-q', '-m', 'only scope', '--', 'engineering/scope.md');
  assert.equal(subjects(g, 1)[0], MAP_SUBJECT);
  assert.equal(g('diff', '--cached', '--name-only').trim(), 'engineering/staged.md');
  assert.equal(g('show', ':engineering/staged.md'), 'staged, not committed\n');
});

test('H3 post-merge: two branches that both changed the map merge without a map conflict', async () => {
  const { root, g, w } = scratch();
  g('switch', '-q', '-c', 'dev-a');
  w('engineering/a.md', '# A\n');
  g('add', 'engineering/a.md'); g('commit', '-q', '-m', 'a');
  g('switch', '-q', 'main');
  w('engineering/b.md', '# B\n');
  g('add', 'engineering/b.md'); g('commit', '-q', '-m', 'b');
  g('merge', '-q', '--no-edit', 'dev-a');
  assert.equal(g('diff', '--name-only', '--diff-filter=U').trim(), '');
  assert.equal(subjects(g, 1)[0], MAP_SUBJECT);
  assert.equal((await fresh(root)).ok, true);
});

test('H4 post-rewrite: after a rebase the map is rebuilt once and fresh', async () => {
  const { root, g, w } = scratch();
  g('switch', '-q', '-c', 'topic');
  w('engineering/t.md', '# T\n');
  g('add', 'engineering/t.md'); g('commit', '-q', '-m', 't');
  g('switch', '-q', 'main');
  w('engineering/m.md', '# M\n');
  g('add', 'engineering/m.md'); g('commit', '-q', '-m', 'm');
  g('switch', '-q', 'topic');
  g('rebase', '-q', 'main');
  assert.equal(g('branch', '--show-current').trim(), 'topic', 'the branch is re-attached');
  assert.equal(subjects(g, 1)[0], MAP_SUBJECT);
  assert.equal((await fresh(root)).ok, true);
});

test('H5 a failing build never blocks git', () => {
  const { g, w } = scratch();
  w('tools/project-map/config.json', '{ not json');
  g('add', 'tools/project-map/config.json');
  const out = execFileSync('git', ['commit', '-m', 'broken config'], { cwd: g('rev-parse', '--show-toplevel').trim(), encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  assert.equal(subjects(g, 1)[0], 'broken config', 'the commit succeeded and no map commit was added');
  assert.ok(typeof out === 'string');
});

test('the local CI freshness check fails on a commit made with the hooks off, and passes after update-map', async () => {
  const { root, g, w } = scratch();
  w('engineering/late.md', '# Late\n');
  g('add', 'engineering/late.md');
  g('-c', `core.hooksPath=${path.join(root, 'no-hooks')}`, 'commit', '-q', '-m', 'hooks off');
  const stale = await fresh(root);
  assert.equal(stale.ok, false);
  assert.match(stale.detail, /late\.md/);
  execFileSync('sh', ['.githooks/update-map'], { cwd: root, stdio: 'ignore' });
  assert.equal((await fresh(root)).ok, true);
});
