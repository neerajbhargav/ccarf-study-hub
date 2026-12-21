// Accounts are a display name plus a passphrase.
// Names are matched case-insensitively. Passphrases are stored as salted scrypt hashes.
// Sessions are HMAC-signed cookies, so the API needs no session store.
import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCb);
const COOKIE = 'ccarf_session';
const SESSION_DAYS = 180;
const SCRYPT = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

function secret() {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.VERCEL) throw new Error('SESSION_SECRET is not set');
  return 'dev-only-secret-do-not-use-in-production-0123456789';
}

const b64u = buf => Buffer.from(buf).toString('base64url');
const hmac = (data, len = 64) => createHmac('sha256', secret()).update(data).digest('hex').slice(0, len);

export function normalizeName(raw) {
  if (typeof raw !== 'string') return { error: 'Enter a name.' };
  const display = raw.normalize('NFKC').trim().replace(/\s+/g, ' ');
  if (display.length < 2 || display.length > 32) return { error: 'Use 2 to 32 characters for your name.' };
  if (!/^[\p{L}\p{N}][\p{L}\p{N} ._'-]*$/u.test(display)) return { error: "Names can use letters, numbers, spaces, and . _ ' -" };
  return { display, handle: display.toLowerCase() };
}

export function checkPassphrase(p) {
  if (typeof p !== 'string' || p.length < 8) return 'Use at least 8 characters for your passphrase.';
  if (p.length > 200) return 'That passphrase is too long.';
  return null;
}

// Storage keys never contain the name itself.
export const userKey = handle => `users/${hmac('user:' + handle, 40)}.json`;
export const progressKey = handle => `progress/${hmac('progress:' + handle, 40)}.json`;

export async function hashPassphrase(pass) {
  const salt = randomBytes(16);
  const key = await scrypt(pass, salt, 32, SCRYPT);
  return { salt: b64u(salt), hash: b64u(key), algo: 'scrypt-16384-8-1' };
}

export async function verifyPassphrase(pass, rec) {
  if (!rec || !rec.salt || !rec.hash) return false;
  const key = await scrypt(pass, Buffer.from(rec.salt, 'base64url'), 32, SCRYPT);
  const want = Buffer.from(rec.hash, 'base64url');
  return want.length === key.length && timingSafeEqual(want, key);
}

// Cookie value: base64url(handle).expiry.sessionVersion.signature
// sessionVersion changes when the passphrase changes, which signs out other devices.
export function makeSessionCookie(handle, sv, secure = true) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400;
  const body = `${b64u(handle)}.${exp}.${sv}`;
  const value = `${body}.${hmac('session:' + body)}`;
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${secure ? '; Secure' : ''}`;
}

export function clearSessionCookie(secure = true) {
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure ? '; Secure' : ''}`;
}

export function readSession(request) {
  const header = request.headers.get('cookie') || '';
  const m = header.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!m) return null;
  const parts = m[1].split('.');
  if (parts.length !== 4) return null;
  const [h, exp, sv, sig] = parts;
  const body = `${h}.${exp}.${sv}`;
  const want = hmac('session:' + body);
  if (sig.length !== want.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null;
  if (+exp < Date.now() / 1000) return null;
  return { handle: Buffer.from(h, 'base64url').toString('utf8'), sv };
}

export const isSecure = request => new URL(request.url).protocol === 'https:';

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
}

export async function readBody(request, limit = 300_000) {
  const text = await request.text();
  if (text.length > limit) throw Object.assign(new Error('Request too large'), { status: 413 });
  try { return text ? JSON.parse(text) : {}; } catch { throw Object.assign(new Error('Invalid JSON'), { status: 400 }); }
}

// Same-origin check for state-changing requests (blocks cross-site form posts).
export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try { return new URL(origin).host === new URL(request.url).host; } catch { return false; }
}
