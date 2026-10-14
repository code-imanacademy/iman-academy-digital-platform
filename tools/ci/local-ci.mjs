#!/usr/bin/env node
// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-23T10:06Z | Version: 3 (2026-09-24T19:00Z: the secret scan skips code calls and ${} templates, and honours the reviewed allow-list, D-061)
// Local CI (decision D-043). Until a GitHub Organization plan and a central VPS exist, the checks a
// CI would run are run on each developer's PC before every push. The pre-push hook runs this script
// and git refuses the push when it fails. Zero dependencies: Node 24 (DP-052) and git; pnpm once the application exists (DP-031).
//
// Usage:
//   node tools/ci/local-ci.mjs              run every stage against HEAD
//   node tools/ci/local-ci.mjs --list       list the stages
//   node tools/ci/local-ci.mjs --pre-push   run from .githooks/pre-push (reads git's ref lines on stdin)

import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ZERO = /^0+$/;

// Patterns for the built-in secret scan, used when the gitleaks binary is not installed.
// Each is specific enough to avoid prose; a value is never printed, only the file and line.
export const SECRET_PATTERNS = [
  { name: 'private key block', re: /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/ },
  { name: 'AWS access key id', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'GitHub token', re: /\bgh[pousr]_[A-Za-z0-9]{36,}\b/ },
  { name: 'GitHub fine-grained token', re: /\bgithub_pat_[A-Za-z0-9_]{50,}\b/ },
  { name: 'Google API key', re: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { name: 'Slack token', re: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/ },
  { name: 'Stripe secret key', re: /\b(?:sk|rk)_live_[A-Za-z0-9]{20,}\b/ },
  // A ${...} placeholder in place of the password is a code template, not a password (D-061).
  { name: 'connection string with a password', re: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^\s:@/]+:(?!\$\{)[^\s@/]{6,}@/i },
  { name: 'assigned secret value (quoted)', re: /\b(?:password|passwd|secret|api[_-]?key|access[_-]?token|auth[_-]?token|client[_-]?secret)\b\s*[:=]\s*["'][^"'\s]{12,}["']/i },
  // Unquoted KEY=value or key: value, as in .env files, shell exports and YAML. The value must mix
  // letters and digits and not be a placeholder, so prose such as "auth_secret: the sign-in secret" passes.
  // A value that is a code call, such as the schema rule "PAYLOAD_SECRET: z.string().min(1)," is not
  // a secret either (D-061).
  { name: 'assigned secret value (unquoted)', re: /^\s*(?:export\s+)?[A-Za-z0-9_.-]*(?:password|passwd|secret|api[_-]?key|token)[A-Za-z0-9_.-]*\s*[:=]\s*(?!["'<$%{])(?![A-Za-z_$][\w$.]*\()(?=\S*\d)(?=\S*[A-Za-z])\S{12,}\s*$/i },
];

// The reviewed allow-list (D-061): lines a person has read and judged not to be secrets, such as
// made-up values in tests. It holds a fingerprint of the file path and the line, never the line,
// then the path and the reason. A changed line gets a new fingerprint and is scanned again.
export const ALLOWLIST_FILE = 'tools/ci/secret-allowlist.txt';

export function fingerprint(file, line) {
  return createHash('sha256').update(`${file}\n${line.trim()}`).digest('hex').slice(0, 24);
}

export function readAllowlist(root) {
  const p = path.join(root, ALLOWLIST_FILE);
  if (!fs.existsSync(p)) return new Set();
  return new Set(
    fs
      .readFileSync(p, 'utf8')
      .split(/\r?\n/)
      .map((l) => l.trim().split(/\s+/)[0])
      .filter((w) => /^[0-9a-f]{24}$/.test(w)),
  );
}

export function scanText(text, file) {
  const hits = [];
  text.split(/\r?\n/).forEach((line, i) => {
    for (const p of SECRET_PATTERNS) {
      if (p.re.test(line)) hits.push({ file, line: i + 1, pattern: p.name, fingerprint: fingerprint(file, line) });
    }
  });
  return hits;
}

function git(root, args, input) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8', input, maxBuffer: 256 * 1024 * 1024 });
}

// Only pnpm needs a shell on Windows (it is a .cmd). Everything else runs without one, so an argument
// that contains spaces (the gitleaks log range) reaches the program whole.
function run(root, cmd, args) {
  const r = spawnSync(cmd, args, { cwd: root, encoding: 'utf8', shell: process.platform === 'win32' && cmd === 'pnpm' });
  if (r.error) return { ok: false, out: `could not run ${cmd}: ${r.error.message}` };
  return { ok: r.status === 0, out: `${r.stdout ?? ''}${r.stderr ?? ''}`.trim() || `${cmd} exited with ${r.status}` };
}

// ---------- stages ----------

function stageMapTests(root) {
  const r = run(root, process.execPath, ['--test', 'tools/project-map/build.test.mjs', 'tools/project-map/hooks.test.mjs', 'tools/ci/local-ci.test.mjs']);
  const summary = r.out.split('\n').filter((l) => /^ℹ (tests|pass|fail)/.test(l)).join(', ');
  return { ok: r.ok, detail: summary || r.out.split('\n').slice(-5).join(' ') };
}

async function stageMapFresh(root, ctx) {
  const other = ctx.pushed.filter((p) => p.sha !== ctx.head);
  if (other.length) {
    return { ok: false, detail: `the map can only be checked for the checked-out commit, and this push also sends ${other.map((p) => p.ref).join(', ')}. Check out each branch and push it from there (the sync-dev recipe does this)` };
  }
  const { build } = await import(new URL('../project-map/build.mjs', import.meta.url).href);
  const { out, config } = build(root, { dryRun: true });
  const committed = new Set(git(root, ['ls-tree', '-r', '--name-only', 'HEAD', '--', config.outDir]).split('\n').filter((p) => p && !p.endsWith('.canvas')));
  const stale = [];
  for (const [rel, content] of out) {
    if (rel.endsWith('.canvas')) continue;                 // generated locally, not committed (.gitignore)
    const p = `${config.outDir}/${rel}`;
    if (!committed.has(p)) { stale.push(`missing ${p}`); continue; }
    committed.delete(p);
    if (git(root, ['show', `HEAD:${p}`]) !== content) stale.push(`changed ${p}`);
  }
  committed.delete(`${config.outDir}/.generated-by-project-map`);
  for (const p of committed) stale.push(`extra ${p}`);
  if (!stale.length) return { ok: true, detail: `${out.size} notes match the committed map` };
  return {
    ok: false,
    detail: `the committed map is stale (${stale.length} notes, first: ${stale[0]}). Run node tools/project-map/setup.mjs once, then sh .githooks/update-map, which rebuilds and commits the map`,
  };
}

function stageSecrets(root, ctx) {
  const ranges = ctx.ranges.length ? ctx.ranges : [{ from: null, to: 'HEAD' }];
  const hits = [];
  const allowed = readAllowlist(root);
  let commits = 0;
  const hasGitleaks = spawnSync('gitleaks', ['version'], { encoding: 'utf8' }).status === 0;
  for (const { from, to } of ranges) {
    const range = from ? `${from}..${to}` : `${to} --not --remotes`;
    const list = git(root, ['rev-list', ...range.split(' ')]).split('\n').filter(Boolean);
    commits += list.length;
    if (!list.length) continue;
    if (hasGitleaks) {
      const r = run(root, 'gitleaks', ['git', '--no-banner', '--redact', `--log-opts=${range}`]);
      if (!r.ok) hits.push({ file: 'gitleaks', line: 0, pattern: r.out.split('\n').slice(-3).join(' ') });
      continue;
    }
    for (const sha of list) {
      const diff = git(root, ['show', '--format=', '--unified=0', '--no-color', sha, '--', '.', ':(exclude)map']);
      let file = '';
      for (const line of diff.split('\n')) {
        if (line.startsWith('+++ b/')) { file = line.slice(6); continue; }
        if (line.startsWith('+') && !line.startsWith('+++')) {
          for (const h of scanText(line.slice(1), file)) {
            if (!allowed.has(h.fingerprint)) hits.push({ ...h, file: `${file} (commit ${sha.slice(0, 7)})`, line: '?' });
          }
        }
      }
    }
  }
  const tool = hasGitleaks ? 'gitleaks' : 'built-in patterns';
  if (!hits.length) return { ok: true, detail: `${commits} commits scanned with ${tool}, nothing found` };
  return { ok: false, detail: `${hits.length} possible secret(s) (${tool}): ${hits.slice(0, 5).map((h) => `${h.file} [${h.pattern}]${h.fingerprint ? ` fingerprint ${h.fingerprint}` : ''}`).join('; ')}. Values are not printed. Remove the secret from the commit before pushing, or, if a person has read the line and it is not a secret, add its fingerprint with the reason to ${ALLOWLIST_FILE} (D-061)` };
}

function stageApplication(root) {
  const pkg = path.join(root, 'package.json');
  if (!fs.existsSync(pkg)) return { ok: true, detail: 'not yet: no application in the repository (joins in Milestone 0)' };
  const scripts = JSON.parse(fs.readFileSync(pkg, 'utf8')).scripts ?? {};
  if (!scripts['ci:local']) return { ok: false, detail: 'package.json exists but has no "ci:local" script; add one that runs lint, type check and tests against the local database' };
  const r = run(root, 'pnpm', ['run', '--silent', 'ci:local']);
  return { ok: r.ok, detail: r.ok ? 'ci:local passed' : r.out.split('\n').slice(-8).join(' ') };
}

export const STAGES = [
  { key: 'map-tests', title: 'Project map, hook and local CI tests', fn: stageMapTests },
  { key: 'map-fresh', title: 'Committed map is current', fn: stageMapFresh },
  { key: 'secrets', title: 'Secret scan of the commits being pushed', fn: stageSecrets },
  { key: 'application', title: 'Application lint, type check and tests (pnpm run ci:local)', fn: stageApplication },
];

// ---------- main ----------

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--list')) {
    STAGES.forEach((s, i) => console.log(`${i + 1}. ${s.key}: ${s.title}`));
    return 0;
  }
  const root = git(process.cwd(), ['rev-parse', '--show-toplevel']).trim();
  const head = git(root, ['rev-parse', 'HEAD']).trim();
  const ctx = { head, pushed: [], ranges: [] };
  if (args.includes('--pre-push')) {
    const input = fs.readFileSync(0, 'utf8');
    for (const line of input.split('\n').filter(Boolean)) {
      const [localRef, localSha, , remoteSha] = line.split(' ');
      if (!localSha || ZERO.test(localSha)) continue;   // a branch deletion pushes nothing to check
      ctx.pushed.push({ ref: localRef, sha: localSha });
      ctx.ranges.push({ from: remoteSha && !ZERO.test(remoteSha) ? remoteSha : null, to: localSha });
    }
    if (!ctx.pushed.length) return 0;
  }
  console.log('local-ci: running the checks before this push (D-043)');
  let failed = 0;
  for (const s of STAGES) {
    let r;
    try { r = await s.fn(root, ctx); } catch (err) { r = { ok: false, detail: `error: ${err.message}` }; }
    console.log(`  ${r.ok ? 'pass' : 'FAIL'}  ${s.key}: ${r.detail}`);
    if (!r.ok) failed++;
  }
  if (failed) {
    console.log(`local-ci: ${failed} stage(s) failed, so the push was stopped. Fix them and push again. Skipping this check needs the owner's approval.`);
    return 1;
  }
  console.log('local-ci: all stages passed');
  return 0;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) main().then((code) => process.exit(code), (err) => { console.error(`local-ci: ${err.message}`); process.exit(1); });
