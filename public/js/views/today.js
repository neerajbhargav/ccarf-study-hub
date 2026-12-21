import { store } from '../store.js';
import { PLAN, TEXTS } from '../data.js';
import { esc, icon, planInfo, planProgress, dayProgress, fmtDate, greeting, ring, ymd, toast } from '../ui.js';
import { dayCard, bindChecks, bookingCard, bindBooking, readiness, domainBars, weightsBar, footer } from './shared.js';

export const title = () => 'Today';

export function render(main) {
  const info = planInfo();
  const user = store.user;
  const now = new Date();
  const idx = info.dayIdx;
  const day = PLAN[idx];
  const prog = planProgress();
  const { attempts, agg } = readiness();

  let eyebrowDay = '';
  let sub = '';
  if (info.phase === 'unset') { eyebrowDay = 'No exam date yet'; sub = 'Set your exam date and the six-day plan lines up behind it. Until then, start with Day 1.'; }
  else if (info.phase === 'before') { eyebrowDay = `Sprint starts ${fmtDate(info.day1, { weekday: 'short', month: 'short', day: 'numeric' })}`; sub = `Day 1 is in ${info.startsIn} day${info.startsIn === 1 ? '' : 's'}. Nothing stops you starting early.`; }
  else if (info.phase === 'after') { eyebrowDay = 'Exam date has passed'; sub = 'If you moved your exam, update the date in Account and the plan re-dates itself.'; }
  else { eyebrowDay = `Day ${idx + 1} of 6`; sub = `Day ${idx + 1}: ${day.title}. ${day.hrs[0].toUpperCase() + day.hrs.slice(1)}.`; }

  // Countdown card
  let countdown;
  if (info.set) {
    const d = info.daysLeft;
    const big = d > 0 ? `${d}<small>day${d === 1 ? '' : 's'} to go</small>` : d === 0 ? 'Today' : 'Done';
    countdown = `<div class="card">
      <p class="card-title">${icon('calendarCheck')} Your exam</p>
      <div class="stat-big">${big}</div>
      <p class="muted" style="margin:10px 0 0">${esc(fmtDate(info.exam, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }))} · <a href="/account#exam-date" data-link>Change</a></p>
    </div>`;
  } else {
    countdown = `<form class="card" id="dateForm">
      <p class="card-title">${icon('calendarCheck')} When is your exam?</p>
      <div class="row"><input class="input" type="date" id="examDate" min="${ymd(now)}" required style="flex:1;min-width:150px"><button class="btn pri" type="submit">Save</button></div>
      <p class="hint" style="margin:10px 0 0">The plan runs over the six days ending on this date.</p>
    </form>`;
  }

  // Plan progress card
  const bars = PLAN.map((d, i) => { const p = dayProgress(d); return `<div class="${i === idx && info.phase === 'during' ? 'now' : ''}" title="Day ${d.day}: ${p.n}/${p.total}"><i style="height:${p.pct}%"></i><span>${d.day}</span></div>`; }).join('');
  const progress = `<div class="card">
    <p class="card-title">${icon('plan')} Plan progress</p>
    <div class="kpi"><div class="ringwrap">${ring(prog.pct, 76, 7)}<b>${prog.pct}%</b></div><div class="lbl"><b>${prog.done} of ${prog.total} items</b>across six days</div></div>
    <div class="daybars">${bars}</div>
  </div>`;

  // Readiness card
  const last = attempts[0];
  const readinessCard = attempts.length
    ? `<div class="card">
        <p class="card-title">${icon('practice')} Practice accuracy</p>
        ${domainBars(agg)}
        <p class="hint" style="margin:12px 0 0">Last: ${esc(last.mode)}, ${last.pct}% (${last.right}/${last.total}). Line marks 85%.</p>
      </div>`
    : `<div class="card">
        <p class="card-title">${icon('practice')} Practice accuracy</p>
        <p style="margin:0 0 14px;color:var(--ink-2)">No practice yet. The 12 official samples give you a baseline in about 25 minutes.</p>
        <a class="btn pri" href="/practice?mode=official" data-link>Start the official samples</a>
      </div>`;

  // Continue reading + notebook
  const next = TEXTS.find(t => !store.is('read', t.id));
  const readCard = next
    ? `<a class="card tcard" href="/learn/${next.slug}" data-link>
        <div class="num"><span>Read next · ${next.id}</span>${icon('arrow')}</div>
        <div class="t">${esc(next.title)}</div>
        <div class="m">${TEXTS.filter(t => store.is('read', t.id)).length} of ${TEXTS.length} texts read</div>
      </a>`
    : `<div class="card tcard"><div class="num"><span>Reading</span></div><div class="t">All ${TEXTS.length} texts read.</div><div class="m">Re-read 07 and your diary the night before.</div></div>`;
  const nb = store.setting('notebookUrl', '');
  const nbCard = nb
    ? `<a class="card tcard" href="${esc(nb)}" target="_blank" rel="noopener">
        <div class="num"><span>NotebookLM</span>${icon('ext')}</div>
        <div class="t">Open your notebook</div>
        <div class="m">${icon('headphones')} Audio episodes, videos, mind map</div>
      </a>`
    : `<a class="card tcard" href="/learn/08-notebooklm" data-link>
        <div class="num"><span>NotebookLM</span>${icon('arrow')}</div>
        <div class="t">Turn the texts into audio and video</div>
        <div class="m">${icon('headphones')} Setup, episode plan and prompts</div>
      </a>`;

  main.innerHTML = `<div class="wrap">
    <div class="hero"><div>
      <p class="eyebrow"><span>${esc(fmtDate(now, { weekday: 'long', month: 'long', day: 'numeric' }))}</span><span class="acc">${esc(eyebrowDay)}</span></p>
      <h1>${esc(greeting(now))}${user ? `, ${esc(user.name.split(' ')[0])}` : ''}</h1>
      <p>${esc(sub)}</p>
    </div></div>
    <div class="grid g3">${countdown}${progress}${readinessCard}</div>
    ${bookingCard()}
    <section class="section">
      <div class="section-head"><div><h2>${info.phase === 'during' ? "Today's checklist" : info.phase === 'after' ? 'Exam day' : 'Day 1 checklist'}</h2><p>Tick items as you go. ${user ? 'Progress syncs to your account.' : 'Progress saves in this browser; sign in to keep it on every device.'}</p></div><a class="btn sm" href="/plan" data-link>All six days ${icon('arrow')}</a></div>
      ${dayCard(idx, info)}
    </section>
    <section class="section grid g2">${readCard}${nbCard}</section>
    <section class="section">
      <div class="section-head"><div><h2>What the exam weighs</h2><p>60 scenario questions in 120 minutes, 4 of 6 scenarios at random, pass at 720 of 1,000.</p></div></div>
      <div class="card">${weightsBar()}</div>
    </section>
    ${footer()}
  </div>`;

  bindChecks(main);
  bindBooking(main);
  const f = main.querySelector('#dateForm');
  if (f) f.onsubmit = e => {
    e.preventDefault();
    const v = main.querySelector('#examDate').value;
    if (!v) return;
    store.setSetting('examDate', v);
    toast('Exam date saved. The plan is dated now.');
  };
}
