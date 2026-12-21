// Practice exam: timed simulations, domain drills, official samples, retry misses.
// An attempt in progress survives reloads (saved to this browser).
import { store } from '../store.js';
import { DOMAINS } from '../data.js';
import { esc, icon, loadJSON, toast, $, $$ } from '../ui.js';
import { readiness, domainBars, footer } from './shared.js';

let Q = null;
let S = null;
let R = null;
let tick = null;
let active = false;
let mainEl = null;
let strikeMode = false;
let restored = false;
const SKEY = 'ccarf.px.session';
const NAMES = { sim: 'Exam simulation', full: 'Full bank', official: 'Official samples', drill: 'Domain drill', misses: 'Retry my misses' };
const LET = ['A', 'B', 'C', 'D'];

const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = sec => { sec = Math.max(0, Math.round(sec)); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); };
const prepare = q => { const order = shuffle([0, 1, 2, 3]); return { ...q, order, correctPos: order.indexOf(q.a) }; };
const byId = () => Object.fromEntries([...Q.questions, ...Q.official].map(q => [q.id, q]));
const domName = d => (DOMAINS.find(x => x.id === +d) || {}).long || `Domain ${d}`;

export const title = () => 'Practice';
export function leave() { active = false; document.removeEventListener('keydown', onKey); }
export function onStore() { return (S && !S.done) || R ? false : undefined; }

export function render(main, ctx) {
  mainEl = main;
  active = true;
  document.removeEventListener('keydown', onKey);
  document.addEventListener('keydown', onKey);
  if (!Q) {
    main.innerHTML = '<div class="wrap"><p class="boot">Loading questions…</p></div>';
    loadJSON('/data/questions.json').then(d => { Q = d; if (active) render(main, ctx); })
      .catch(() => { main.innerHTML = '<div class="wrap"><h1>Offline</h1><p class="lede">The question bank has not been saved on this device yet. Connect once and it stays available offline.</p></div>'; });
    return;
  }
  if (!restored) { restored = true; restoreSession(); }
  const mode = ctx.query.get('mode');
  if (mode) {
    history.replaceState(null, '', '/practice');
    if (!(S && !S.done) && startMode(mode, +ctx.query.get('d') || 1)) return;
  }
  if (S && !S.done) return renderQ();
  if (R) return renderResults();
  home();
}

// ---------- session ----------
function saveSession() {
  try {
    if (!S || S.done) { localStorage.removeItem(SKEY); return; }
    const lite = { ...S, qs: S.qs.map(q => ({ id: q.id, order: q.order })) };
    localStorage.setItem(SKEY, JSON.stringify(lite));
  } catch { /* ignore */ }
}

function restoreSession() {
  try {
    const lite = JSON.parse(localStorage.getItem(SKEY) || 'null');
    if (!lite || !lite.qs) return;
    const map = byId();
    const qs = lite.qs.map(x => map[x.id] && { ...map[x.id], order: x.order, correctPos: x.order.indexOf(map[x.id].a) }).filter(Boolean);
    if (qs.length !== lite.qs.length) { localStorage.removeItem(SKEY); return; }
    S = { ...lite, qs };
    if (S.seconds) startTimer();
  } catch { localStorage.removeItem(SKEY); }
}

function startMode(mode, d) {
  if (mode === 'official') return start('official', Q.official.slice(), 0, true);
  if (mode === 'drill') return start('drill', shuffle(Q.questions.filter(q => q.d === d)), 0, true, d);
  if (mode === 'full') return start('full', [1, 2, 3, 4, 5, 6].flatMap(s => shuffle(Q.questions.filter(q => q.s === s))), 120 * 60, false);
  if (mode === 'sim') { const sc = shuffle([1, 2, 3, 4, 5, 6]).slice(0, 4); return start('sim', sc.flatMap(s => shuffle(Q.questions.filter(q => q.s === s))), 80 * 60, false); }
  if (mode === 'misses') {
    const ids = new Set(store.missed());
    const pool = [...Q.questions, ...Q.official].filter(q => ids.has(q.id));
    if (!pool.length) { toast('No misses to retry yet.'); return false; }
    return start('misses', shuffle(pool), 0, true);
  }
  return false;
}

function start(mode, qs, seconds, instant, dom) {
  R = null;
  S = { mode, dom: dom || null, qs: qs.map(prepare), i: 0, ans: {}, struck: {}, flag: {}, revealed: {}, instant, seconds, startedAt: Date.now(), done: false };
  if (seconds) startTimer();
  saveSession();
  renderQ();
  return true;
}

function startTimer() {
  clearInterval(tick);
  tick = setInterval(updateTimer, 500);
}

function remaining() { return S.seconds - (Date.now() - S.startedAt) / 1000; }

function updateTimer() {
  if (!S || !S.seconds || S.done) { clearInterval(tick); return; }
  const r = remaining();
  const t = active && $('#pxTimer');
  if (t) { t.textContent = fmt(r); t.classList.toggle('low', r < 300); }
  if (r <= 0) finish(true);
}

// ---------- home ----------
function home() {
  clearInterval(tick);
  S = null;
  saveSession();
  const { attempts, agg } = readiness();
  const misses = store.missed().length;
  const mode = (key, ic, h, p, tag, dis) => `<button class="card mode${dis ? ' dis' : ''}" data-mode="${key}"${dis ? ' aria-disabled="true"' : ''}><span class="ic">${icon(ic)}</span><h3>${h}</h3><p>${p}</p><span class="tag">${tag}</span></button>`;
  mainEl.innerHTML = `<div class="wrap">
    <p class="eyebrow"><span>Practice</span><span class="acc">Guide v1.2</span></p>
    <h1>Practice exam</h1>
    <p class="lede">60 original scenario questions written against the v1.2 task statements, plus the 12 official samples. Options shuffle on every attempt, and the right answer is the longest option in only 15 of the 60, so length gives nothing away.</p>
    <div class="modes">
      ${mode('official', 'spark', 'Official samples', 'The 12 sample questions from the exam guide, with instant feedback. The best first diagnostic.', 'Instant feedback')}
      ${mode('drill', 'practice', 'Domain drill', 'One domain at a time, untimed, with the explanation after every answer.', 'Instant feedback')}
      ${mode('sim', 'clock', 'Exam simulation', '4 random scenarios, 40 questions, 80 minutes: the real exam\'s 2 minutes a question. Answers at the end.', 'Timed · strike-out · flag')}
      ${mode('full', 'plan', 'Full bank', 'All 6 scenarios, 60 questions, 120 minutes. Same length as the real exam.', 'Timed · 120:00')}
      ${mode('misses', 'flag', 'Retry my misses', misses ? `${misses} question${misses === 1 ? '' : 's'} you got wrong before.` : 'Nothing yet. Misses from any mode land here.', 'Spaced review', !misses)}
    </div>
    <div class="card" id="drillPick" hidden style="margin-top:12px">
      <div class="row"><select class="input" id="domSel" style="flex:1;min-width:220px">${DOMAINS.map(d => `<option value="${d.id}">${d.key}: ${esc(d.long)} (${Q.questions.filter(q => q.d === d.id).length})</option>`).join('')}</select><button class="btn pri" data-act="drillGo">Start drill</button></div>
    </div>
    <div class="grid g2 section">
      <div class="card"><p class="card-title">${icon('practice')} Accuracy by domain</p>${domainBars(agg)}<p class="hint" style="margin:12px 0 0">Across all attempts, answered questions only. The line marks 85%.</p></div>
      <div class="card"><p class="card-title">${icon('learn')} How to use it</p>
        <p style="margin:0 0 8px;color:var(--ink-2);font-size:14.5px">Day 1: official samples. Days 2 to 4: the drill right after each domain's reading. Day 5: retry your misses after Mock 2. The full bank reuses the drill questions, so treat it as extra timed practice, not a fresh score.</p>
        <p class="hint" style="margin:0">Keyboard: 1-4 or A-D to answer, X then 1-4 to strike, F to flag, arrows to move.</p></div>
    </div>
    ${attempts.length ? `<div class="card section" style="padding:6px 8px">
      <table class="hist"><thead><tr><th>When</th><th>Mode</th><th>Score</th><th>Weakest</th></tr></thead><tbody>
      ${attempts.slice(0, 10).map(h => { const w = weakest(h.dom); return `<tr><td>${esc(new Date(h.when).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}</td><td>${esc(h.mode)}</td><td><b>${h.pct}%</b> <span class="muted">${h.right}/${h.total}</span></td><td>${w ? esc(w) : '<span class="muted">-</span>'}</td></tr>`; }).join('')}
      </tbody></table></div>` : ''}
    <p class="hint section">${esc(Q.attribution ? Q.attribution.official : '')}</p>
    ${footer()}
  </div>`;
  $$('.mode', mainEl).forEach(c => c.onclick = () => {
    const m = c.dataset.mode;
    if (m === 'drill') { const p = $('#drillPick', mainEl); p.hidden = false; $('#domSel', mainEl).focus(); return; }
    if (c.classList.contains('dis')) return;
    if ((m === 'sim' || m === 'full') && !confirm(`${NAMES[m]}: ${m === 'sim' ? '40 questions, 80 minutes' : '60 questions, 120 minutes'}. The timer starts now and keeps running if you leave this page. Ready?`)) return;
    startMode(m, 1);
  });
  $('[data-act="drillGo"]', mainEl).onclick = () => startMode('drill', +$('#domSel', mainEl).value);
}

function weakest(dom) {
  if (!dom) return '';
  const e = Object.entries(dom).filter(([, v]) => v[1]).map(([d, v]) => [d, Math.round((v[0] / v[1]) * 100)]).sort((a, b) => a[1] - b[1]);
  return e.length ? `D${e[0][0]} (${e[0][1]}%)` : '';
}

// ---------- question ----------
function renderQ() {
  if (!S || !active) return;
  const q = S.qs[S.i];
  const sc = Q.scenarios[q.s];
  const answered = Object.keys(S.ans).length;
  const show = S.instant && S.revealed[q.id];
  const opts = q.order.map((oi, pos) => {
    let cls = 'opt';
    if (S.ans[q.id] === pos) cls += ' sel';
    if ((S.struck[q.id] || []).includes(pos)) cls += ' struck';
    if (show) { if (pos === q.correctPos) cls += ' right'; else if (S.ans[q.id] === pos) cls += ' wrong'; }
    return `<div class="${cls}" data-pos="${pos}" role="button" tabindex="0" aria-label="Option ${LET[pos]}"><span class="let">${LET[pos]}</span><span class="txt">${q.o[oi]}</span>${show ? '<span></span>' : `<button class="x" data-strike="${pos}" title="Strike out" aria-label="Strike out ${LET[pos]}">${icon('x')}</button>`}</div>`;
  }).join('');
  const last = S.i === S.qs.length - 1;
  mainEl.innerHTML = `
    <div class="exambar"><div class="row">
      <span class="pill acc">${esc(NAMES[S.mode])}${S.dom ? ` · D${S.dom}` : ''}</span>
      <span class="pill">Q ${S.i + 1} / ${S.qs.length}<span class="hide-sm"> · answered ${answered}</span></span>
      <span class="spacer"></span>
      ${S.seconds ? `<span class="timer" id="pxTimer">${fmt(remaining())}</span>` : ''}
      <button class="btn sm ghost exit" data-act="exit" aria-label="Exit this attempt">${icon('x')}<span class="hide-sm">Exit</span></button>
    </div><div class="eprog"><i style="width:${(answered / S.qs.length) * 100}%"></i></div></div>
    <div class="wrap exam">
      <aside class="scen"><div class="k">Scenario</div><h3>${sc.name}</h3><p>${sc.ctx}</p></aside>
      <section>
        <div class="card qbox">
          <div class="qmeta"><span>Question ${S.i + 1}</span>${S.instant ? `<span>· D${q.d} ${esc(domName(q.d))}</span><span>· Task ${esc(q.t)}</span>` : ''}</div>
          <p class="qtext">${q.q}</p>
          ${opts}
          ${show ? `<div class="expl"><b>${S.ans[q.id] === q.correctPos ? '<span class="ok">Correct.</span>' : '<span class="bad">Not quite.</span>'}</b> ${q.e}</div>` : ''}
          <div class="qnav">
            <div class="row"><button class="btn" data-act="prev"${S.i === 0 ? ' disabled' : ''}>${icon('back')} Back</button><button class="btn${S.flag[q.id] ? ' flagon' : ''}" data-act="flag">${icon('flag')} ${S.flag[q.id] ? 'Flagged' : 'Flag'}</button></div>
            <div class="row">${S.instant && S.ans[q.id] !== undefined && !show ? '<button class="btn pri" data-act="check">Check answer</button>' : ''}${!last ? `<button class="btn ${S.instant && !show && S.ans[q.id] !== undefined ? '' : 'pri'}" data-act="next">Next ${icon('arrow')}</button>` : `<button class="btn pri" data-act="finish">${S.instant ? 'See summary' : 'Submit exam'}</button>`}</div>
          </div>
        </div>
        <div class="qdots">${S.qs.map((qq, k) => { let c = 'qdot'; if (S.ans[qq.id] !== undefined) c += ' ans'; if (k === S.i) c += ' cur'; if (S.flag[qq.id]) c += ' flag'; if (S.instant && S.revealed[qq.id]) c += S.ans[qq.id] === qq.correctPos ? ' r' : ' w'; return `<button class="${c}" data-k="${k}" aria-label="Question ${k + 1}">${k + 1}</button>`; }).join('')}</div>
        <p class="hint" style="margin-top:12px">${S.instant ? 'Pick an answer, then Check. ' : 'Answers are revealed after you submit. '}Strike out options you have ruled out with the ✕. Flag questions to revisit.</p>
      </section>
    </div>`;
  $$('.opt', mainEl).forEach(el => {
    const pick = e => { if (e.target.closest('.x') || show) return; S.ans[q.id] = +el.dataset.pos; saveSession(); renderQ(); };
    el.onclick = pick;
    el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } };
  });
  $$('.x', mainEl).forEach(b => b.onclick = e => { e.stopPropagation(); toggleStrike(q.id, +b.dataset.strike); });
  $$('.qdot', mainEl).forEach(d => d.onclick = () => { S.i = +d.dataset.k; saveSession(); renderQ(); });
  const on = (a, fn) => { const el = $(`[data-act="${a}"]`, mainEl); if (el) el.onclick = fn; };
  on('prev', () => { S.i--; saveSession(); renderQ(); });
  on('next', () => { if (S.instant && S.ans[q.id] !== undefined) S.revealed[q.id] = true; S.i++; saveSession(); renderQ(); });
  on('check', () => { S.revealed[q.id] = true; saveSession(); renderQ(); });
  on('flag', () => { S.flag[q.id] = !S.flag[q.id]; saveSession(); renderQ(); });
  on('finish', () => { if (S.instant && S.ans[q.id] !== undefined) S.revealed[q.id] = true; confirmFinish(); });
  on('exit', () => { if (confirm('Leave this attempt? It will not be scored.')) { S = null; saveSession(); home(); scrollTo(0, 0); } });
  scrollTo(0, 0);
}

function toggleStrike(id, pos) {
  const a = S.struck[id] || [];
  S.struck[id] = a.includes(pos) ? a.filter(x => x !== pos) : [...a, pos];
  saveSession();
  renderQ();
}

function confirmFinish() {
  const un = S.qs.filter(q => S.ans[q.id] === undefined).length;
  const fl = S.qs.filter(q => S.flag[q.id]).length;
  if (!S.instant && (un || fl) && !confirm(`${un} unanswered and ${fl} flagged. Submit anyway?`)) return;
  finish(false);
}

function finish(timeUp) {
  clearInterval(tick);
  S.done = true;
  const res = S.qs.map(q => ({ q, your: S.ans[q.id], ok: S.ans[q.id] === q.correctPos }));
  const right = res.filter(r => r.ok).length, total = res.length, pct = Math.round((right / total) * 100);
  const byD = {}, byS = {}, dom = {};
  for (const r of res) {
    (byD[r.q.d] ||= { r: 0, t: 0 }).t++; if (r.ok) byD[r.q.d].r++;
    (byS[r.q.s] ||= { r: 0, t: 0 }).t++; if (r.ok) byS[r.q.s].r++;
    if (r.your !== undefined) { (dom[r.q.d] ||= [0, 0])[1]++; if (r.ok) dom[r.q.d][0]++; }
  }
  const secs = Math.round((Date.now() - S.startedAt) / 1000);
  store.recordAnswers(res.filter(r => r.your !== undefined).map(r => ({ id: r.q.id, ok: r.ok })));
  R = { res, right, total, pct, byD, byS, timeUp, secs, timed: !!S.seconds, flag: { ...S.flag }, mode: S.mode, qs: S.qs };
  store.addAttempt({ when: Date.now(), mode: NAMES[S.mode] + (S.dom ? ` D${S.dom}` : ''), right, total, pct, secs, dom });
  saveSession();
  if (active) renderResults();
  else toast(timeUp ? "Time's up on your practice exam. Results are in Practice." : 'Practice attempt scored.');
}

function renderResults() {
  const { res, right, total, pct, byD, byS, timeUp, secs, timed } = R;
  const verdict = pct >= 85 ? ['ok', 'Exam-ready range. Keep the buffer: real questions are longer than these.'] : pct >= 72 ? ['mid', 'Borderline. Review every miss below, then re-drill your weakest domain.'] : ['bad', 'Not yet. Re-read the texts for your two weakest domains, then retry your misses.'];
  const bar = (label, v) => { const p = Math.round((v.r / v.t) * 100); const col = p >= 85 ? 'var(--ok)' : p >= 72 ? 'var(--warn)' : 'var(--bad)'; return `<div class="dbar" style="grid-template-columns:minmax(110px,190px) minmax(0,1fr) 74px"><span class="small">${esc(label)}</span><span class="track"><i style="width:${p}%;background:${col}"></i><b></b></span><span class="v">${p}% <span class="muted small">${v.r}/${v.t}</span></span></div>`; };
  const wrong = res.filter(r => !r.ok).length;
  mainEl.innerHTML = `<div class="wrap">
    <p class="eyebrow"><span>Results</span><span class="acc">${esc(NAMES[R.mode])}</span></p>
    <h1>${timeUp ? "Time's up" : 'Your results'}</h1>
    <div class="card"><div class="score"><div class="big">${pct}%</div><div><div class="verdict ${verdict[0]}">${right} of ${total} correct</div><p style="margin:4px 0 0;color:var(--ink-2)">${verdict[1]}${timed ? ` Time used ${fmt(secs)}.` : ''}</p><p class="hint" style="margin:6px 0 0">Percent correct, not a scaled score. Anthropic does not publish how raw scores map to the 720 cut.</p></div></div></div>
    <div class="grid g2 section">
      <div class="card"><p class="card-title">By domain</p><div class="dbars">${Object.keys(byD).sort().map(d => bar(`D${d} ${domName(d)}`, byD[d])).join('')}</div></div>
      <div class="card"><p class="card-title">By scenario</p><div class="dbars">${Object.keys(byS).sort().map(s => bar(Q.scenarios[s].name, byS[s])).join('')}</div></div>
    </div>
    <div class="row section">
      <button class="btn pri" data-act="home">Back to modes</button>
      <button class="btn" data-act="retry"${wrong ? '' : ' disabled'}>Retry the ${wrong} I missed</button>
      <a class="btn ghost" href="/diary" data-link>${icon('diary')} Log misses in the diary</a>
      <span class="spacer"></span>
      <select class="input" id="revFilter" style="width:auto"><option value="w">Show wrong and skipped</option><option value="a">Show all</option><option value="f">Show flagged</option></select>
    </div>
    <div id="review"></div>
    ${footer()}
  </div>`;
  const draw = () => {
    const f = $('#revFilter', mainEl).value;
    const list = res.filter(r => (f === 'a' ? true : f === 'f' ? R.flag[r.q.id] : !r.ok));
    $('#review', mainEl).innerHTML = list.length ? list.map(r => {
      const q = r.q, k = R.qs.indexOf(q);
      return `<div class="card rev"><div class="head"><span class="rbadge ${r.your === undefined ? 's' : r.ok ? 'r' : 'w'}">${r.your === undefined ? 'Skipped' : r.ok ? 'Correct' : 'Wrong'}</span><span>Q${k + 1} · ${esc(Q.scenarios[q.s].name)} · D${q.d} · Task ${esc(q.t)}</span></div>
        <p class="qtext" style="margin-top:10px">${q.q}</p>
        ${q.order.map((oi, pos) => `<div class="opt static ${pos === q.correctPos ? 'right' : r.your === pos ? 'wrong' : ''}"><span class="let">${LET[pos]}</span><span class="txt">${q.o[oi]}</span></div>`).join('')}
        <div class="expl">${q.e}</div></div>`;
    }).join('') : '<p class="hint" style="margin-top:14px">Nothing to show for this filter.</p>';
  };
  $('#revFilter', mainEl).onchange = draw;
  draw();
  $('[data-act="home"]', mainEl).onclick = () => { R = null; home(); scrollTo(0, 0); };
  $('[data-act="retry"]', mainEl).onclick = () => {
    const wrongQs = res.filter(r => !r.ok).map(r => { const { order, correctPos, ...base } = r.q; return base; });
    start('misses', shuffle(wrongQs), 0, true);
  };
  scrollTo(0, 0);
}

// ---------- keyboard ----------
function onKey(e) {
  if (!active || !S || S.done) return;
  if (e.target.closest && e.target.closest('input, select, textarea')) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const q = S.qs[S.i];
  const k = e.key.toLowerCase();
  const map = { 1: 0, 2: 1, 3: 2, 4: 3, a: 0, b: 1, c: 2, d: 3 };
  if (k === 'x') { strikeMode = true; return; }
  if (k in map) {
    e.preventDefault();
    if (strikeMode) { strikeMode = false; toggleStrike(q.id, map[k]); return; }
    if (S.instant && S.revealed[q.id]) return;
    S.ans[q.id] = map[k]; saveSession(); renderQ(); return;
  }
  strikeMode = false;
  if (k === 'f') { S.flag[q.id] = !S.flag[q.id]; saveSession(); renderQ(); }
  else if (e.key === 'ArrowRight' || (e.key === 'Enter' && !e.target.closest('button'))) {
    if (S.instant && S.ans[q.id] !== undefined && !S.revealed[q.id]) { S.revealed[q.id] = true; saveSession(); renderQ(); return; }
    if (S.i < S.qs.length - 1) { S.i++; saveSession(); renderQ(); }
  } else if (e.key === 'ArrowLeft') { if (S.i > 0) { S.i--; saveSession(); renderQ(); } }
}
