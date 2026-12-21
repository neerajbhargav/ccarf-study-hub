// Progress state and how two copies of it merge.
// Shared by the browser (local + sync) and the API (server-side merge).
//
// Every map holds entries stamped with t (ms). For the same key, the newer t wins,
// so the same change made on two devices converges no matter the order of syncs.
// Practice attempts are append-only and merge as a union.

export const MAPS = ['settings', 'checks', 'read', 'watched', 'diary', 'misses'];

export function emptyState() {
  return { v: 2, settings: {}, checks: {}, read: {}, watched: {}, diary: {}, history: {}, misses: {} };
}

const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
const num = x => (typeof x === 'number' && isFinite(x) ? x : 0);
const unsafeKey = k => k === '__proto__' || k === 'constructor' || k === 'prototype';

export function normalize(s) {
  const out = emptyState();
  if (!isObj(s)) return out;
  for (const k of [...MAPS, 'history']) if (isObj(s[k])) out[k] = s[k];
  return out;
}

export function merge(a, b) {
  a = normalize(a);
  b = normalize(b);
  const out = emptyState();
  for (const k of MAPS) {
    const m = { ...a[k] };
    for (const [id, val] of Object.entries(b[k])) {
      if (!isObj(val) || unsafeKey(id)) continue;
      const cur = m[id];
      if (!isObj(cur) || num(val.t) > num(cur.t)) m[id] = val;
    }
    out[k] = m;
  }
  out.history = { ...a.history, ...b.history };
  return out;
}

// Stable JSON, so "did anything change" does not depend on key order.
export function stable(x) {
  if (Array.isArray(x)) return '[' + x.map(stable).join(',') + ']';
  if (isObj(x)) return '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + stable(x[k])).join(',') + '}';
  return JSON.stringify(x);
}

export const sameState = (a, b) => stable(normalize(a)) === stable(normalize(b));

// Server-side guard: drop anything malformed or oversized before it is stored.
const LIMITS = { settings: 40, checks: 400, read: 100, watched: 100, diary: 1500, misses: 500, history: 1500 };
const clip = (s, n) => (typeof s === 'string' ? s.slice(0, n) : undefined);

export function sanitize(s) {
  s = normalize(s);
  const out = emptyState();
  const keyOk = k => typeof k === 'string' && k.length > 0 && k.length <= 80 && !unsafeKey(k);
  const scalar = v => v === null || ['string', 'number', 'boolean'].includes(typeof v);
  for (const k of ['settings', 'checks', 'read', 'watched', 'misses']) {
    for (const [id, e] of Object.entries(s[k]).slice(0, LIMITS[k])) {
      if (!keyOk(id) || !isObj(e) || !scalar(e.v)) continue;
      out[k][id] = { v: typeof e.v === 'string' ? e.v.slice(0, 500) : e.v, t: num(e.t) };
    }
  }
  for (const [id, e] of Object.entries(s.diary).slice(0, LIMITS.diary)) {
    if (!keyOk(id) || !isObj(e)) continue;
    const d = { t: num(e.t), c: num(e.c) };
    if (e.x) d.x = 1;
    else for (const f of ['q', 'p', 'w', 'r']) { const v = clip(e[f], 2000); if (v) d[f] = v; }
    out.diary[id] = d;
  }
  for (const [id, e] of Object.entries(s.history).slice(-LIMITS.history)) {
    if (!keyOk(id) || !isObj(e)) continue;
    const h = { when: num(e.when), mode: clip(e.mode, 40) || '', right: num(e.right), total: num(e.total), pct: num(e.pct), secs: num(e.secs) };
    if (isObj(e.dom)) {
      h.dom = {};
      for (const [d, v] of Object.entries(e.dom).slice(0, 10)) if (Array.isArray(v) && v.length === 2) h.dom[clip(d, 4)] = [num(v[0]), num(v[1])];
    }
    out.history[id] = h;
  }
  return out;
}
