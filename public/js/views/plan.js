import { PLAN } from '../data.js';
import { esc, icon, planInfo, dayProgress, fmtDate, $$ } from '../ui.js';
import { dayCard, bindChecks, footer } from './shared.js';

let sel = null;

export const title = () => 'Plan';

export function render(main, ctx) {
  const info = planInfo();
  const q = parseInt(ctx.query.get('day'), 10);
  if (q >= 1 && q <= 6) sel = q - 1;
  if (sel === null) sel = info.dayIdx;
  const tabs = PLAN.map((d, i) => {
    const p = dayProgress(d);
    const date = info.set ? fmtDate(info.dates[i], { weekday: 'short', month: 'short', day: 'numeric' }) : d.hrs;
    const now = info.phase === 'during' && i === info.dayIdx;
    return `<button class="daytab${i === sel ? ' on' : ''}" data-i="${i}" aria-pressed="${i === sel}">
      <b>Day ${d.day}${now ? '<span class="now">TODAY</span>' : ''}</b>
      <small>${esc(date)} · ${p.n}/${p.total}</small>
      <div class="mbar"><i style="width:${p.pct}%"></i></div>
    </button>`;
  }).join('');

  main.innerHTML = `<div class="wrap">
    <p class="eyebrow"><span>Six-day plan</span><span class="acc">${info.set ? `Day 1 is ${esc(fmtDate(info.day1, { weekday: 'long', month: 'short', day: 'numeric' }))}` : 'Set an exam date to see real dates'}</span></p>
    <h1>The plan</h1>
    <p class="lede">About 14 desk hours plus 3 hours of audio. The order follows the weights and where candidates miss most. Two fresh, timed mocks on Days 4 and 5 decide whether you sit or move the date.</p>
    <div class="daytabs" role="tablist">${tabs}</div>
    ${dayCard(sel, info)}
    <div class="grid g2 section">
      <a class="card tcard" href="/learn/09-six-day-plan" data-link><div class="num"><span>Text 09</span>${icon('arrow')}</div><div class="t">The full plan, with time blocks and two hands-on labs</div><div class="m">Lab A: Claude Code config · Lab B: the API loop</div></a>
      <a class="card tcard" href="/learn/08-notebooklm" data-link><div class="num"><span>Text 08</span>${icon('arrow')}</div><div class="t">The NotebookLM episode plan and prompts</div><div class="m">${icon('headphones')} E1 to E8, two videos, flashcards</div></a>
    </div>
    ${footer()}
  </div>`;
  bindChecks(main);
  $$('.daytab', main).forEach(b => b.onclick = () => { sel = +b.dataset.i; render(main, ctx); });
}
