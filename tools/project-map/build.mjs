#!/usr/bin/env node
// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-23T07:17Z | Version: 2 (2026-09-23: builds from committed content; the map is committed)
// Project map generator. Builds an Obsidian-style map of every file in the repository,
// the connections between files, the spec ids they define and mention, and the git history
// of each file. Output goes to the generated folder named in config.json (default map/).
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
function idLink(id) { return `[[ids/${id}|${id}]]`; }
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
  const idRe = new RegExp(`\\b(?:${config.idPrefixes.join('|')})-\\d{3,}\\b`, 'g');
  const extRe = config.externalIdPattern ? new RegExp(config.externalIdPattern, 'g') : null;
  const aliases = (config.sourceAliases ?? []).filter((a) => fileSet.has(a.file))
    .map((a) => ({ re: new RegExp(a.pattern), file: a.file }));

  const nodes = new Map();
  const edges = [];                                     // { from, to, kind }
  const ids = new Map();                                // id -> { external, occurrences: [{file,line,defines}] }
  const packages = new Map();                           // package name -> Set(files)
  const broken = [];                                    // { from, target, line }

  const textShas = files.filter((f) => TEXT_EXT.has(extOf(f)) && (blobs.get(f)?.size ?? Infinity) <= config.maxTextBytes).map((f) => blobs.get(f).sha);
  const contents = readBlobs(root, [...new Set(textShas)]);
  const readText = (f) => (contents.get(blobs.get(f).sha) ?? Buffer.alloc(0)).toString('utf8');
  for (const f of files) {
    const stat = { size: blobs.get(f)?.size ?? 0 };
    const ext = extOf(f);
    const group = groups.find((g) => g.res.some((re) => re.test(f))) ?? groups[groups.length - 1];
    const node = { path: f, ext, bytes: stat.size, lines: null, group: group.name, tag: group.tag, text: TEXT_EXT.has(ext) };
    nodes.set(f, node);
    if (!node.text || stat.size > config.maxTextBytes) continue;
    if (skip.some((re) => re.test(f))) { node.lines = readText(f).split(/\r?\n/).length; continue; }
    const isMarkdown = ext === 'md' || ext === 'mdx';
    const content = readText(f);
    const lines = content.split(/\r?\n/);
    node.lines = lines.length;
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
        let t = m[0].replace(/^\.\//, '');
        if (fileSet.has(t)) { add(t, 'mention', lineNo); continue; }
        if (!t.includes('/')) {
          const b = byBase.get(t);
          if (b) add(b, 'mention', lineNo);
        }
      }
      // Source aliases such as "PRD" pointing at the current specification document.
      for (const a of aliases) if (a.re.test(text)) add(a.file, 'cites', lineNo);
      // Spec ids.
      const defines = /^\s*(?:#{1,6}\s+|[-*]\s+|\|\s*)?\**`?((?:[A-Z]{1,3})-\d{3,})`?\**\s*(?:[|:.\-–]|$|\s)/.exec(text);
      for (const m of text.matchAll(idRe)) recordId(ids, m[0], f, lineNo, defines?.[1] === m[0], false);
      if (extRe) for (const m of text.matchAll(extRe)) recordId(ids, m[0], f, lineNo, false, true);
    });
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

  return { nodes, edges, ids, packages, broken, fileHistory };
}

function recordId(ids, id, file, line, defines, external) {
  if (!ids.has(id)) ids.set(id, { external, occurrences: [] });
  ids.get(id).occurrences.push({ file, line, defines });
}

function resolveRelative(from, target, fileSet) {
  const base = target.startsWith('/') ? target.slice(1) : path.posix.join(path.posix.dirname(from), target);
  const norm = path.posix.normalize(base);
  for (const e of RESOLVE_EXT) if (fileSet.has(norm + e)) return norm + e;
  return null;
}

// ---------- rendering ----------

export function render(root, config, graph, meta) {
  const { nodes, edges, ids, packages, broken, fileHistory } = graph;
  const out = new Map();                                // relative path inside outDir -> content
  const outgoing = groupBy(edges, (e) => e.from);
  const incoming = groupBy(edges, (e) => e.to);
  const idsByFile = new Map();
  for (const [id, rec] of ids) for (const o of rec.occurrences) {
    if (!idsByFile.has(o.file)) idsByFile.set(o.file, new Map());
    const m = idsByFile.get(o.file);
    m.set(id, (m.get(id) ?? false) || o.defines);
  }
  const pkgsByFile = new Map();
  for (const [pkg, fs_] of packages) for (const f of fs_) {
    if (!pkgsByFile.has(f)) pkgsByFile.set(f, []);
    pkgsByFile.get(f).push(pkg);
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
      `tags: [area/${n.tag}, ext/${n.ext || 'none'}${meta.untracked.has(p) ? ', state/uncommitted' : ''}]`,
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
      `\`${p}\` in **${n.group}**. [Open the file](${relFromNote(`${config.outDir}/${notePath}`, p)})` +
        (meta.untracked.has(p) ? '. Not yet committed.' : '.'),
      '',
    ];
    const outs = (outgoing.get(p) ?? []).sort(byTo);
    body.push('## Links to', '');
    if (outs.length) for (const e of outs) body.push(`- ${fileLink(e.to, e.to)} (${e.kind}, line ${e.line})`);
    else body.push('- none');
    const ins = (incoming.get(p) ?? []).sort(byFrom);
    body.push('', '## Linked from', '');
    if (ins.length) for (const e of ins) body.push(`- ${fileLink(e.from, e.from)} (${e.kind}, line ${e.line})`);
    else body.push('- none');
    const fileIds = idsByFile.get(p);
    if (fileIds?.size) {
      const defined = [...fileIds].filter(([, d]) => d).map(([id]) => id).sort(idSort);
      const mentioned = [...fileIds].filter(([, d]) => !d).map(([id]) => id).sort(idSort);
      body.push('', '## Spec ids', '');
      if (defined.length) body.push(`Defines: ${defined.map(idLink).join(', ')}`, '');
      if (mentioned.length) body.push(`Mentions: ${mentioned.map(idLink).join(', ')}`);
    }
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

  // One note per spec id.
  for (const [id, rec] of ids) {
    const defs = rec.occurrences.filter((o) => o.defines);
    const refs = rec.occurrences.filter((o) => !o.defines);
    const body = [
      '---', `id: "${id}"`, `tags: [id/${id.replace(/-?\d+$/, '')}${rec.external ? ', id/external' : ''}]`,
      `defined_in: ${defs.length}`, `mentioned_in: ${new Set(refs.map((r) => r.file)).size}`, '---',
      `# ${id}`, '',
      rec.external ? 'An id from the specification documents (Open Questions).' : 'A record id from the engineering state.',
      '', '## Defined in', '',
      ...(defs.length ? uniqLines(defs.map((o) => `- ${fileLink(o.file, o.file)} line ${o.line}`)) : ['- not found as a definition']),
      '', '## Mentioned in', '',
      ...(refs.length ? uniqLines(refs.map((o) => `- ${fileLink(o.file, o.file)} line ${o.line}`)) : ['- none']),
      '',
    ];
    out.set(`ids/${id}.md`, body.join('\n'));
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

  // One index note per group.
  const byGroup = groupBy([...nodes.values()], (n) => n.group);
  for (const g of config.groups) {
    const members = (byGroup.get(g.name) ?? []).sort((a, b) => a.path.localeCompare(b.path));
    if (!members.length) continue;
    out.set(`areas/${g.name}.md`, [
      '---', `tags: [area/${g.tag}, area-index]`, '---', `# ${g.name}`, '', `${members.length} files.`, '',
      ...members.map((n) => `- ${fileLink(n.path, n.path)} (${(outgoing.get(n.path) ?? []).length} out, ${(incoming.get(n.path) ?? []).length} in)`), '',
    ].join('\n'));
  }

  out.set('Home.md', renderHome(config, graph, meta, outgoing, incoming, byGroup));
  out.set('Project Map.canvas', renderCanvas(config, graph, byGroup));
  out.set('README.md', [
    '# map/ is generated', '',
    'Everything in this folder is written by `node tools/project-map/build.mjs` and is not committed.',
    'Do not edit it by hand: the next build replaces it. Start at [[Home]].', '',
  ].join('\n'));
  return out;
}

function renderHome(config, graph, meta, outgoing, incoming, byGroup) {
  const { nodes, edges, ids, packages, broken } = graph;
  const idCounts = new Map();
  for (const [id, rec] of ids) {
    const p = rec.external ? 'external' : id.replace(/-\d+$/, '');
    idCounts.set(p, (idCounts.get(p) ?? 0) + 1);
  }
  const areaEdges = new Map();
  for (const e of edges) {
    const a = nodes.get(e.from).group, b = nodes.get(e.to).group;
    if (a === b) continue;
    const k = `${a}|${b}`;
    areaEdges.set(k, (areaEdges.get(k) ?? 0) + 1);
  }
  const mermaidId = (g) => g.replace(/[^A-Za-z0-9]/g, '');
  const orphans = [...nodes.keys()].filter((p) => !(outgoing.get(p)?.length) && !(incoming.get(p)?.length));
  const lines = [
    '---', 'tags: [home]', '---',
    '# Project map', '',
    `Built from commit \`${meta.head || 'no commits'}\` (committed content only; map-only commits are not counted). ${nodes.size} files, ${edges.length} connections, ${ids.size} ids, ${packages.size} packages, ${meta.history.length} commits.` +
      (meta.untracked.size ? ` ${[...meta.untracked].filter((u) => nodes.has(u)).length} files not yet committed.` : ''),
    '',
    'Open the [[Project Map.canvas|mind map canvas]], or use the Obsidian graph view (filter `path:map`).', '',
    '## Areas', '',
    '| Area | Files | Connections out |', '| --- | --- | --- |',
    ...config.groups.filter((g) => byGroup.get(g.name)?.length).map((g) => {
      const members = byGroup.get(g.name);
      const outCount = members.reduce((s, n) => s + (outgoing.get(n.path)?.length ?? 0), 0);
      return `| [[areas/${g.name}\\|${g.name}]] | ${members.length} | ${outCount} |`;
    }),
    '', '## How the areas connect', '', '```mermaid', 'graph LR',
    ...config.groups.filter((g) => byGroup.get(g.name)?.length).map((g) => `  ${mermaidId(g.name)}["${g.name} (${byGroup.get(g.name).length})"]`),
    ...[...areaEdges].sort().map(([k, n]) => { const [a, b] = k.split('|'); return `  ${mermaidId(a)} -->|${n}| ${mermaidId(b)}`; }),
    '```', '',
    '## Spec ids', '',
    ...([...idCounts].sort().map(([p, n]) => `- ${p}: ${n}`)),
    ...(idCounts.size ? [] : ['- none yet']),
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

function renderCanvas(config, graph, byGroup) {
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
function idSort(a, b) { return a.localeCompare(b, 'en', { numeric: true }); }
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

// Obsidian settings are bootstrapped once and never overwritten, because Obsidian rewrites them itself.
export function bootstrapObsidian(root, config) {
  const dir = path.join(root, '.obsidian');
  fs.mkdirSync(dir, { recursive: true });
  const app = path.join(dir, 'app.json');
  if (!fs.existsSync(app)) {
    fs.writeFileSync(app, JSON.stringify({ userIgnoreFilters: ['node_modules/', 'engineering/work/', '.next/', 'dist/', 'coverage/'], showUnsupportedFiles: true }, null, 2));
  }
  const graphFile = path.join(dir, 'graph.json');
  if (!fs.existsSync(graphFile)) {
    const hex = (c) => parseInt(c.replace('#', ''), 16);
    fs.writeFileSync(graphFile, JSON.stringify({
      search: `path:${config.outDir}/`,
      showTags: false, showAttachments: false, hideUnresolved: true, showOrphans: true,
      colorGroups: [
        ...config.groups.map((g) => ({ query: `tag:#area/${g.tag}`, color: { a: 1, rgb: hex(g.color) } })),
        { query: `path:${config.outDir}/ids`, color: { a: 1, rgb: hex('#f59e0b') } },
        { query: `path:${config.outDir}/changes`, color: { a: 1, rgb: hex('#94a3b8') } },
      ],
    }, null, 2));
  }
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
        files: [...graph.nodes.values()].map(({ path: p, group, bytes, lines }) => ({ path: p, group, bytes, lines })),
        edges: graph.edges, ids: Object.fromEntries(graph.ids), broken: graph.broken,
      }, null, 2));
    } else {
      const summary = `project-map: ${graph.nodes.size} files, ${graph.edges.length} connections, ${graph.ids.size} ids, ${meta.history.length} commits, ${graph.broken.length} broken references -> ${config.outDir}/ (${out.size} notes)`;
      console.log(summary);
      if (!args.includes('--quiet') && meta.generatedHarness) console.log(`  excluded ${meta.generatedHarness} generated harness files listed in ${config.excludeGeneratedHarness}`);
    }
  } catch (err) {
    console.error(`project-map: ${err.message}`);
    process.exit(1);
  }
}
