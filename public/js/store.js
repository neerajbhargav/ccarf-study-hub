// Local-first progress store.
// Everything saves to this browser immediately. When you are signed in, changes
// also sync to your account (debounced), and other devices' changes merge in.
import { emptyState, merge, normalize, sameState } from './merge.js';

const KEY = 'ccarf.state.v2';
const META = 'ccarf.meta.v2';

const safeParse = s => { try { return JSON.parse(s); } catch { return null; } };
let state = normalize(safeParse(localStorage.getItem(KEY)));
let meta = safeParse(localStorage.getItem(META)) || {};
let lastT = 0;
const stamp = () => (lastT = Math.max(Date.now(), lastT + 1));

const listeners = new Set();
let status = meta.user ? 'idle' : 'local';
let timer = null;
let inflight = null;
let again = false;
let accountsAvailable = true;

function persist() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ } }
function persistMeta() { try { localStorage.setItem(META, JSON.stringify(meta)); } catch { /* ignore */ } }
function emit(kind = 'state') { for (const fn of listeners) { try { fn(kind); } catch (e) { console.error(e); } } }
function setStatus(s) { if (status !== s) { status = s; emit('status'); } }

function changed() {
  persist();
  emit('state');
  scheduleSync();
}

// Saves are batched: a burst of changes becomes one write, and a hidden or closing tab flushes at once.
// This keeps the free storage plan's monthly write allowance for real progress.
const SYNC_DELAY = 8000;
const PULL_EVERY = 120000;

function scheduleSync(delay = SYNC_DELAY) {
  if (!meta.user) return;
  clearTimeout(timer);
  setStatus('pending');
  timer = setTimeout(() => syncNow(), delay);
}

async function api(path, opts = {}) {
  const res = await fetch(path, {
    method: opts.method || 'GET',
    headers: opts.body ? { 'content-type': 'application/json' } : {},
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    credentials: 'same-origin',
    keepalive: !!opts.keepalive,
  });
  let data = {};
  try { data = await res.json(); } catch { /* empty */ }
  return { ok: res.ok, status: res.status, data };
}

async function syncNow({ keepalive = false } = {}) {
  if (!meta.user) return;
  clearTimeout(timer);
  if (inflight) { again = true; return inflight; }
  setStatus('syncing');
  inflight = (async () => {
    try {
      const sent = state;
      const r = await api('/api/progress', { method: 'PUT', body: { state: sent }, keepalive });
      if (r.status === 401) { signedOutElsewhere(); return; }
      if (!r.ok) throw new Error(r.data.error || 'Sync failed');
      const merged = merge(state, r.data.state);
      const differs = !sameState(merged, state);
      state = merged;
      persist();
      meta.lastSync = Date.now();
      persistMeta();
      setStatus('synced');
      if (differs) emit('state');
    } catch {
      setStatus(navigator.onLine === false ? 'offline' : 'error');
    } finally {
      inflight = null;
      if (again) { again = false; scheduleSync(300); }
    }
  })();
  return inflight;
}

function signedOutElsewhere() {
  meta.user = null;
  persistMeta();
  setStatus('local');
  emit('user');
}

function resetLocal() {
  state = emptyState();
  persist();
}

export const store = {
  get state() { return state; },
  get user() { return meta.user || null; },
  get status() { return status; },
  get lastSync() { return meta.lastSync || 0; },
  get accountsAvailable() { return accountsAvailable; },
  on(fn) { listeners.add(fn); return () => listeners.delete(fn); },

  // settings
  setting(k, fallback = '') {
    const e = state.settings[k];
    return e && e.v !== undefined && e.v !== null && e.v !== '' ? e.v : fallback;
  },
  setSetting(k, v) { state.settings[k] = { v, t: stamp() }; changed(); },

  // flags: checks, read, watched
  is(map, id) { return !!(state[map][id] && state[map][id].v); },
  setFlag(map, id, v) { state[map][id] = { v: !!v, t: stamp() }; changed(); },
  toggle(map, id) { this.setFlag(map, id, !this.is(map, id)); },

  // mistake diary
  diary() {
    return Object.entries(state.diary)
      .filter(([, e]) => !e.x)
      .map(([id, e]) => ({ id, ...e }))
      .sort((a, b) => (b.c || 0) - (a.c || 0));
  },
  addDiary(e) {
    const t = stamp();
    const id = 'd' + t.toString(36) + Math.random().toString(36).slice(2, 6);
    state.diary[id] = { q: e.q, p: e.p || '', w: e.w || '', r: e.r || '', c: t, t };
    changed();
    return id;
  },
  removeDiary(id) {
    const c = state.diary[id] ? state.diary[id].c : 0;
    state.diary[id] = { x: 1, c, t: stamp() };
    changed();
  },

  // practice
  attempts() {
    const cleared = +this.setting('historyClearedAt', 0) || 0;
    return Object.entries(state.history)
      .map(([id, h]) => ({ id, ...h }))
      .filter(h => h.when > cleared)
      .sort((a, b) => b.when - a.when);
  },
  addAttempt(a) {
    const id = 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    state.history[id] = a;
    changed();
  },
  missed() { return Object.entries(state.misses).filter(([, e]) => e.v).map(([id]) => id); },
  recordAnswers(results) {
    for (const { id, ok } of results) {
      const cur = state.misses[id];
      if (ok && cur && cur.v) state.misses[id] = { v: 0, t: stamp() };
      if (!ok) state.misses[id] = { v: 1, t: stamp() };
    }
  },
  clearHistory() {
    this.setSetting('historyClearedAt', Date.now());
    for (const id of Object.keys(state.misses)) state.misses[id] = { v: 0, t: stamp() };
    changed();
  },

  // accounts
  async checkSession() {
    try {
      const r = await api(meta.user ? '/api/auth?with=state' : '/api/auth');
      accountsAvailable = r.ok && r.data.accounts !== false;
      if (!r.ok) return;
      if (r.data.user) {
        meta.user = { name: r.data.user.name };
        persistMeta();
        emit('user');
        if (r.data.state) {
          // One request on load: take the saved copy, and push only if this device has something it lacks.
          const server = r.data.state;
          const merged = merge(state, server);
          const localChanged = !sameState(merged, state);
          state = merged;
          persist();
          meta.lastSync = Date.now();
          persistMeta();
          if (localChanged) emit('state');
          if (!sameState(merged, server)) scheduleSync(1000); else setStatus('synced');
        } else {
          syncNow();
        }
      } else if (meta.user) {
        signedOutElsewhere();
      }
    } catch {
      if (meta.user) setStatus('offline');
    }
  },
  async signUp(name, passphrase) { return this._enter('signup', name, passphrase); },
  async signIn(name, passphrase) { return this._enter('login', name, passphrase); },
  async _enter(action, name, passphrase) {
    const r = await api('/api/auth', { method: 'POST', body: { action, name, passphrase } });
    if (!r.ok) return { error: r.data.error || 'Something went wrong.', code: r.data.code };
    meta.user = { name: r.data.user.name };
    persistMeta();
    emit('user');
    await syncNow();
    return { user: meta.user };
  },
  async signOut() {
    if (meta.user && status === 'pending') await syncNow();
    await api('/api/auth', { method: 'POST', body: { action: 'logout' } }).catch(() => {});
    meta = {};
    persistMeta();
    resetLocal();
    setStatus('local');
    emit('user');
    emit('state');
  },
  async changePassphrase(passphrase, newPassphrase) {
    const r = await api('/api/auth', { method: 'POST', body: { action: 'password', passphrase, newPassphrase } });
    return r.ok ? { ok: true } : { error: r.data.error || 'Something went wrong.' };
  },
  async deleteAccount(passphrase) {
    const r = await api('/api/auth', { method: 'POST', body: { action: 'delete', passphrase } });
    if (!r.ok) return { error: r.data.error || 'Something went wrong.' };
    meta = {};
    persistMeta();
    resetLocal();
    setStatus('local');
    emit('user');
    emit('state');
    return { ok: true };
  },
  syncNow,

  // export and import
  exportJSON() { return JSON.stringify({ app: 'ccarf-study-hub', exportedAt: new Date().toISOString(), state }, null, 2); },
  importJSON(text) {
    const data = safeParse(text);
    const incoming = data && (data.state || data);
    if (!incoming || typeof incoming !== 'object') return false;
    state = merge(state, incoming);
    changed();
    return true;
  },
};

addEventListener('visibilitychange', () => {
  if (!meta.user) return;
  if (document.visibilityState === 'hidden' && status === 'pending') syncNow({ keepalive: true });
  if (document.visibilityState === 'visible' && (status === 'pending' || Date.now() - (meta.lastSync || 0) > PULL_EVERY)) syncNow();
});
addEventListener('pagehide', () => { if (meta.user && status === 'pending') syncNow({ keepalive: true }); });
addEventListener('online', () => { if (meta.user) syncNow(); });
addEventListener('storage', e => {
  if (e.key === KEY) { state = normalize(safeParse(e.newValue)); emit('state'); }
  if (e.key === META) { meta = safeParse(e.newValue) || {}; emit('user'); }
});
