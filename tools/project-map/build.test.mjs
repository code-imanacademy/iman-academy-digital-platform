// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-23T07:17Z | Version: 2 (2026-09-23: committed-content builds, map-only commits, the update hook)
// Tests for the project map generator. Run: node --test tools/project-map/build.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build, globToRegExp, readHistory, loadConfig } from './build.mjs';

const gitIn = (root, ...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));

function fixtureRepo() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'project-map-'));
  const w = (p, s) => { fs.mkdirSync(path.dirname(path.join(String(root), p)), { recursive: true }); fs.writeFileSync(path.join(String(root), p), s); };
  const g = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  g('init', '-q');
  g('config', 'core.autocrlf', 'false');
  g('config', 'user.email', 'test@example.invalid');
  g('config', 'user.name', 'Test');
  fs.mkdirSync(path.join(String(root), 'tools/project-map'), { recursive: true });
  fs.copyFileSync(path.join(here, 'config.json'), path.join(String(root), 'tools/project-map/config.json'));
  w('Iman_Academy_Digital_Platform_PRD_v0.3.docx', 'binary stand-in');
  w('engineering/scope.md', '# Scope\n\n## F-001 Public website\n\nSee [requirements](requirements.md) and the PRD. Open question W3.\n');
  w('engineering/requirements.md', '# Requirements\n\n- AC-001 | refs: F-001 | pages load\n\nLink to [missing](nope.md). Example only: `[x](also-missing.md)`\n\n```\n[y](fenced-missing.md)\n```\n');
  w('apps/web/src/lib/a.ts', "import { b } from './b';\nimport { z } from 'zod';\nexport const a = b;\n");
  w('apps/web/src/lib/b.ts', 'export const b = 1; // AC-001\n');
  g('add', '-A');
  g('commit', '-q', '-m', 'first');
  w('engineering/decisions.md', '# Decisions\n\n## D-001 Stack\n\nFor F-001. Written in engineering/scope.md.\n');
  g('add', '-A');
  g('commit', '-q', '-m', 'second');
  w('notes/draft.md', 'uncommitted draft\n');
  w('engineering/scope.md', '# Scope\n\nAn uncommitted edit that must not reach the map.\n');
  return root;
}

test('globToRegExp handles double star, single star, braces and basenames', () => {
  assert.ok(globToRegExp('engineering/**').test('engineering/ux/a.md'));
  assert.ok(globToRegExp('**/*.test.*').test('apps/web/x.test.ts'));
  assert.ok(globToRegExp('**/*.test.*').test('x.test.ts'));
  assert.ok(globToRegExp('*.docx').test('deep/folder/file.docx'));
  assert.ok(!globToRegExp('engineering/*').test('engineering/ux/a.md'));
  assert.ok(globToRegExp('**/docker-compose*.yml').test('docker-compose.prod.yml'));
});

test('builds notes for files, links, imports, ids, packages and history', () => {
  const root = fixtureRepo();
  const { graph, meta, out } = build(String(root));

  // Every committed file has a note; uncommitted files and the map folder itself are not mapped.
  for (const p of ['engineering/scope.md', 'engineering/requirements.md', 'engineering/decisions.md', 'apps/web/src/lib/a.ts']) {
    assert.ok(out.has(`files/${p}.md`), `missing note for ${p}`);
  }
  assert.ok(!out.has('files/notes/draft.md.md'), 'an uncommitted file is not in the map');
  assert.ok(![...graph.nodes.keys()].some((p) => p.startsWith('map/')));

  const has = (from, to, kind) => graph.edges.some((e) => e.from === from && e.to === to && e.kind === kind);
  assert.ok(has('engineering/scope.md', 'engineering/requirements.md', 'link'), 'markdown link');
  assert.ok(has('apps/web/src/lib/a.ts', 'apps/web/src/lib/b.ts', 'import'), 'relative import');
  assert.ok(has('engineering/decisions.md', 'engineering/scope.md', 'mention'), 'path mention');
  assert.ok(has('engineering/scope.md', 'Iman_Academy_Digital_Platform_PRD_v0.3.docx', 'cites'), 'PRD alias');
  assert.ok(graph.packages.has('zod'), 'package import');
  assert.deepEqual(graph.broken.map((b) => b.target), ['nope.md'], 'broken link reported');

  const f1 = graph.ids.get('F-001');
  assert.ok(f1.occurrences.some((o) => o.file === 'engineering/scope.md' && o.defines), 'F-001 defined in scope');
  assert.ok(f1.occurrences.some((o) => o.file === 'engineering/decisions.md' && !o.defines), 'F-001 mentioned in decisions');
  assert.ok(graph.ids.get('W3')?.external, 'external question id');
  assert.ok(out.has('ids/AC-001.md') && out.has('ids/D-001.md'));

  assert.equal(meta.history.length, 2);
  assert.match(out.get('files/engineering/scope.md.md'), /commits: 1/);
  assert.match(out.get('Home.md'), /2 commits/);
  assert.ok([...out.keys()].some((k) => k.startsWith('changes/')));

  const canvas = JSON.parse(out.get('Project Map.canvas'));
  assert.ok(canvas.nodes.some((n) => n.type === 'group'));
  assert.ok(canvas.edges.every((e) => e.fromNode && e.toNode));

  // Written to disk with the marker, and Obsidian settings bootstrapped.
  assert.ok(fs.existsSync(path.join(String(root), 'map/.generated-by-project-map')));
  assert.ok(fs.existsSync(path.join(String(root), 'map/Home.md')));
  assert.ok(fs.existsSync(path.join(String(root), '.obsidian/graph.json')));
});

test('is deterministic: two builds give identical output', () => {
  const root = fixtureRepo();
  const a = build(String(root), { dryRun: true }).out;
  const b = build(String(root), { dryRun: true }).out;
  assert.deepEqual([...a.entries()], [...b.entries()]);
});

test('reads committed content, not the working tree', () => {
  const root = fixtureRepo();
  const { graph } = build(String(root), { dryRun: true });
  // The committed scope.md links to requirements.md; the uncommitted edit removed that link.
  assert.ok(graph.edges.some((e) => e.from === 'engineering/scope.md' && e.to === 'engineering/requirements.md'));
});

test('a map-only commit does not change the map, so the update converges', () => {
  const root = fixtureRepo();
  const r = String(root);
  gitIn(r, 'checkout', '-q', '--', 'engineering/scope.md');
  fs.rmSync(path.join(r, 'notes'), { recursive: true, force: true });
  const first = build(r).out;
  gitIn(r, 'add', '--all', '--', 'map', '.obsidian');
  gitIn(r, 'commit', '-q', '-m', 'chore(map): update the project map');
  assert.equal(readHistory(r, loadConfig(r)).length, 2, 'the map-only commit is left out of the history');
  const second = build(r, { dryRun: true }).out;
  assert.deepEqual([...second.entries()], [...first.entries()]);
});

test('refuses to replace a map folder it did not write', () => {
  const root = fixtureRepo();
  fs.mkdirSync(path.join(String(root), 'map'));
  fs.writeFileSync(path.join(String(root), 'map/hand-written.md'), 'mine');
  assert.throws(() => build(String(root)), /Refusing to replace/);
  assert.ok(fs.existsSync(path.join(String(root), 'map/hand-written.md')));
});

test('keeps the Obsidian settings a person has changed', () => {
  const root = fixtureRepo();
  fs.mkdirSync(path.join(String(root), '.obsidian'));
  fs.writeFileSync(path.join(String(root), '.obsidian/graph.json'), '{"custom":true}');
  build(String(root));
  assert.equal(fs.readFileSync(path.join(String(root), '.obsidian/graph.json'), 'utf8'), '{"custom":true}');
});
