import { store } from '../store.js';
import { TEXTS, DOMAINS, RESOURCES, LINKS, PLAN_ITEMS } from '../data.js';
import { esc, icon, loadJSON, textBySlug, download, toast, $$ } from '../ui.js';
import { footer } from './shared.js';

let texts = null;
let onScroll = null;

const getTexts = () => loadJSON('/data/texts.json').then(d => (texts = d));
const full = id => (texts ? texts.find(t => t.id === id) : null);

export function title(ctx) {
  const t = ctx.params[0] && textBySlug(ctx.params[0]);
  return t ? t.title : 'Learn';
}

export function leave() {
  if (onScroll) removeEventListener('scroll', onScroll);
  onScroll = null;
}

export function render(main, ctx) {
  leave();
  if (ctx.params[0]) return reader(main, ctx, ctx.params[0]);
  return library(main);
}

function library(main) {
  const read = TEXTS.filter(t => store.is('read', t.id)).length;
  const groups = [...new Set(TEXTS.map(t => t.group))];
  const card = t => {
    const d = t.dom ? DOMAINS.find(x => x.id === t.dom) : null;
    const done = store.is('read', t.id);
    const f = full(t.id);
    return `<a class="card tcard" href="/learn/${t.slug}" data-link>
      ${d ? `<span class="stripe" style="background:var(--d${d.id})"></span>` : ''}
      <div class="num"><span>${t.id}${d ? ` · ${d.key} · ${d.w}%` : ''}</span>${done ? `<span class="badge-ok">${icon('check')} Read</span>` : ''}</div>
      <div class="t">${esc(t.title)}</div>
      <div class="m">${f ? `${icon('clock')} ${f.minutes} min read` : '&nbsp;'}</div>
    </a>`;
  };
  main.innerHTML = `<div class="wrap">
    <p class="eyebrow"><span>Learn</span><span class="acc">${read} of ${TEXTS.length} read</span></p>
    <h1>Study texts</h1>
    <p class="lede">Ten short texts written against the official exam guide. Read them here, or load them into NotebookLM and listen.</p>
    <div class="row"><button class="btn" data-act="nlm">${icon('download')} Download 00 to 07 for NotebookLM</button><a class="btn ghost" href="/learn/08-notebooklm" data-link>How to set up NotebookLM ${icon('arrow')}</a></div>
    ${groups.map(g => `<div class="group-title">${esc(g)}</div><div class="grid auto">${TEXTS.filter(t => t.group === g).map(card).join('')}</div>`).join('')}
    <div class="section">
      <div class="section-head"><div><h2>Practice banks and official sources</h2><p>Learn with this hub's practice exam; measure with fresh mocks on Days 4 and 5.</p></div></div>
      <div class="res">${RESOURCES.map(r => `<a class="card" href="${esc(r.u)}" target="_blank" rel="noopener"><div class="rt">${esc(r.t)}<span>${esc(r.tag)}</span></div><p>${esc(r.d)}</p></a>`).join('')}</div>
      <p class="hint" style="margin-top:12px">Skip sites and videos selling "real exam questions": using them breaks the exam agreement you accept. Skip AI-made quizzes too; the longest option is usually the answer.</p>
    </div>
    ${footer()}
  </div>`;
  main.querySelector('[data-act="nlm"]').onclick = async () => {
    try {
      await getTexts();
      const md = texts.filter(t => +t.id <= 7).map(t => t.md.trim()).join('\n\n---\n\n');
      download('ccarf-study-texts-00-07.md', md + '\n', 'text/markdown');
      toast('Downloaded. Upload it to your notebook as a source.');
    } catch { toast('Could not load the texts. Check your connection.'); }
  };
  if (!texts) getTexts().then(() => { if (location.pathname === '/learn') library(main); }).catch(() => {});
}

function reader(main, ctx, slug) {
  const meta = textBySlug(slug);
  if (!meta) { main.innerHTML = `<div class="wrap"><h1>Not found</h1><p><a href="/learn" data-link>Back to the texts</a></p></div>`; return; }
  const t = full(meta.id);
  if (!t) {
    main.innerHTML = `<div class="wrap"><p class="boot">Loading ${esc(meta.title)}…</p></div>`;
    getTexts().then(() => { if (location.pathname.startsWith('/learn/')) { reader(main, ctx, slug); if (ctx.hash) { const el = document.getElementById(ctx.hash); if (el) el.scrollIntoView(); } } })
      .catch(() => { main.innerHTML = `<div class="wrap"><h1>Offline</h1><p class="lede">This text has not been saved on this device yet. Connect once and it stays available offline.</p></div>`; });
    return;
  }
  const i = TEXTS.findIndex(x => x.id === meta.id);
  const prev = TEXTS[i - 1], next = TEXTS[i + 1];
  const d = meta.dom ? DOMAINS.find(x => x.id === meta.dom) : null;
  const done = store.is('read', meta.id);
  const toc = t.toc.map(h => `<a href="#${esc(h.id)}">${esc(h.text)}</a>`).join('');
  main.innerHTML = `<div class="wrap">
    <a class="btn ghost sm" href="/learn" data-link style="margin-left:-10px">${icon('back')} All texts</a>
    <p class="eyebrow" style="margin-top:14px"><span>Text ${meta.id}</span>${d ? `<span class="acc">${d.key} · ${d.w}% of the exam</span>` : ''}<span>${t.minutes} min read</span></p>
    <h1>${esc(meta.title)}</h1>
    <div class="reader">
      <article class="prose">
        ${toc ? `<details class="toc-mobile"><summary>${icon('learn')} On this page</summary>${toc}</details>` : ''}
        ${t.html}
        <div class="readfoot">
          <button class="btn ${done ? '' : 'pri'}" data-k="mark-read" data-act="read">${done ? `${icon('check')} Read` : 'Mark as read'}</button>
          <button class="btn ghost" data-act="md">${icon('download')} Download .md</button>
        </div>
        <div class="pager">
          ${prev ? `<a class="card prev" href="/learn/${prev.slug}" data-link><small>Previous · ${prev.id}</small><b>${esc(prev.short)}</b></a>` : ''}
          ${next ? `<a class="card next" href="/learn/${next.slug}" data-link><small>Next · ${next.id}</small><b>${esc(next.short)}</b></a>` : ''}
        </div>
      </article>
      ${toc ? `<aside class="toc"><div class="k">On this page</div>${toc}</aside>` : '<aside></aside>'}
    </div>
    ${footer()}
  </div>`;
  main.querySelector('[data-act="read"]').onclick = () => {
    const now = !store.is('read', meta.id);
    store.setFlag('read', meta.id, now);
    if (PLAN_ITEMS.includes('read' + meta.id)) store.setFlag('checks', 'read' + meta.id, now);
    if (now) toast(next ? `Marked as read. Next: ${next.short}.` : 'Marked as read.');
  };
  main.querySelector('[data-act="md"]').onclick = () => download(`${meta.slug}.md`, t.md, 'text/markdown');
  $$('.toc-mobile a', main).forEach(a => a.addEventListener('click', () => a.closest('details').open = false));
  const links = $$('.toc a', main);
  if (links.length) {
    const heads = t.toc.map(h => document.getElementById(h.id)).filter(Boolean);
    onScroll = () => {
      let cur = 0;
      heads.forEach((h, k) => { if (h.getBoundingClientRect().top < 120) cur = k; });
      links.forEach((a, k) => a.classList.toggle('on', k === cur));
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
}
