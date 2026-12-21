// Small shared helpers: escaping, icons, dates, plan math, links, toasts.
import { store } from './store.js';
import { LINKS, TEXTS, PLAN } from './data.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const P = {
  today: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
  plan: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4M7.5 13.5h3M7.5 17h3M13.5 13.5h3"/>',
  learn: '<path d="M3 5.5c2.6-1.2 5.6-1.2 9 .8 3.4-2 6.4-2 9-.8V19c-2.6-1.2-5.6-1.2-9 .8-3.4-2-6.4-2-9-.8z"/><path d="M12 6.3v13.5"/>',
  watch: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="m10 9.2 5 2.8-5 2.8z"/>',
  practice: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  diary: '<path d="M6 3.5h11a2 2 0 0 1 2 2v15H7.5A2.5 2.5 0 0 1 5 18V4.5a1 1 0 0 1 1-1z"/><path d="M5 18a2.5 2.5 0 0 1 2.5-2.5H19M9 7.5h6M9 11h4"/>',
  examday: '<path d="M5 21V4"/><path d="M5 4.5h12l-2.5 4 2.5 4H5"/>',
  account: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  more: '<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>',
  check: '<path d="m5 12.5 4.2 4.2L19 7"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
  upload: '<path d="M12 16V5M7 9.5l5-5 5 5M5 20h14"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  cloud: '<path d="M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.5 9.6 4.5 4.5 0 0 0 7 18.5z"/>',
  device: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  flag: '<path d="M6 21V4"/><path d="M6 4.5h11l-2 3.5 2 3.5H6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  play: '<path d="m9 7 8 5-8 5z"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4" height="6.5" rx="1.5"/><rect x="16.5" y="14" width="4" height="6.5" rx="1.5"/>',
  calendarCheck: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4M9 15l2 2 4-4"/>',
  alert: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.3v.2"/>',
};
export function icon(name, cls = '') {
  return `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;
}

let toastTimer = null;
export function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 2600);
}

// ---------- dates ----------
export const pad = n => String(n).padStart(2, '0');
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function parseYMD(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}
const utcDay = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5;
export const dayDiff = (a, b) => Math.round(utcDay(b) - utcDay(a));
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const fmtDate = (d, o = { weekday: 'short', month: 'short', day: 'numeric' }) => d.toLocaleDateString(undefined, o);

// Where you are in the six-day sprint, based on your exam date.
export function planInfo(now = new Date()) {
  const exam = parseYMD(store.setting('examDate', ''));
  if (!exam) return { set: false, dayIdx: 0, dates: null, daysLeft: null, phase: 'unset' };
  const day1 = addDays(exam, -5);
  const dates = Array.from({ length: 6 }, (_, i) => addDays(day1, i));
  const intoSprint = dayDiff(day1, now);
  const daysLeft = dayDiff(now, exam);
  const phase = intoSprint < 0 ? 'before' : daysLeft < 0 ? 'after' : 'during';
  const dayIdx = Math.max(0, Math.min(5, intoSprint));
  return { set: true, exam, day1, dates, dayIdx, daysLeft, phase, startsIn: -intoSprint };
}

export function planProgress() {
  const all = PLAN.flatMap(d => d.items.map(i => i[0]));
  const done = all.filter(id => store.is('checks', id)).length;
  return { done, total: all.length, pct: all.length ? Math.round((done / all.length) * 100) : 0 };
}

export function dayProgress(d) {
  const n = d.items.filter(i => store.is('checks', i[0])).length;
  return { n, total: d.items.length, pct: Math.round((n / d.items.length) * 100) };
}

// ---------- links ----------
export const textById = id => TEXTS.find(t => t.id === id);
export const textBySlug = slug => TEXTS.find(t => t.slug === slug || t.id === slug);
export const yt = (id, start) => `https://www.youtube.com/watch?v=${id}${start ? `&t=${start}s` : ''}`;

export function resolveLink(token) {
  if (!token) return null;
  const [kind, a, b] = token.split(':');
  switch (kind) {
    case 'reg': return { href: LINKS.register, ext: true };
    case 'basant': return { href: LINKS.basant, ext: true };
    case 'aic': return { href: LINKS.aic, ext: true };
    case 'diary': return { href: '/diary' };
    case 'yt': return { href: yt(a, b), ext: true };
    case 'nb': {
      const url = store.setting('notebookUrl', '');
      return url ? { href: url, ext: true } : { href: '/learn/08-notebooklm' };
    }
    case 'text': {
      const [id, anchor] = a.split('#');
      const t = textById(id);
      return { href: `/learn/${t ? t.slug : id}${anchor ? '#' + anchor : ''}` };
    }
    case 'px': {
      if (!a) return { href: '/practice' };
      if (a === 'drill') return { href: `/practice?mode=drill&d=${b || 1}` };
      return { href: `/practice?mode=${a}` };
    }
    default: return null;
  }
}

export function linkAttrs(l) {
  if (!l) return '';
  return l.ext ? `href="${esc(l.href)}" target="_blank" rel="noopener"` : `href="${esc(l.href)}" data-link`;
}

// ---------- bits of UI ----------
export function ring(pct, size = 88, stroke = 8, cls = '') {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
  return `<svg class="ring ${cls}" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" class="ring-bg"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" class="ring-fg" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
  </svg>`;
}

export function greeting(now = new Date()) {
  const h = now.getHours();
  return h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export function syncText() {
  if (!store.user) return { cls: 'local', label: 'Saved on this device' };
  switch (store.status) {
    case 'syncing': return { cls: 'busy', label: 'Syncing…' };
    case 'pending': return { cls: 'busy', label: 'Saving…' };
    case 'offline': return { cls: 'warn', label: 'Offline, will sync' };
    case 'error': return { cls: 'warn', label: 'Sync paused, retrying' };
    default: return { cls: 'ok', label: 'Synced to your account' };
  }
}

export function download(filename, text, type = 'text/plain') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

export function initials(name) {
  return (name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

// Lazy JSON loaders, cached for the session.
const cache = {};
export function loadJSON(path) {
  if (!cache[path]) cache[path] = fetch(path).then(r => { if (!r.ok) throw new Error(path); return r.json(); }).catch(e => { delete cache[path]; throw e; });
  return cache[path];
}
