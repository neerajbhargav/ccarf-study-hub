// App shell: router, sidebar, mobile bars, and re-rendering on progress changes.
import { store } from './store.js';
import { icon, esc, planInfo, fmtDate, syncText, initials, $ } from './ui.js';
import * as today from './views/today.js';
import * as plan from './views/plan.js';
import * as learn from './views/learn.js';
import * as watch from './views/watch.js';
import * as practice from './views/practice.js';
import * as diary from './views/diary.js';
import * as examday from './views/examday.js';
import * as account from './views/account.js';
import * as more from './views/more.js';

const NAV = [
  ['/', 'today', 'Today'], ['/plan', 'plan', 'Plan'], ['/learn', 'learn', 'Learn'], ['/watch', 'watch', 'Watch'],
  ['/practice', 'practice', 'Practice'], ['/diary', 'diary', 'Mistake diary'], ['/exam-day', 'examday', 'Exam day'],
];
const TABS = [['/', 'today', 'Today'], ['/plan', 'plan', 'Plan'], ['/learn', 'learn', 'Learn'], ['/practice', 'practice', 'Practice'], ['/more', 'more', 'More']];
const MORE_KEYS = new Set(['watch', 'diary', 'examday', 'account', 'more']);

const ROUTES = [
  [/^\/$/, today, 'today', 'Today'],
  [/^\/plan$/, plan, 'plan', 'Plan'],
  [/^\/learn(?:\/([\w-]+))?$/, learn, 'learn', 'Learn'],
  [/^\/watch$/, watch, 'watch', 'Watch'],
  [/^\/practice$/, practice, 'practice', 'Practice'],
  [/^\/diary$/, diary, 'diary', 'Mistake diary'],
  [/^\/exam-day$/, examday, 'examday', 'Exam day'],
  [/^\/account$/, account, 'account', 'Account'],
  [/^\/more$/, more, 'more', 'More'],
];

let current = null;
let renderedKey = '';
let deferred = false;

function match(pathname) {
  const p = pathname.replace(/\/+$/, '') || '/';
  for (const [re, view, nav, title] of ROUTES) {
    const m = p.match(re);
    if (m) return { view, nav, title, params: m.slice(1).filter(Boolean) };
  }
  return { view: today, nav: 'today', title: 'Today', params: [] };
}

function ctx() {
  return { params: current.params, query: new URLSearchParams(location.search), hash: decodeURIComponent(location.hash.slice(1)), navigate };
}

function scrollToHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  const el = id && document.getElementById(id);
  if (el) el.scrollIntoView(); else scrollTo(0, 0);
}

function render() {
  const r = match(location.pathname);
  if (current && current.view !== r.view && current.view.leave) current.view.leave();
  current = r;
  renderedKey = location.pathname + location.search;
  const main = $('#main');
  r.view.render(main, ctx());
  const t = r.view.title ? r.view.title(ctx()) : r.title;
  document.title = `${t} · CCAR-F Study Hub`;
  renderChrome();
  scrollToHash();
}

// Re-render the current view after a progress change, keeping scroll and focus.
function refresh() {
  if (!current) return;
  const active = document.activeElement;
  const main = $('#main');
  if (active && main.contains(active) && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName) && active.type !== 'checkbox') {
    deferred = true;
    return;
  }
  if (current.view.onStore && current.view.onStore(main, ctx()) === false) return;
  const key = active && active.dataset ? active.dataset.k : null;
  const y = scrollY;
  current.view.render(main, ctx());
  scrollTo(0, y);
  if (key) { const el = main.querySelector(`[data-k="${CSS.escape(key)}"]`); if (el) el.focus({ preventScroll: true }); }
}

document.addEventListener('focusout', () => {
  if (!deferred) return;
  setTimeout(() => {
    const a = document.activeElement;
    if (a && $('#main').contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'checkbox') return;
    deferred = false;
    refresh();
  }, 0);
});

export function navigate(href, { replace = false } = {}) {
  const url = new URL(href, location.href);
  if (url.origin !== location.origin) { location.href = href; return; }
  const next = url.pathname + url.search + url.hash;
  if (replace) history.replaceState(null, '', next); else history.pushState(null, '', next);
  render();
}

function renderChrome() {
  const nav = current ? current.nav : 'today';
  const info = planInfo();
  const sync = syncText();
  const user = store.user;
  const who = `<a class="who" href="/account" data-link title="${esc(sync.label)}">
      <span class="avatar ${user ? '' : 'anon'}">${user ? esc(initials(user.name)) : icon('account')}</span>
      <span class="who-text"><span class="n">${user ? esc(user.name) : 'Sign in'}</span><span class="st"><span class="dot ${sync.cls}"></span>${esc(sync.label)}</span></span>
    </a>`;
  let countdown = '';
  if (info.set) {
    const d = info.daysLeft;
    const v = d > 1 ? `${d}<small>days</small>` : d === 1 ? `1<small>day</small>` : d === 0 ? 'Today' : 'Done';
    countdown = `<div class="mini-count"><div class="k">${d >= 0 ? 'Exam in' : 'Exam was'}</div><div class="v">${v}</div><div class="s">${esc(fmtDate(info.exam, { weekday: 'long', month: 'long', day: 'numeric' }))}</div></div>`;
  } else {
    countdown = `<a class="mini-count" href="/account#exam-date" data-link style="color:inherit;text-decoration:none"><div class="k">Exam date</div><div class="s">Set it to date your plan ${icon('arrow')}</div></a>`;
  }
  $('#side').innerHTML = `
    <a class="brand" href="/" data-link><span class="mark">${markSvg()}</span><span><b>CCAR-F</b><span>Study Hub</span></span></a>
    <nav class="nav" aria-label="Sections">${NAV.map(([href, key, label]) => `<a href="${href}" data-link class="${key === nav ? 'on' : ''}"${key === nav ? ' aria-current="page"' : ''}>${icon(key)}<span>${label}</span></a>`).join('')}</nav>
    <div class="side-foot">${countdown}${who}</div>`;
  const whoTop = `<a class="who-top" href="/account" data-link title="${esc(sync.label)}" aria-label="${user ? esc(user.name) + ', ' : ''}${esc(sync.label)}">
      ${user ? `<span class="n">${esc(user.name.split(' ')[0])}</span>` : '<span class="n">Sign in</span>'}
      <span class="avatar ${user ? '' : 'anon'}">${user ? esc(initials(user.name)) : icon('account')}<span class="dot ${sync.cls}"></span></span>
    </a>`;
  $('#topbar').innerHTML = `<a class="brand" href="/" data-link><span class="mark">${markSvg()}</span><span><b>CCAR-F</b> <small>Study Hub</small></span></a>${whoTop}`;
  const tabOn = MORE_KEYS.has(nav) ? 'more' : nav;
  $('#tabbar').innerHTML = TABS.map(([href, key, label]) => `<a href="${href}" data-link class="${key === tabOn ? 'on' : ''}">${icon(key)}<span>${label}</span></a>`).join('');
}

export function markSvg() {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.2"/><path d="m8.4 12.3 2.5 2.5 4.9-5.2"/></svg>';
}

document.addEventListener('click', e => {
  const a = e.target.closest('a');
  if (!a || a.target === '_blank' || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const href = a.getAttribute('href');
  if (!href || !href.startsWith('/') || href.startsWith('//') || href.startsWith('/api/') || /\.[a-z0-9]+$/i.test(href.split(/[?#]/)[0])) return;
  e.preventDefault();
  navigate(href);
});

addEventListener('popstate', () => {
  if (location.pathname + location.search === renderedKey) { scrollToHash(); return; }
  render();
});

store.on(kind => {
  renderChrome();
  if (kind === 'status') return;
  refresh();
});

// Keep "today" honest if the tab stays open past midnight.
let lastDay = new Date().toDateString();
setInterval(() => { const d = new Date().toDateString(); if (d !== lastDay) { lastDay = d; refresh(); renderChrome(); } }, 60_000);

render();
store.checkSession();

if ('serviceWorker' in navigator && !['localhost', '127.0.0.1'].includes(location.hostname)) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}
