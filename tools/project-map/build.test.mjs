// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-23T07:17Z | Version: 3 (2026-09-23T15:58Z: screens and workflows replace the spec-id notes)
// Tests for the project map generator. Run: node --test tools/project-map/build.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build, globToRegExp, readHistory, loadConfig, parseScreens, routeOfPage } from './build.mjs';

const gitIn = (root, ...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));

const SCREENS = [
  '# Screens and workflows', '', '## Screens', '',
  '| Screen | Name | Surface | Route | Milestone | Users | Features | Replaces | Status |',
  '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  '| SCR-001 | Home | Public site | / | M1 | Public visitor | F-001 | / | DECIDED |',
  '| SCR-002 | Enquiry form | Public site | /enquire | M1 | Public visitor, Parent | - | /contact/ | proposed |',
  '| SCR-003 | Page editor | Staff CMS | /admin/collections/pages | M1 | Content contributor | - | - | proposed |',
  '', '## Workflows', '', '### J1 Parent enquires', '',
  'milestone: M1 | actor: Public visitor | critical: yes | status: DECIDED | source: scope.md section 13', '',
  '| Step | What happens | Screens | Features |', '| --- | --- | --- | --- |',
  '| J1.1 | Arrives from search | SCR-001 | F-001 |',
  '| J1.2 | Submits the enquiry | SCR-002, SCR-009 | - |', '',
].join('\n');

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
  w('Iman_Academy_Digital_Platform_PRD_v1.0.docx', 'binary stand-in');
  w('engineering/scope.md', '# Scope\n\n## F-001 Public website\n\nSee [requirements](requirements.md) and the PRD. Journey J1.\n');
  w('engineering/ux/screens.md', SCREENS);
  w('apps/web/src/app/(site)/page.tsx', 'export default function Page() { return null; }\n');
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

test('parses the inventory and page routes', () => {
  const { screens, workflows } = parseScreens(SCREENS);
  assert.deepEqual(screens.get('SCR-002').users, ['Public visitor', 'Parent']);
  assert.deepEqual(screens.get('SCR-003').features, []);
  assert.deepEqual(workflows[0].steps[1].screens, ['SCR-002', 'SCR-009']);
  assert.equal(routeOfPage('apps/web/src/app/(site)/programmes/[slug]/page.tsx'), '/programmes/[slug]');
  assert.equal(routeOfPage('apps/web/src/app/(site)/page.tsx'), '/');
  assert.equal(routeOfPage('apps/web/src/lib/a.ts'), null);
});

test('builds notes for screens, workflows, files, links, imports, packages and history', () => {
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
  assert.ok(has('engineering/scope.md', 'Iman_Academy_Digital_Platform_PRD_v1.0.docx', 'cites'), 'PRD alias');
  assert.ok(graph.packages.has('zod'), 'package import');
  assert.deepEqual(graph.broken.map((b) => b.target), ['nope.md'], 'broken link reported');

  // Screens and workflows from the inventory, joined to the files.
  assert.equal(graph.screens.size, 3);
  assert.deepEqual(graph.workflows.map((x) => x.id), ['J1']);
  assert.deepEqual(graph.workflows[0].steps.map((x) => x.id), ['J1.1', 'J1.2']);
  assert.equal(graph.workflows[0].meta.critical, 'yes');
  const home = out.get('screens/Home (SCR-001).md');
  assert.match(home, /J1 Parent enquires/, 'the screen lists the workflow through it');
  assert.match(home, /apps\/web\/src\/app\/\(site\)\/page\.tsx/, 'the route file builds the screen');
  assert.match(home, /engineering\/scope\.md.*\(F-001\)/, 'a file naming the screen feature specifies it');
  const wf = out.get('workflows/Parent enquires (J1).md');
  assert.match(wf, /Enquiry form/);
  assert.match(wf, /engineering\/scope\.md/, 'a file naming the workflow specifies it');
  assert.ok(out.has('surfaces/Public site.md') && out.has('surfaces/Staff CMS.md'));
  assert.match(out.get('files/engineering/scope.md.md'), /## Screens and workflows/);
  assert.deepEqual(graph.missing.map((m) => m.screen), ['SCR-009'], 'a step naming an undefined screen is reported');
  assert.match(out.get('Home.md'), /Screens no workflow passes through: .*Page editor/);
  assert.ok(![...out.keys()].some((k) => k.startsWith('ids/')), 'no spec-id notes');

  assert.equal(meta.history.length, 2);
  assert.match(out.get('files/engineering/scope.md.md'), /commits: 1/);
  assert.match(out.get('Home.md'), /2 commits/);
  assert.ok([...out.keys()].some((k) => k.startsWith('changes/')));

  const canvas = JSON.parse(out.get('Project Map.canvas'));
  assert.ok(canvas.nodes.some((n) => n.id === 'group-workflows'));
  assert.equal(canvas.edges.length, 2, 'J1 to Home and to Enquiry form; the undefined screen has no node');
  assert.ok(canvas.edges.every((e) => e.fromNode && e.toNode));
  const fileCanvas = JSON.parse(out.get('Files.canvas'));
  assert.ok(fileCanvas.nodes.some((n) => n.type === 'group'));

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
