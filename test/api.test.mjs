// End-to-end API checks against local file storage.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

let dir, auth, progress;
before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'ccarf-'));
  process.env.CCARF_DATA_DIR = dir;
  delete process.env.VERCEL;
  auth = await import('../api/auth.js');
  progress = await import('../api/progress.js');
});
after(() => rm(dir, { recursive: true, force: true }));

const BASE = 'https://hub.test';
const req = (method, p, body, cookie) => new Request(BASE + p, {
  method,
  headers: { 'content-type': 'application/json', origin: BASE, ...(cookie ? { cookie } : {}) },
  body: body ? JSON.stringify(body) : undefined,
});
const cookieOf = res => (res.headers.getSetCookie()[0] || '').split(';')[0];

test('sign up, sync progress, sign in elsewhere, and see it', async () => {
  let res = await auth.POST(req('POST', '/api/auth', { action: 'signup', name: 'Ada Lovelace', passphrase: 'correct horse' }));
  assert.equal(res.status, 201);
  const c1 = cookieOf(res);
  assert.match(res.headers.getSetCookie()[0], /HttpOnly; SameSite=Lax/);

  res = await auth.POST(req('POST', '/api/auth', { action: 'signup', name: 'ada lovelace', passphrase: 'another one' }));
  assert.equal(res.status, 409, 'names are case-insensitive');

  res = await progress.PUT(req('PUT', '/api/progress', { state: { checks: { book: { v: true, t: 5 } }, settings: { examDate: { v: '2026-12-26', t: 5 } } } }, c1));
  assert.equal(res.status, 200);

  res = await auth.POST(req('POST', '/api/auth', { action: 'login', name: 'ADA LOVELACE', passphrase: 'wrong pass' }));
  assert.equal(res.status, 401);
  res = await auth.POST(req('POST', '/api/auth', { action: 'login', name: 'ADA LOVELACE', passphrase: 'correct horse' }));
  assert.equal(res.status, 200);
  const c2 = cookieOf(res);

  res = await progress.PUT(req('PUT', '/api/progress', { state: { read: { '01': { v: true, t: 9 } } } }, c2));
  const { state } = await res.json();
  assert.equal(state.checks.book.v, true);
  assert.equal(state.read['01'].v, true);
  assert.equal(state.settings.examDate.v, '2026-12-26');

  res = await auth.GET(req('GET', '/api/auth', null, c1));
  const plain = await res.json();
  assert.equal(plain.user.name, 'Ada Lovelace');
  assert.equal(plain.state, undefined, 'state only when asked');

  res = await auth.GET(req('GET', '/api/auth?with=state', null, c1));
  const withState = await res.json();
  assert.equal(withState.state.read['01'].v, true, 'startup check returns saved progress in one request');
});

test('unknown names and bad sessions are refused', async () => {
  let res = await auth.POST(req('POST', '/api/auth', { action: 'login', name: 'Nobody Here', passphrase: 'whatever1' }));
  assert.equal(res.status, 404);
  assert.equal((await res.json()).code, 'no_account');
  res = await progress.GET(req('GET', '/api/progress', null, 'ccarf_session=forged.1.2.3'));
  assert.equal(res.status, 401);
  res = await auth.POST(new Request(BASE + '/api/auth', { method: 'POST', headers: { origin: 'https://evil.test', 'content-type': 'application/json' }, body: '{"action":"logout"}' }));
  assert.equal(res.status, 403);
});

test('changing the passphrase signs out other sessions; delete removes everything', async () => {
  let res = await auth.POST(req('POST', '/api/auth', { action: 'signup', name: 'Grace', passphrase: 'first pass' }));
  const a = cookieOf(res);
  res = await auth.POST(req('POST', '/api/auth', { action: 'login', name: 'grace', passphrase: 'first pass' }));
  const b = cookieOf(res);
  res = await auth.POST(req('POST', '/api/auth', { action: 'password', passphrase: 'first pass', newPassphrase: 'second pass' }, a));
  assert.equal(res.status, 200);
  const a2 = cookieOf(res);
  res = await auth.GET(req('GET', '/api/auth', null, b));
  assert.equal((await res.json()).user, null, 'old session is invalid');
  res = await auth.POST(req('POST', '/api/auth', { action: 'delete', passphrase: 'second pass' }, a2));
  assert.equal(res.status, 200);
  res = await auth.POST(req('POST', '/api/auth', { action: 'login', name: 'Grace', passphrase: 'second pass' }));
  assert.equal(res.status, 404);
});

test('lockout after repeated wrong passphrases', async () => {
  await auth.POST(req('POST', '/api/auth', { action: 'signup', name: 'Lock Test', passphrase: 'right pass' }));
  let last;
  for (let i = 0; i < 8; i++) last = await auth.POST(req('POST', '/api/auth', { action: 'login', name: 'Lock Test', passphrase: 'nope nope' }));
  assert.equal(last.status, 401);
  const res = await auth.POST(req('POST', '/api/auth', { action: 'login', name: 'Lock Test', passphrase: 'right pass' }));
  assert.equal(res.status, 429);
});
