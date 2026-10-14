// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-23T10:06Z | Version: 3 (2026-09-24T19:05Z: code calls, templates and fingerprints, D-061)
// Tests for the local CI. Run: node --test tools/ci/local-ci.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fingerprint, scanText, STAGES } from './local-ci.mjs';

test('lists the four stages in order', () => {
  assert.deepEqual(STAGES.map((s) => s.key), ['map-tests', 'map-fresh', 'secrets', 'application']);
});

test('the secret scan finds real secret shapes', () => {
  // Built from parts, so this file itself never holds a secret-shaped line.
  const samples = [
    ['-----BEGIN ', 'RSA PRIVATE KEY-----'],
    ['AKIA', 'ABCDEFGHIJKLMNOP'],
    ['ghp_', 'a'.repeat(36)],
    ['AIza', 'b'.repeat(35)],
    ['postgres://app:', 'longpassword@db.local/iadp'],
    ['client_secret = "', 'c'.repeat(20), '"'],
    ['DB_OWNER_PASS', 'WORD=Sup3rSecretPassw0rd'],
    ['export AUTH_SEC', 'RET=9f8c3b2a1e7d6c5b4a39'],
    ['auth_sec', 'ret: 9f8c3b2a1e7d6c5b4a39'],
  ];
  for (const parts of samples) assert.equal(scanText(parts.join(''), 'f').length, 1, parts[0]);
});

test('the secret scan leaves prose and placeholders alone', () => {
  for (const line of [
    'The password is stored in the environment store, never in the repository.',
    'Name secrets by location, never by value: DATABASE_URL in the host environment.',
    'api_key: "<set in environment>"',
    'postgres://localhost:5432/iadp',
    'auth_secret: the sign-in secret, held in the host environment',
    'DB_PASSWORD=${DB_PASSWORD}',
    'API_KEY=<set in environment>',
    '| revalidate_internal_secret | web, worker | generated per environment |',
  ]) assert.equal(scanText(line, 'f').length, 0, line);
});

test('code and templates are not secrets (D-061)', () => {
  for (const line of [
    'PAYLOAD_SECRET: z.string().min(1),',
    'GOOGLE_OAUTH_CLIENT_SECRET: z.string().min(1).optional(),',
    'return `postgres://${user}:${password}@${host}:${port}/${name}`',
  ]) assert.equal(scanText(line, 'f').length, 0, line);
});

test('a real-looking value after a code-like name is still caught (D-061)', () => {
  // Built from parts, so this file itself never holds a secret-shaped line.
  assert.equal(scanText(['PAYLOAD_SEC', 'RET=9f8c3b2a1e7d6c5b4a39'].join(''), 'f').length, 1);
  assert.equal(scanText(['postgres://app:', 'longpassword@db.local/iadp'].join(''), 'f').length, 1);
});

test('fingerprints depend on the file and the line, and never contain the line (D-061)', () => {
  const line = ['const sec', "ret = 'short-secret-value'"].join('');
  const a = fingerprint('a.ts', line);
  assert.match(a, /^[0-9a-f]{24}$/);
  assert.notEqual(a, fingerprint('b.ts', line));
  assert.notEqual(a, fingerprint('a.ts', line.replace('short', 'other')));
  assert.equal(a, fingerprint('a.ts', `  ${line}  `));
  assert.equal(scanText(line, 'a.ts')[0].fingerprint, a);
});
