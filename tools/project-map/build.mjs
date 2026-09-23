#!/usr/bin/env node
// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-23T07:17Z | Version: 3 (2026-09-23T15:55Z: organised by screens and workflows; the spec-id notes are dropped)
// Project map generator. Builds an Obsidian-style map of the platform organised by its screens
// and workflows, read from the screen inventory (config.screensFile). Every workflow links the
// screens its steps pass through; every screen links the workflows that use it, the files that
// specify it and, once the application exists, the route file that builds it. Underneath, every
// file keeps a note with its connections and git history. Output goes to config.outDir (map/).
// It reads the files of the HEAD commit, never the working tree, and it leaves out commits that
// touch only the map itself. So every developer who builds at the same commit gets byte-identical
// output, and committing the map does not change the map. Zero dependencies: Node 20+ and git.
//
// Usage: node tools/project-map/build.mjs [--root <dir>] [--quiet] [--json]
//   --root   repository root (default: the git top level of the current directory)
//   --quiet  print one summary line only
//   --json   print the computed graph as JSON on stdout and write nothing

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MARKER = '.generated-by-project-map';
const TEXT_EXT = new Set([
  'md', 'mdx', 'txt', 'json', 'jsonl', 'yml', 'yaml', 'toml', 'ts', 'tsx', 'js', 'jsx', 'mjs', 'cjs',
  'css', 'scss', 'html', 'svg', 'sql', 'sh', 'ps1', 'csv', 'env', 'example', 'gitignore', 'gitattributes',
  'prisma', 'graphql', 'xml', 'conf', 'ini', 'dockerfile',
]);
const KIND_RANK = { import: 0, link: 1, wikilink: 2, mention: 3, cites: 4 };
const CODE_EXT = new Set(['ts', 'tsx', 'js', 'jsx', 'mjs', 'cjs']);
const RESOLVE_EXT = ['', '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.json', '.md',
  '/index.ts', '/index.tsx', '/index.js', '/index.mjs'];
const FEATURE_RE = /\bF-\d{3}\b/g;
const SCREEN_RE = /\bSCR-\d{3}\b/g;

// ---------- small helpers ----------

export function globToRegExp(glob) {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*') {
      if (glob[i + 1] === '*') {
        const slash = glob[i + 2] === '/';
        re += slash ? '(?:.*/)?' : '.*';
        i += slash ? 2 : 1;
      } else re += '[^/]*';
    } else if (c === '?') re += '[^/]';
    else if (c === '{') {
      const end = glob.indexOf('}', i);
      re += '(?:' + glob.slice(i + 1, end).split(',').map(escapeRe).join('|') + ')';
      i = end;
    } else re += escapeRe(c);
  }
  // A pattern without a slash matches the basename anywhere, like .gitignore.
  return new RegExp(glob.includes('/') ? `^${re}$` : `^(?:.*/)?${re}$`);
}

function escapeRe(s) { return s.replace(/[.+^${}()|[\]\\]/g, '\\$&'); }

function git(root, args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
}

function extOf(p) {
  const base = path.posix.basename(p).toLowerCase();
  if (base === 'dockerfile') return 'dockerfile';
  const i = base.lastIndexOf('.');
  return i <= 0 ? (base.startsWith('.') ? base.slice(1) : '') : base.slice(i + 1);
}

function noteName(p) { return `${p}.md`; }              // map/files/<path>.md keeps every note unique
function fileLink(p, label) { return `[[files/${noteName(p)}|${label ?? path.posix.basename(p)}]]`; }
function safeName(s) { return s.replace(/[\\/:*?"<>|#^[\]]/g, '-').replace(/\s+/g, ' ').trim(); }
function screenNote(s) { return `screens/${safeName(`${s.name} (${s.id})`)}`; }
function workflowNote(w) { return `workflows/${safeName(`${w.name} (${w.id})`)}`; }
function surfaceNote(name) { return `surfaces/${safeName(name)}`; }
function screenLink(s) { return `[[${screenNote(s)}|${s.name}]]`; }
function workflowLink(w) { return `[[${workflowNote(w)}|${w.id} ${w.name}]]`; }
function relFromNote(notePath, target) {
  return path.posix.relative(path.posix.dirname(notePath), target).split(' ').join('%20');
}

// ---------- inputs ----------

export function loadConfig(root) {
  try { return JSON.parse(git(root, ['show', 'HEAD:tools/project-map/config.json'])); } catch { /* not committed yet */ }
  const own = path.join(path.dirname(fileURLToPath(import.meta.url)), 'config.json');
  const inRoot = path.join(root, 'tools/project-map/config.json');
  const file = fs.existsSync(inRoot) ? inRoot : own;
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

// The paths the map itself owns: its output folder and the Obsidian settings.
export function isMapPath(p, config) {
  return p === config.outDir || p.startsWith(`${config.outDir}/`) || p.startsWith('.obsidian/');
}

// Reads blobs by sha in one git process. Returns sha -> Buffer.
function readBlobs(root, shas) {
  const out = new Map();
  if (!shas.length) return out;
  const buf = execFileSync('git', ['cat-file', '--batch'], { cwd: root, input: shas.join('\n') + '\n', maxBuffer: 1024 * 1024 * 1024 });
  let i = 0;
  while (i < buf.length) {
    const nl = buf.indexOf(10, i);
    const [sha, type, size] = buf.slice(i, nl).toString('utf8').split(' ');
    const n = Number(size);
    if (type === 'missing' || Number.isNaN(n)) { i = nl + 1; continue; }
    out.set(sha, buf.slice(nl + 1, nl + 1 + n));
    i = nl + 1 + n + 1;
  }
  return out;
}

// Lists the files of the HEAD commit, with their blob sha and size.
export function listFiles(root, config) {
  let out = '';
  try { out = git(root, ['ls-tree', '-r', '-z', '--long', 'HEAD']); } catch { return { files: [], blobs: new Map(), untracked: new Set(), generatedHarness: 0 }; }
  const blobs = new Map();
  for (const entry of out.split('\0').filter(Boolean)) {
    const tab = entry.indexOf('\t');
    const [, type, sha, size] = entry.slice(0, tab).trim().split(/\s+/);
    if (type !== 'blob') continue;
    blobs.set(entry.slice(tab + 1), { sha, size: Number(size) });
  }
  const excludes = config.exclude.map(globToRegExp);
  let generated = new Set();
  if (config.excludeGeneratedHarness && blobs.has(config.excludeGeneratedHarness)) {
    const link = readBlobs(root, [blobs.get(config.excludeGeneratedHarness).sha]).get(blobs.get(config.excludeGeneratedHarness).sha);
    generated = new Set(Object.keys(JSON.parse(link.toString('utf8')).files ?? {}));
    generated.add(config.excludeGeneratedHarness);
  }
  const files = [...blobs.keys()]
    .filter((p) => !isMapPath(p, config))
    .filter((p) => !excludes.some((re) => re.test(p)))
    .filter((p) => !generated.has(p))
    .sort();
  return { files, blobs, untracked: new Set(), generatedHarness: generated.size };
}

export function readHistory(root, config) {
  let out = '';
  try {
    out = git(root, ['log', '--reverse', '-M', '--numstat', '--format=%x1e%H%x1f%h%x1f%aI%x1f%an%x1f%s']);
  } catch { return []; }  // a repository with no commits yet
  const commits = [];
  for (const block of out.split('\x1e').filter((b) => b.trim())) {
    const [head, ...rest] = block.split('\n');
    const [sha, short, date, author, subject] = head.split('\x1f');
    const files = [];
    for (const line of rest) {
      const m = line.match(/^(\d+|-)\t(\d+|-)\t(.+)$/);
      if (!m) continue;
      files.push({ path: renameTarget(m[3]), from: renameSource(m[3]), added: m[1], deleted: m[2] });
    }
    // A commit that touches only the map is the map recording itself; leave it out, or every map commit would change the map.
    if (config && files.length && files.every((x) => isMapPath(x.path, config))) continue;
    commits.push({ sha, short, date, author, subject, files });
  }
  return commits;
}

// git numstat shows renames as "a => b" or "dir/{a => b}/c".
function renameTarget(s) {
  if (!s.includes(' => ')) return s;
  if (s.includes('{')) return s.replace(/\{[^}]* => ([^}]*)\}/, '$1').replace('//', '/');
  return s.split(' => ')[1];
}
function renameSource(s) {
  if (!s.includes(' => ')) return null;
  if (s.includes('{')) return s.replace(/\{([^}]*) => [^}]*\}/, '$1').replace('//', '/');
  return s.split(' => ')[0];
}

// ---------- the screen inventory ----------

// Parses the screen inventory (engineering/ux/screens.md). The format is a contract with that file:
// a "## Screens" table whose rows start with SCR-nnn, and under "## Workflows" one "### <id> <name>"
// heading per workflow, a "key: value | key: value" line, and a step table whose rows start with
// the workflow id. Anything else in the file is prose and is ignored.
export function parseScreens(text) {
  const screens = new Map();
  const workflows = [];
  const list = (c) => (!c || c === '-' ? [] : c.split(',').map((x) => x.trim()).filter(Boolean));
  let section = '';
  let wf = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    const h3 = /^###\s+(\S+)\s+(.+)$/.exec(line);
    if (h3) {
      wf = section === 'workflows' ? { id: h3[1], name: h3[2].trim(), meta: {}, steps: [] } : null;
      if (wf) workflows.push(wf);
      continue;
    }
    const h2 = /^##\s+(.+)$/.exec(line);
    if (h2) { section = h2[1].trim().toLowerCase(); wf = null; continue; }
    if (!line.startsWith('|')) {
      if (wf && !wf.steps.length && /^[a-z][a-z -]*:\s/i.test(line)) {
        for (const part of line.split('|')) {
          const i = part.indexOf(':');
          if (i > 0) wf.meta[part.slice(0, i).trim().toLowerCase()] = part.slice(i + 1).trim();
        }
      }
      continue;
    }
    const cells = line.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
    if (section === 'screens' && /^SCR-\d{3}$/.test(cells[0])) {
      const [id, name, surface, route, milestone, users, features, replaces, status] = cells;
      screens.set(id, { id, name, surface, route, milestone, users: list(users), features: list(features), replaces: list(replaces), status });
    } else if (wf && cells[0].startsWith(wf.id)) {
      const [id, what, scr, features] = cells;
      wf.steps.push({ id, what, screens: list(scr), features: list(features) });
    }
  }
  return { screens, workflows };
}

// The route a Next.js App Router page file serves: the segments after "app/", without route
// groups "(x)" and parallel slots "@x". apps/web/src/app/(site)/donate/page.tsx serves /donate.
export function routeOfPage(p) {
  const parts = p.split('/');
  const at = parts.lastIndexOf('app');
  if (at < 0) return null;
  const segs = parts.slice(at + 1, -1).filter((s) => !/^\(.*\)$/.test(s) && !s.startsWith('@'));
  return '/' + segs.join('/');
}

// ---------- analysis ----------

export function analyse(root, config, files, history, blobs = new Map()) {
  const fileSet = new Set(files);
  const byBase = new Map();
  for (const f of files) {
    const b = path.posix.basename(f);
    byBase.set(b, byBase.has(b) ? null : f);            // null marks an ambiguous basename
  }
  const groups = config.groups.map((g) => ({ ...g, res: g.match.map(globToRegExp) }));
  const skip = (config.skipContent ?? []).map(globToRegExp);
  const pageRes = (config.pageFiles ?? []).map(globToRegExp);
  const aliases = (config.sourceAliases ?? []).filter((a) => fileSet.has(a.file))
    .map((a) => ({ re: new RegExp(a.pattern), file: a.file }));

  const nodes = new Map();
  const edges = [];                                     // { from, to, kind }
  const packages = new Map();                           // package name -> Set(files)
  const broken = [];                                    // { from, target, line }
  const mentions = new Map();                           // file -> { features, screens, workflows } (Sets)

  const textShas = files.filter((f) => TEXT_EXT.has(extOf(f)) && (blobs.get(f)?.size ?? Infinity) <= config.maxTextBytes).map((f) => blobs.get(f).sha);
  const contents = readBlobs(root, [...new Set(textShas)]);
  const readText = (f) => (contents.get(blobs.get(f)?.sha) ?? Buffer.alloc(0)).toString('utf8');

  const inventory = config.screensFile && fileSet.has(config.screensFile)
    ? parseScreens(readText(config.screensFile)) : { screens: new Map(), workflows: [] };
  const wfIds = inventory.workflows.map((w) => w.id).sort((a, b) => b.length - a.length);
  const workflowRe = wfIds.length ? new RegExp(`(?<![A-Za-z0-9-])(${wfIds.map(escapeRe).join('|')})(?![A-Za-z0-9-])`, 'g') : null;

  for (const f of files) {
    const stat = { size: blobs.get(f)?.size ?? 0 };
    const ext = extOf(f);
    const group = groups.find((g) => g.res.some((re) => re.test(f))) ?? groups[groups.length - 1];
    const node = { path: f, ext, bytes: stat.size, lines: null, group: group.name, tag: group.tag, text: TEXT_EXT.has(ext) };
    if (pageRes.some((re) => re.test(f))) node.route = routeOfPage(f);
    nodes.set(f, node);
    if (!node.text || stat.size > config.maxTextBytes) continue;
    if (skip.some((re) => re.test(f))) { node.lines = readText(f).split(/\r?\n/).length; continue; }
    const isMarkdown = ext === 'md' || ext === 'mdx';
    const content = readText(f);
    const lines = content.split(/\r?\n/);
    node.lines = lines.length;
    const found = { features: new Set(), screens: new Set(), workflows: new Set() };
    // One edge per target file, keeping the strongest kind of connection found.
    const seen = new Map();
    const add = (to, kind, lineNo) => {
      if (to === f) return;
      const prev = seen.get(to);
      if (!prev) {
        const e = { from: f, to, kind, line: lineNo };
        seen.set(to, e);
        edges.push(e);
      } else if (KIND_RANK[kind] < KIND_RANK[prev.kind]) {
        prev.kind = kind;
        prev.line = lineNo;
      }
    };

    let inFence = false;
    lines.forEach((text, i) => {
      const lineNo = i + 1;
      if (isMarkdown && /^\s*(```|~~~)/.test(text)) inFence = !inFence;
      // Link syntax inside code blocks and inline code is an example, not a link.
      const prose = isMarkdown && !inFence ? text.replace(/`[^`]*`/g, '') : '';
      // Markdown links [label](target), in markdown files only.
      for (const m of prose.matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)) {
        const t = m[1];
        if (/^[a-z]+:/i.test(t)) continue;               // http:, mailto:, and so on
        const r = resolveRelative(f, decodeURI(t), fileSet);
        if (r) add(r, 'link', lineNo); else if (!t.startsWith('/')) broken.push({ from: f, target: t, line: lineNo });
      }
      // Wikilinks [[target]] or [[target|label]].
      for (const m of prose.matchAll(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]/g)) {
        const t = m[1].trim();
        const r = fileSet.has(t) ? t : fileSet.has(`${t}.md`) ? `${t}.md` : byBase.get(t) ?? byBase.get(`${t}.md`);
        if (r) add(r, 'wikilink', lineNo);
      }
      // Code imports.
      if (CODE_EXT.has(ext)) {
        for (const m of text.matchAll(/(?:import|export)[^'"`]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|require\(\s*['"]([^'"]+)['"]\s*\)|^\s*import\s+['"]([^'"]+)['"]/g)) {
          const spec = m[1] ?? m[2] ?? m[3] ?? m[4];
          if (spec.startsWith('.') || spec.startsWith('/')) {
            const r = resolveRelative(f, spec, fileSet);
            if (r) add(r, 'import', lineNo); else broken.push({ from: f, target: spec, line: lineNo });
          } else if (!spec.startsWith('node:')) {
            const pkg = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0];
            if (!packages.has(pkg)) packages.set(pkg, new Set());
            packages.get(pkg).add(f);
          }
        }
      }
      // Paths written out in prose or backticks, relative to the repository root.
      for (const m of text.matchAll(/[A-Za-z0-9_.@-]+(?:\/[A-Za-z0-9_.@-]+)*\.[A-Za-z0-9]{1,10}/g)) {
        const t = m[0].replace(/^\.\//, '');
        if (fileSet.has(t)) { add(t, 'mention', lineNo); continue; }
        if (!t.includes('/')) {
          const b = byBase.get(t);
          if (b) add(b, 'mention', lineNo);
        }
      }
      // Source aliases such as "PRD" pointing at the current specification document.
      for (const a of aliases) if (a.re.test(text)) add(a.file, 'cites', lineNo);
      // What the file says about the platform: features, screens and workflows it names.
      for (const m of text.matchAll(FEATURE_RE)) found.features.add(m[0]);
      for (const m of text.matchAll(SCREEN_RE)) found.screens.add(m[0]);
      if (workflowRe) for (const m of text.matchAll(workflowRe)) found.workflows.add(m[1]);
    });
    mentions.set(f, found);
  }

  // History per file.
  const fileHistory = new Map();
  for (const c of history) {
    for (const ch of c.files) {
      const target = ch.path;
      if (!fileHistory.has(target)) fileHistory.set(target, []);
      fileHistory.get(target).push({ ...c, added: ch.added, deleted: ch.deleted, from: ch.from });
      if (ch.from && fileHistory.has(ch.from)) {
        fileHistory.set(target, [...fileHistory.get(ch.from), ...fileHistory.get(target)]);
      }
    }
  }

  return { nodes, edges, packages, broken, fileHistory, mentions, ...relate(inventory, nodes, mentions, config) };
}

// Joins the inventory to the files: which files specify each screen and workflow, and which
// page files build each screen.
function relate(inventory, nodes, mentions, config) {
  const { screens, workflows } = inventory;
  const screenFiles = new Map([...screens.keys()].map((id) => [id, []]));   // id -> [{ file, via }]
  const screenCode = new Map([...screens.keys()].map((id) => [id, []]));    // id -> [file]
  const workflowFiles = new Map(workflows.map((w) => [w.id, []]));          // id -> [file]
  const screenWorkflows = new Map([...screens.keys()].map((id) => [id, []])); // id -> [{ workflow, step }]
  const missing = [];                                                        // step cites a screen not in the table
  for (const w of workflows) for (const s of w.steps) for (const id of s.screens) {
    if (screenWorkflows.has(id)) screenWorkflows.get(id).push({ workflow: w, step: s });
    else missing.push({ workflow: w.id, step: s.id, screen: id });
  }
  for (const [f, m] of mentions) {
    if (f === config.screensFile) continue;           // the inventory itself names everything
    for (const [id, s] of screens) {
      const direct = m.screens.has(id);
      const via = s.features.filter((x) => m.features.has(x));
      if (direct || via.length) screenFiles.get(id).push({ file: f, direct, via });
    }
    for (const w of workflows) if (m.workflows.has(w.id)) workflowFiles.get(w.id).push(f);
  }
  const routes = new Map();
  for (const s of screens.values()) {
    const r = (s.route ?? '').replace(/^trust:/, '');
    if (!routes.has(r)) routes.set(r, []);
    routes.get(r).push(s.id);
  }
  for (const n of nodes.values()) if (n.route != null) for (const id of routes.get(n.route) ?? []) screenCode.get(id).push(n.path);
  const byStrength = (a, b) => (b.direct - a.direct) || (b.via.length - a.via.length) || a.file.localeCompare(b.file);
  for (const list of screenFiles.values()) list.sort(byStrength);
  return { screens, workflows, screenFiles, screenCode, workflowFiles, screenWorkflows, missing };
}

function resolveRelative(from, target, fileSet) {
  const base = target.startsWith('/') ? target.slice(1) : path.posix.join(path.posix.dirname(from), target);
  const norm = path.posix.normalize(base);
  for (const e of RESOLVE_EXT) if (fileSet.has(norm + e)) return norm + e;
  return null;
}

// ---------- rendering ----------

export function render(root, config, graph, meta) {
  const { nodes, edges, packages, fileHistory, screens, workflows, screenFiles, screenCode, workflowFiles, screenWorkflows } = graph;
  const out = new Map();                                // relative path inside outDir -> content
  const outgoing = groupBy(edges, (e) => e.from);
  const incoming = groupBy(edges, (e) => e.to);
  const pkgsByFile = new Map();
  for (const [pkg, fs_] of packages) for (const f of fs_) {
    if (!pkgsByFile.has(f)) pkgsByFile.set(f, []);
    pkgsByFile.get(f).push(pkg);
  }
  // The reverse view for file notes: which screens and workflows each file concerns.
  const fileScreens = new Map();
  const fileWorkflows = new Map();
  const push = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
  for (const [id, list] of screenFiles) for (const x of list) push(fileScreens, x.file, screens.get(id));
  for (const [id, list] of screenCode) for (const f of list) push(fileScreens, f, screens.get(id));
  for (const w of workflows) for (const f of workflowFiles.get(w.id)) push(fileWorkflows, f, w);
  const surfaceTag = (name) => (config.surfaces ?? []).find((s) => s.name === name)?.tag ?? safeName(name).toLowerCase().replace(/ /g, '-');

  // One note per screen.
  for (const s of screens.values()) {
    const uses = screenWorkflows.get(s.id);
    const specs = screenFiles.get(s.id);
    const code = screenCode.get(s.id);
    const body = [
      '---', `screen: "${s.id}"`, `surface: "${s.surface}"`, `route: "${s.route}"`, `milestone: "${s.milestone}"`, `status: "${s.status}"`,
      `tags: [screen, surface/${surfaceTag(s.surface)}, milestone/${(s.milestone || 'none').toLowerCase()}]`, '---',
      `# ${s.name}`, '',
      `A screen of the [[${surfaceNote(s.surface)}|${s.surface}]], route \`${s.route}\`, ${s.milestone}, ${s.status}. Defined in ${fileLink(config.screensFile, 'the screen inventory')}.`, '',
      `Users: ${s.users.length ? s.users.join(', ') : 'not stated'}.`, '',
      '## Workflows through this screen', '',
      ...(uses.length ? uniqLines(uses.map(({ workflow: w, step }) => `- ${workflowLink(w)}, step ${step.id}: ${step.what}`)) : ['- none yet']),
      '', '## Replaces on the current site', '',
      ...(s.replaces.length ? s.replaces.map((r) => `- \`${r}\``) : ['- nothing (a new screen)']),
      '', '## Built in', '',
      ...(code.length ? code.map((f) => `- ${fileLink(f, f)}`) : ['- no route file yet']),
      '', '## Specified in', '',
      `Features: ${s.features.length ? s.features.join(', ') : 'none listed'}.`, '',
      ...(specs.length ? specs.map((x) => `- ${fileLink(x.file, x.file)}${x.direct ? ' (names this screen)' : ''}${x.via.length ? ` (${x.via.join(', ')})` : ''}`) : ['- no file names this screen or its features']),
      '',
    ];
    out.set(`${screenNote(s)}.md`, body.join('\n'));
  }

  // One note per workflow.
  for (const w of workflows) {
    const stepScreens = uniqLines(w.steps.flatMap((st) => st.screens)).filter((id) => screens.has(id));
    const mid = (x) => x.replace(/[^A-Za-z0-9]/g, '_');
    const body = [
      '---', `workflow: "${w.id}"`, ...Object.entries(w.meta).map(([k, v]) => `${k.replace(/\s+/g, '_')}: "${v.replace(/"/g, "'")}"`),
      `tags: [workflow, milestone/${(w.meta.milestone || 'none').toLowerCase()}]`, '---',
      `# ${w.id} ${w.name}`, '',
      Object.entries(w.meta).map(([k, v]) => `${k[0].toUpperCase()}${k.slice(1)}: ${v}.`).join(' '), '',
      '## Steps', '',
      ...w.steps.map((st, i) => `${i + 1}. **${st.id}** ${st.what}. Screens: ${st.screens.length ? st.screens.map((id) => (screens.has(id) ? screenLink(screens.get(id)) : `${id} (not in the inventory)`)).join(', ') : 'none'}.`),
      '', '```mermaid', 'graph LR',
      ...w.steps.map((st) => `  ${mid(st.id)}["${st.id}"]`),
      ...w.steps.slice(1).map((st, i) => `  ${mid(w.steps[i].id)} --> ${mid(st.id)}`),
      ...stepScreens.map((id) => `  ${mid(id)}(["${screens.get(id).name.replace(/"/g, "'")}"])`),
      ...w.steps.flatMap((st) => st.screens.filter((id) => screens.has(id)).map((id) => `  ${mid(st.id)} -.-> ${mid(id)}`)),
      '```', '',
      '## Specified in', '',
      ...(workflowFiles.get(w.id).length ? workflowFiles.get(w.id).map((f) => `- ${fileLink(f, f)}`) : ['- only the screen inventory']),
      '',
    ];
    out.set(`${workflowNote(w)}.md`, body.join('\n'));
  }

  // One note per surface.
  const bySurface = groupBy([...screens.values()], (s) => s.surface);
  for (const [surface, list] of bySurface) {
    out.set(`${surfaceNote(surface)}.md`, [
      '---', `tags: [surface, surface/${surfaceTag(surface)}]`, '---', `# ${surface}`, '', `${list.length} screens.`, '',
      '| Screen | Route | Milestone | Workflows | Status |', '| --- | --- | --- | --- | --- |',
      ...list.map((s) => `| ${screenLink(s).replace('|', '\\|')} | \`${s.route}\` | ${s.milestone} | ${uniqLines(screenWorkflows.get(s.id).map((u) => u.workflow.id)).join(', ') || 'none'} | ${s.status} |`),
      '',
    ].join('\n'));
  }

  // One note per file.
  for (const [p, n] of nodes) {
    const notePath = `files/${noteName(p)}`;
    const hist = fileHistory.get(p) ?? [];
    const last = hist[hist.length - 1];
    const fm = [
      '---',
      `path: "${p}"`,
      `group: "${n.group}"`,
      `tags: [area/${n.tag}, ext/${n.ext || 'none'}]`,
      `bytes: ${n.bytes}`,
      n.lines != null ? `lines: ${n.lines}` : null,
      `commits: ${hist.length}`,
      hist.length ? `first_commit: ${hist[0].date.slice(0, 10)}` : null,
      last ? `last_commit: "${last.date.slice(0, 10)} ${last.short}"` : null,
      '---',
    ].filter(Boolean);
    const body = [
      `# ${path.posix.basename(p)}`,
      '',
      `\`${p}\` in **${n.group}**. [Open the file](${relFromNote(`${config.outDir}/${notePath}`, p)}).`,
      '',
    ];
    const fsc = uniqLines((fileScreens.get(p) ?? []).map(screenLink));
    const fwf = uniqLines((fileWorkflows.get(p) ?? []).map(workflowLink));
    if (fsc.length || fwf.length) {
      body.push('## Screens and workflows', '');
      if (fwf.length) body.push(`Workflows: ${fwf.join(', ')}`, '');
      if (fsc.length) body.push(`Screens: ${fsc.join(', ')}`, '');
    }
    const outs = (outgoing.get(p) ?? []).sort(byTo);
    body.push('## Links to', '');
    if (outs.length) for (const e of outs) body.push(`- ${fileLink(e.to, e.to)} (${e.kind}, line ${e.line})`);
    else body.push('- none');
    const ins = (incoming.get(p) ?? []).sort(byFrom);
    body.push('', '## Linked from', '');
    if (ins.length) for (const e of ins) body.push(`- ${fileLink(e.from, e.from)} (${e.kind}, line ${e.line})`);
    else body.push('- none');
    const pk = pkgsByFile.get(p);
    if (pk?.length) body.push('', '## Packages imported', '', ...pk.sort().map((x) => `- [[packages/${pkgNote(x)}|${x}]]`));
    body.push('', '## Changes', '');
    if (hist.length) {
      for (const h of hist.slice(-config.recentChangesPerFile).reverse()) {
        body.push(`- ${h.date.slice(0, 10)} [[changes/${h.date.slice(0, 7)}|${h.short}]] ${h.subject} (+${h.added} -${h.deleted}${h.from ? `, renamed from ${h.from}` : ''})`);
      }
      if (hist.length > config.recentChangesPerFile) body.push(`- and ${hist.length - config.recentChangesPerFile} earlier changes`);
    } else body.push('- no commits yet');
    out.set(notePath, [...fm, ...body, ''].join('\n'));
  }

  // One note per external package.
  for (const [pkg, users] of packages) {
    out.set(`packages/${pkgNote(pkg)}.md`, [
      '---', `package: "${pkg}"`, 'tags: [package]', '---', `# ${pkg}`, '', 'Imported by:', '',
      ...[...users].sort().map((u) => `- ${fileLink(u, u)}`), '',
    ].join('\n'));
  }

  // Monthly change logs.
  const byMonth = groupBy(meta.history, (c) => c.date.slice(0, 7));
  for (const [month, commits] of byMonth) {
    const lines = ['---', `month: "${month}"`, 'tags: [changes]', '---', `# Changes in ${month}`, ''];
    for (const c of [...commits].reverse()) {
      lines.push(`## ${c.date.slice(0, 10)} ${c.short}: ${c.subject}`, '', `Author: ${c.author}. Files: ${c.files.length}.`, '');
      for (const ch of c.files) {
        const live = nodes.has(ch.path);
        lines.push(`- ${live ? fileLink(ch.path, ch.path) : `\`${ch.path}\``} (+${ch.added} -${ch.deleted})${ch.from ? ` renamed from \`${ch.from}\`` : ''}${live ? '' : ' (not in the map now)'}`);
      }
      lines.push('');
    }
    out.set(`changes/${month}.md`, lines.join('\n'));
  }

  // One index note per file area.
  const byGroup = groupBy([...nodes.values()], (n) => n.group);
  for (const g of config.groups) {
    const members = (byGroup.get(g.name) ?? []).sort((a, b) => a.path.localeCompare(b.path));
    if (!members.length) continue;
    out.set(`areas/${g.name}.md`, [
      '---', `tags: [area/${g.tag}, area-index]`, '---', `# ${g.name}`, '', `${members.length} files.`, '',
      ...members.map((n) => `- ${fileLink(n.path, n.path)} (${(outgoing.get(n.path) ?? []).length} out, ${(incoming.get(n.path) ?? []).length} in)`), '',
    ].join('\n'));
  }

  out.set('Home.md', renderHome(config, graph, meta, outgoing, incoming, byGroup, bySurface));
  out.set('Project Map.canvas', renderScreenCanvas(config, graph, bySurface));
  out.set('Files.canvas', renderFileCanvas(config, graph, byGroup));
  out.set('README.md', [
    '# map/ is generated', '',
    'Everything in this folder is written by `node tools/project-map/build.mjs` from the committed content, and the git hooks commit it after every commit and merge.',
    'Do not edit it by hand: the next build replaces it. Start at [[Home]]. Screens and workflows come from the screen inventory named in `tools/project-map/config.json`.', '',
  ].join('\n'));
  return out;
}

function renderHome(config, graph, meta, outgoing, incoming, byGroup, bySurface) {
  const { nodes, edges, broken, screens, workflows, screenWorkflows, missing } = graph;
  const mermaidId = (g) => g.replace(/[^A-Za-z0-9]/g, '');
  const orphans = [...nodes.keys()].filter((p) => !(outgoing.get(p)?.length) && !(incoming.get(p)?.length));
  const surfaces = [...bySurface.keys()].sort((a, b) => surfaceOrder(config, a) - surfaceOrder(config, b));
  const crossing = new Map();                           // workflow id|surface -> screens
  for (const w of workflows) for (const st of w.steps) for (const id of st.screens) {
    const s = screens.get(id);
    if (!s) continue;
    const k = `${w.id}|${s.surface}`;
    if (!crossing.has(k)) crossing.set(k, new Set());
    crossing.get(k).add(id);
  }
  const noWorkflow = [...screens.values()].filter((s) => !screenWorkflows.get(s.id).length);
  const lines = [
    '---', 'tags: [home]', '---',
    '# Project map', '',
    `Built from commit \`${meta.head || 'no commits'}\` (committed content only; map-only commits are not counted). ${workflows.length} workflows, ${screens.size} screens on ${bySurface.size} surfaces, ${nodes.size} files, ${edges.length} connections between files, ${meta.history.length} commits.`,
    '',
    screens.size
      ? `Screens and workflows come from ${fileLink(config.screensFile, config.screensFile)}. Open the [[Project Map.canvas|screen and workflow canvas]], the [[Files.canvas|file canvas]], or the graph view.`
      : `No screen inventory yet: the map reads screens and workflows from \`${config.screensFile}\`. Open the [[Files.canvas|file canvas]] meanwhile.`,
    '',
    '## Workflows', '',
    '| Workflow | Milestone | Actor | Steps | Screens | Critical | Status |', '| --- | --- | --- | --- | --- | --- | --- |',
    ...workflows.map((w) => `| ${workflowLink(w).replace('|', '\\|')} | ${w.meta.milestone ?? ''} | ${w.meta.actor ?? ''} | ${w.steps.length} | ${uniqLines(w.steps.flatMap((s) => s.screens)).length} | ${w.meta.critical ?? ''} | ${w.meta.status ?? ''} |`),
    ...(workflows.length ? [] : ['| none yet | | | | | | |']),
    '', '## How the workflows cross the surfaces', '', '```mermaid', 'graph LR',
    ...workflows.map((w) => `  ${mermaidId(w.id)}["${w.id}"]`),
    ...surfaces.map((s) => `  ${mermaidId(s)}[("${s} (${bySurface.get(s).length})")]`),
    ...[...crossing].map(([k, set]) => { const [w, s] = k.split('|'); return `  ${mermaidId(w)} -->|${set.size}| ${mermaidId(s)}`; }),
    '```', '',
    '## Screens by surface', '',
    ...surfaces.flatMap((s) => [
      `### [[${surfaceNote(s)}|${s}]] (${bySurface.get(s).length})`, '',
      ...['M1', 'M2', 'M3', 'M4'].map((m) => {
        const list = bySurface.get(s).filter((x) => x.milestone === m);
        return list.length ? `- ${m}: ${list.map(screenLink).join(', ')}` : null;
      }).filter(Boolean), '',
    ]),
    ...(screens.size ? [] : ['- none yet', '']),
    '## Gaps in the inventory', '',
    ...(noWorkflow.length ? [`Screens no workflow passes through: ${noWorkflow.map(screenLink).join(', ')}.`, ''] : ['Every screen is on at least one workflow.', '']),
    ...(missing.length ? ['Workflow steps that name a screen the inventory does not define:', '', ...missing.map((m) => `- ${m.step}: ${m.screen}`), ''] : []),
    '## Files', '',
    '| Area | Files | Connections out |', '| --- | --- | --- |',
    ...config.groups.filter((g) => byGroup.get(g.name)?.length).map((g) => {
      const members = byGroup.get(g.name);
      const outCount = members.reduce((s, n) => s + (outgoing.get(n.path)?.length ?? 0), 0);
      return `| [[areas/${g.name}\\|${g.name}]] | ${members.length} | ${outCount} |`;
    }),
    '', '## Recent changes', '',
    ...[...meta.history].reverse().slice(0, 20).map((c) => `- ${c.date.slice(0, 10)} [[changes/${c.date.slice(0, 7)}|${c.short}]] ${c.subject} (${c.files.length} files)`),
    ...(meta.history.length ? [] : ['- no commits yet']),
    '', '## Unlinked files', '', 'Files with no connection in or out. Each is either self-contained or missing a link.', '',
    ...(orphans.length ? orphans.map((p) => `- ${fileLink(p, p)}`) : ['- none']),
    '', '## Broken references', '', 'Relative links or imports that point at a file that does not exist.', '',
    ...(broken.length ? broken.map((b) => `- ${fileLink(b.from, b.from)} line ${b.line}: \`${b.target}\``) : ['- none']),
    '',
  ];
  return lines.join('\n');
}

function surfaceOrder(config, name) {
  const i = (config.surfaces ?? []).findIndex((s) => s.name === name);
  return i < 0 ? 99 : i;
}

// Workflows on the left; one group per surface to the right, holding its screens; an arrow from
// each workflow to every screen its steps pass through.
function renderScreenCanvas(config, graph, bySurface) {
  const { workflows, screens } = graph;
  const outDir = config.outDir;
  const W = 280, H = 60, GAP = 20, PAD = 40, COLS = 2;
  const nodes = [], edges = [], ids = new Map();
  const wfH = workflows.length * (H + GAP) - GAP + 2 * PAD + 20;
  if (workflows.length) {
    nodes.push({ id: 'group-workflows', type: 'group', label: `Workflows (${workflows.length})`, x: 0, y: 0, width: W + 2 * PAD, height: wfH, color: '#0f766e' });
    workflows.forEach((w, i) => {
      const id = `w${i}`;
      ids.set(w.id, id);
      nodes.push({ id, type: 'file', file: `${outDir}/${workflowNote(w)}.md`, x: PAD, y: PAD + 20 + i * (H + GAP), width: W, height: H, color: '#0f766e' });
    });
  }
  let x = W + 2 * PAD + 240;
  const surfaces = [...bySurface.keys()].sort((a, b) => surfaceOrder(config, a) - surfaceOrder(config, b));
  for (const s of surfaces) {
    const list = bySurface.get(s);
    const color = (config.surfaces ?? []).find((c) => c.name === s)?.color ?? '#6b7280';
    const cols = Math.min(COLS, list.length);
    const rows = Math.ceil(list.length / cols);
    const gw = cols * W + (cols - 1) * GAP + 2 * PAD;
    const gh = rows * H + (rows - 1) * GAP + 2 * PAD + 20;
    nodes.push({ id: `group-${safeName(s).replace(/ /g, '-')}`, type: 'group', label: `${s} (${list.length})`, x, y: 0, width: gw, height: gh, color });
    list.forEach((sc, i) => {
      const id = `s${nodes.length}`;
      ids.set(sc.id, id);
      nodes.push({ id, type: 'file', file: `${outDir}/${screenNote(sc)}.md`, x: x + PAD + (i % cols) * (W + GAP), y: PAD + 20 + Math.floor(i / cols) * (H + GAP), width: W, height: H, color });
    });
    x += gw + 120;
  }
  for (const w of workflows) {
    for (const sid of uniqLines(w.steps.flatMap((st) => st.screens))) {
      if (!screens.has(sid)) continue;
      edges.push({ id: `e-${w.id}-${sid}`, fromNode: ids.get(w.id), fromSide: 'right', toNode: ids.get(sid), toSide: 'left' });
    }
  }
  return JSON.stringify({ nodes, edges }, null, 1);
}

// The repository's files grouped by area, with their explicit links and imports.
function renderFileCanvas(config, graph, byGroup) {
  const { edges } = graph;
  const W = 300, H = 60, GAP = 20, COLS = 3, PAD = 40;
  const nodes = [], canvasEdges = [], nodeIds = new Map();
  let x = 0;
  for (const g of config.groups) {
    const members = (byGroup.get(g.name) ?? []).sort((a, b) => a.path.localeCompare(b.path));
    if (!members.length) continue;
    const cols = Math.min(COLS, members.length);
    const rows = Math.ceil(members.length / cols);
    const gw = cols * W + (cols - 1) * GAP + 2 * PAD;
    const gh = rows * H + (rows - 1) * GAP + 2 * PAD + 20;
    nodes.push({ id: `group-${g.tag}`, type: 'group', label: `${g.name} (${members.length})`, x, y: 0, width: gw, height: gh, color: g.color });
    members.forEach((n, i) => {
      const id = `f${nodes.length}`;
      nodeIds.set(n.path, id);
      nodes.push({
        id, type: 'file', file: n.path, x: x + PAD + (i % cols) * (W + GAP), y: PAD + 20 + Math.floor(i / cols) * (H + GAP),
        width: W, height: H, color: g.color,
      });
    });
    x += gw + 120;
  }
  edges.forEach((e, i) => {
    if (e.kind === 'cites' || e.kind === 'mention') return;   // keep the canvas readable: explicit links and imports only
    canvasEdges.push({ id: `e${i}`, fromNode: nodeIds.get(e.from), fromSide: 'right', toNode: nodeIds.get(e.to), toSide: 'left' });
  });
  return JSON.stringify({ nodes, edges: canvasEdges }, null, 1);
}

function groupBy(list, key) {
  const m = new Map();
  for (const x of list) { const k = key(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); }
  return m;
}
function byTo(a, b) { return a.to.localeCompare(b.to) || a.kind.localeCompare(b.kind); }
function byFrom(a, b) { return a.from.localeCompare(b.from) || a.kind.localeCompare(b.kind); }
function uniqLines(ls) { return [...new Set(ls)]; }
function pkgNote(pkg) { return pkg.replace('/', '__'); }

// ---------- writing ----------

export function writeOutput(root, config, files) {
  const outDir = path.join(root, config.outDir);
  if (fs.existsSync(outDir)) {
    if (!fs.existsSync(path.join(outDir, MARKER))) {
      throw new Error(`${config.outDir}/ exists and was not written by this tool (no ${MARKER}). Refusing to replace it.`);
    }
    fs.rmSync(outDir, { recursive: true, force: true });
  }
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, MARKER), 'Generated by tools/project-map/build.mjs. Safe to delete.\n');
  for (const [rel, content] of files) {
    const full = path.join(outDir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  }
}

// The default graph view: screens, workflows and surfaces, coloured by surface.
export function defaultGraphSettings(config) {
  const hex = (c) => parseInt(c.replace('#', ''), 16);
  const o = config.outDir;
  return {
    search: `path:${o}/screens OR path:${o}/workflows OR path:${o}/surfaces`,
    showTags: false, showAttachments: false, hideUnresolved: true, showOrphans: true,
    colorGroups: [
      { query: `path:${o}/workflows`, color: { a: 1, rgb: hex('#0f766e') } },
      ...(config.surfaces ?? []).map((s) => ({ query: `tag:#surface/${s.tag}`, color: { a: 1, rgb: hex(s.color) } })),
      ...config.groups.map((g) => ({ query: `tag:#area/${g.tag}`, color: { a: 1, rgb: hex(g.color) } })),
      { query: `path:${o}/changes`, color: { a: 1, rgb: hex('#94a3b8') } },
    ],
  };
}

// Obsidian settings are bootstrapped once and never overwritten, because Obsidian rewrites them itself.
export function bootstrapObsidian(root, config) {
  const dir = path.join(root, '.obsidian');
  fs.mkdirSync(dir, { recursive: true });
  const app = path.join(dir, 'app.json');
  if (!fs.existsSync(app)) {
    fs.writeFileSync(app, JSON.stringify({ userIgnoreFilters: ['node_modules/', 'engineering/work/', '.next/', 'dist/', 'coverage/'], showUnsupportedFiles: true }, null, 2));
  }
  const graphFile = path.join(dir, 'graph.json');
  if (!fs.existsSync(graphFile)) fs.writeFileSync(graphFile, JSON.stringify(defaultGraphSettings(config), null, 2));
}

// ---------- main ----------

export function build(root, opts = {}) {
  const config = loadConfig(root);
  const { files, blobs, untracked, generatedHarness } = listFiles(root, config);
  const history = readHistory(root, config);
  // The last commit with content, so a map-only commit on top does not change the label.
  const head = history.length ? history[history.length - 1].short : '';
  const graph = analyse(root, config, files, history, blobs);
  const meta = { history, untracked, head, generatedHarness };
  const out = render(root, config, graph, meta);
  if (!opts.dryRun) {
    writeOutput(root, config, out);
    bootstrapObsidian(root, config);
  }
  return { config, graph, meta, out };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const rootArg = args.includes('--root') ? args[args.indexOf('--root') + 1] : null;
  const root = rootArg ? path.resolve(rootArg) : git(process.cwd(), ['rev-parse', '--show-toplevel']).trim();
  try {
    const { graph, meta, out, config } = build(root, { dryRun: args.includes('--json') });
    if (args.includes('--json')) {
      process.stdout.write(JSON.stringify({
        screens: [...graph.screens.values()],
        workflows: graph.workflows,
        files: [...graph.nodes.values()].map(({ path: p, group, bytes, lines, route }) => ({ path: p, group, bytes, lines, route })),
        edges: graph.edges, broken: graph.broken,
      }, null, 2));
    } else {
      const summary = `project-map: ${graph.workflows.length} workflows, ${graph.screens.size} screens, ${graph.nodes.size} files, ${graph.edges.length} connections, ${meta.history.length} commits, ${graph.broken.length} broken references -> ${config.outDir}/ (${out.size} notes)`;
      console.log(summary);
      if (!args.includes('--quiet') && meta.generatedHarness) console.log(`  excluded ${meta.generatedHarness} generated harness files listed in ${config.excludeGeneratedHarness}`);
    }
  } catch (err) {
    console.error(`project-map: ${err.message}`);
    process.exit(1);
  }
}
