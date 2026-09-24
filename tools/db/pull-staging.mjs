#!/usr/bin/env node
// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T12:40Z | Version: 2 (2026-09-24T14:10Z: skip the identity schema entirely, D-062; decision ids after the merge)
// One-way copy of the staging database (decisions D-065 and D-062). The main database lives on Ahmed Azim's PC;
// this script replaces the local copy with a fresh one over the office LAN. Nothing flows back.
// Zero dependencies: Node 24 (DP-052) and the PostgreSQL client tools (pg_dump, pg_restore, psql,
// dropdb, createdb) of the same major version as the source. Passwords come from the PostgreSQL
// password file (pgpass), never from this script, the environment or the command line.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

// Addresses are not recorded in the repository (infrastructure.md section 4): they come from the
// git-ignored .env at the repository root, or from the environment, which wins.
function loadConfig() {
  const file = {};
  const envPath = join(ROOT, '.env');
  if (existsSync(envPath)) {
    for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*(IADP_PULL_[A-Z_]+)\s*=\s*(.*?)\s*$/);
      if (m) file[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
  const get = (k, d) => process.env[k] ?? file[k] ?? d;
  return {
    source: { host: get('IADP_PULL_SOURCE_HOST'), port: get('IADP_PULL_SOURCE_PORT', '5432'), db: get('IADP_PULL_SOURCE_DB', 'iadp'), user: get('IADP_PULL_SOURCE_USER', 'iadp_sync') },
    target: { host: get('IADP_PULL_TARGET_HOST', 'localhost'), port: get('IADP_PULL_TARGET_PORT', '5432'), db: get('IADP_PULL_TARGET_DB', 'iadp'), user: get('IADP_PULL_TARGET_USER', 'postgres') },
    pgBin: get('IADP_PULL_PG_BIN', ''),
  };
}

// No sign-in data leaves the source (D-062): the identity schema (password hashes, sessions,
// second-factor secrets) is neither read nor copied. The read-only user is not granted it.
const EXCLUDE_SCHEMAS = ['identity'];

const cfg = loadConfig();
const bin = (name) => (cfg.pgBin ? join(cfg.pgBin, name) : name);
const conn = (c) => ['-h', c.host, '-p', c.port, '-U', c.user, '-w'];

function run(label, cmd, args, { capture = false } = {}) {
  const r = spawnSync(bin(cmd), args, { encoding: 'utf8', env: { ...process.env, PGCONNECT_TIMEOUT: '10' }, stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit' });
  if (r.error) fail(`${label}: could not start ${cmd} (${r.error.code}). Set IADP_PULL_PG_BIN to the PostgreSQL bin folder.`);
  if (r.status !== 0) fail(`${label}: ${cmd} exited ${r.status}${capture ? `\n${(r.stderr || '').trim()}` : ''}`);
  return capture ? r.stdout.trim() : '';
}
function fail(msg) { console.error(`pull-staging: STOP. ${msg}`); process.exit(1); }
const q = (c, sql) => run(`query ${c.db}@${c.host}`, 'psql', [...conn(c), '-d', c.db, '-Atc', sql], { capture: true });

// The row count of every table, as one line per table, from pg_class estimates replaced by exact counts.
const COUNT_SQL = `select string_agg(format('%s.%s=%s', n.nspname, c.relname,
  (xpath('/row/c/text()', query_to_xml(format('select count(*) as c from %I.%I', n.nspname, c.relname), false, true, '')))[1]::text), E'\\n' order by 1, 2)
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where c.relkind in ('r','p') and n.nspname not in ('pg_catalog','information_schema', ${EXCLUDE_SCHEMAS.map((x) => `'${x}'`).join(', ')})`;
const parseCounts = (s) => Object.fromEntries(s.split('\n').filter(Boolean).map((l) => { const i = l.lastIndexOf('='); return [l.slice(0, i), Number(l.slice(i + 1))]; }));

// 1. Preconditions: a source is named, and the target is this machine only, so a mistake can never
// overwrite a remote database.
if (!cfg.source.host) fail('IADP_PULL_SOURCE_HOST is not set (in .env or the environment). See tools/db/README.md.');
if (!['localhost', '127.0.0.1', '::1'].includes(cfg.target.host)) fail(`the target must be this machine, not ${cfg.target.host}.`);
const S = cfg.source, T = cfg.target;
console.log(`pull-staging: ${S.db} on ${S.host}:${S.port} (as ${S.user}) -> ${T.db} on ${T.host}:${T.port} (as ${T.user})`);

const srcMajor = q(S, 'show server_version_num').slice(0, -4);
const toolMajor = (run('version', 'pg_dump', ['--version'], { capture: true }).match(/(\d+)\./) || [])[1];
if (Number(toolMajor) < Number(srcMajor)) fail(`the source runs PostgreSQL ${srcMajor}, the local pg_dump is ${toolMajor}; install client tools ${srcMajor} or newer.`);
const srcCounts = parseCounts(q(S, COUNT_SQL));

// 2. Download to a temporary file. The local database is not touched until this has succeeded.
const dir = mkdtempSync(join(tmpdir(), 'iadp-pull-'));
const dump = join(dir, 'staging.dump');
try {
  run('dump', 'pg_dump', [...conn(S), '-d', S.db, '-Fc', '--no-owner', '--no-privileges', ...EXCLUDE_SCHEMAS.flatMap((x) => ['--exclude-schema', x]), '-f', dump]);
  console.log('pull-staging: download complete.');

  // 3. Replace the local copy.
  run('drop', 'dropdb', [...conn(T), '--if-exists', '--force', T.db]);
  run('create', 'createdb', [...conn(T), T.db]);
  run('restore', 'pg_restore', [...conn(T), '-d', T.db, '--no-owner', '--no-privileges', '--exit-on-error', dump]);
} finally {
  rmSync(dir, { recursive: true, force: true });
}

// 4. Verify: the same tables, and the same row count in each.
const dstCounts = parseCounts(q(T, COUNT_SQL));
const tables = Object.keys(srcCounts);
const missing = tables.filter((t) => !(t in dstCounts));
const differ = tables.filter((t) => t in dstCounts && dstCounts[t] !== srcCounts[t]);
const rows = tables.reduce((n, t) => n + srcCounts[t], 0);
if (missing.length || differ.length) fail(`verification failed. Missing tables: ${missing.join(', ') || 'none'}. Row counts differ: ${differ.map((t) => `${t} ${srcCounts[t]} vs ${dstCounts[t]}`).join(', ') || 'none'}.`);
console.log(`pull-staging: done. ${tables.length} of ${tables.length} tables, ${rows} rows match the source (schema ${EXCLUDE_SCHEMAS.join(', ')} not copied, D-062).`);
