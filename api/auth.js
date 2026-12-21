// /api/auth
//   GET                         -> { user: { name } | null }
//   POST { action: 'signup' }   -> create an account (name + passphrase), sign in
//   POST { action: 'login' }    -> sign in
//   POST { action: 'logout' }   -> sign out on this device
//   POST { action: 'password' } -> change passphrase (signs out other devices)
//   POST { action: 'delete' }   -> delete the account and its progress
import { randomBytes } from 'node:crypto';
import { read, write, remove, Conflict, storageReady } from '../lib/storage.js';
import {
  normalizeName, checkPassphrase, userKey, progressKey, hashPassphrase, verifyPassphrase,
  makeSessionCookie, clearSessionCookie, readSession, isSecure, json, readBody, sameOrigin,
} from '../lib/auth.js';
import { emptyState, sanitize } from '../public/js/merge.js';

const MAX_FAILS = 8;
const LOCK_MS = 15 * 60 * 1000;
const newVersion = () => randomBytes(6).toString('base64url');

// Best-effort limit on account creation per network (per function instance).
const signups = new Map();
function tooManySignups(ip) {
  const now = Date.now();
  const hits = (signups.get(ip) || []).filter(t => now - t < 3600_000);
  hits.push(now);
  signups.set(ip, hits);
  return hits.length > 12;
}

async function sessionUser(request) {
  const s = readSession(request);
  if (!s) return null;
  const got = await read(userKey(s.handle));
  if (!got || got.data.sv !== s.sv) return null;
  return { handle: s.handle, rec: got.data, etag: got.etag };
}

export async function GET(request) {
  try {
    if (!storageReady()) return json({ user: null, accounts: false });
    const u = await sessionUser(request);
    if (!u) return json({ user: null, accounts: true });
    const out = { user: { name: u.rec.name, createdAt: u.rec.createdAt }, accounts: true };
    if (new URL(request.url).searchParams.get('with') === 'state') {
      const got = await read(progressKey(u.handle));
      out.state = got ? sanitize(got.data) : emptyState();
    }
    return json(out);
  } catch (e) {
    console.error('auth GET', e);
    return json({ error: 'Something went wrong.' }, 500);
  }
}

export async function POST(request) {
  try {
    if (!storageReady()) return json({ error: 'Accounts are not set up on this deployment.' }, 503);
    if (!sameOrigin(request)) return json({ error: 'Bad origin.' }, 403);
    const body = await readBody(request, 10_000);
    const secure = isSecure(request);
    switch (body.action) {
      case 'signup': return await signup(request, body, secure);
      case 'login': return await login(body, secure);
      case 'logout': return json({ ok: true }, 200, { 'set-cookie': clearSessionCookie(secure) });
      case 'password': return await changePassphrase(request, body, secure);
      case 'delete': return await deleteAccount(request, body, secure);
      default: return json({ error: 'Unknown action.' }, 400);
    }
  } catch (e) {
    if (e.status) return json({ error: e.message }, e.status);
    console.error('auth POST', e);
    return json({ error: 'Something went wrong. Try again.' }, 500);
  }
}

async function signup(request, body, secure) {
  const n = normalizeName(body.name);
  if (n.error) return json({ error: n.error }, 400);
  const bad = checkPassphrase(body.passphrase);
  if (bad) return json({ error: bad }, 400);
  const ip = (request.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
  if (tooManySignups(ip)) return json({ error: 'Too many new accounts from this network. Try again in an hour.' }, 429);
  const rec = { name: n.display, ...(await hashPassphrase(body.passphrase)), sv: newVersion(), createdAt: Date.now(), fails: 0, lockUntil: 0 };
  try {
    await write(userKey(n.handle), rec, { createOnly: true });
  } catch (e) {
    if (e instanceof Conflict) return json({ error: 'That name is taken. Sign in, or pick another name.', code: 'taken' }, 409);
    throw e;
  }
  return json({ user: { name: rec.name } }, 201, { 'set-cookie': makeSessionCookie(n.handle, rec.sv, secure) });
}

async function login(body, secure) {
  const n = normalizeName(body.name);
  if (n.error) return json({ error: 'Check the name and passphrase.' }, 401);
  if (typeof body.passphrase !== 'string' || !body.passphrase) return json({ error: 'Enter your passphrase.' }, 400);
  const got = await read(userKey(n.handle));
  if (!got) return json({ error: `No account named "${n.display}" yet.`, code: 'no_account' }, 404);
  const rec = got.data;
  if (rec.lockUntil && rec.lockUntil > Date.now()) {
    return json({ error: 'Too many wrong tries. Wait 15 minutes, then try again.' }, 429);
  }
  if (!(await verifyPassphrase(body.passphrase, rec))) {
    rec.fails = (rec.fails || 0) + 1;
    if (rec.fails >= MAX_FAILS) { rec.fails = 0; rec.lockUntil = Date.now() + LOCK_MS; }
    try { await write(userKey(n.handle), rec, { etag: got.etag }); } catch { /* another write won; fine */ }
    return json({ error: 'That passphrase does not match.' }, 401);
  }
  if (rec.fails || rec.lockUntil) {
    rec.fails = 0; rec.lockUntil = 0;
    try { await write(userKey(n.handle), rec, { etag: got.etag }); } catch { /* ignore */ }
  }
  return json({ user: { name: rec.name } }, 200, { 'set-cookie': makeSessionCookie(n.handle, rec.sv, secure) });
}

async function changePassphrase(request, body, secure) {
  const u = await sessionUser(request);
  if (!u) return json({ error: 'Sign in first.' }, 401);
  if (!(await verifyPassphrase(String(body.passphrase || ''), u.rec))) return json({ error: 'Your current passphrase does not match.' }, 401);
  const bad = checkPassphrase(body.newPassphrase);
  if (bad) return json({ error: bad }, 400);
  const rec = { ...u.rec, ...(await hashPassphrase(body.newPassphrase)), sv: newVersion() };
  await write(userKey(u.handle), rec, { etag: u.etag });
  return json({ ok: true }, 200, { 'set-cookie': makeSessionCookie(u.handle, rec.sv, secure) });
}

async function deleteAccount(request, body, secure) {
  const u = await sessionUser(request);
  if (!u) return json({ error: 'Sign in first.' }, 401);
  if (!(await verifyPassphrase(String(body.passphrase || ''), u.rec))) return json({ error: 'That passphrase does not match.' }, 401);
  await remove(progressKey(u.handle));
  await remove(userKey(u.handle));
  return json({ ok: true }, 200, { 'set-cookie': clearSessionCookie(secure) });
}
