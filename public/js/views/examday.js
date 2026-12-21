import { store } from '../store.js';
import { EXAM_DAY, LINKS } from '../data.js';
import { esc, icon, planInfo, fmtDate, $$ } from '../ui.js';
import { footer } from './shared.js';

export const title = () => 'Exam day';

export function render(main) {
  const info = planInfo();
  main.innerHTML = `<div class="wrap">
    <p class="eyebrow"><span>Exam day</span>${info.set ? `<span class="acc">${esc(fmtDate(info.exam, { weekday: 'long', month: 'long', day: 'numeric' }))}</span>` : ''}</p>
    <h1>On the day</h1>
    <p class="lede">From Anthropic's certification FAQ and Pearson's OnVUE rules. Tick each one off the morning of.</p>
    <div class="card daycard">
      <ul class="items">${EXAM_DAY.map(([id, text]) => { const on = store.is('checks', id); return `<li class="item${on ? ' done' : ''}"><input class="cb" type="checkbox" id="ck-${id}" data-k="${id}"${on ? ' checked' : ''}><label for="ck-${id}">${esc(text)}</label><span></span></li>`; }).join('')}</ul>
    </div>
    <div class="grid g3 section">
      <div class="card"><p class="card-title">${icon('clock')} Pace</p><div class="stat-big" style="font-size:44px">2:00</div><p class="muted" style="margin:8px 0 0">per question. 60 questions, 120 minutes.</p></div>
      <div class="card"><p class="card-title">${icon('flag')} Flag at</p><div class="stat-big" style="font-size:44px">2:30</div><p class="muted" style="margin:8px 0 0">Move on, come back later. Keep 10 minutes for flags.</p></div>
      <div class="card"><p class="card-title">${icon('practice')} Pass mark</p><div class="stat-big" style="font-size:44px">720</div><p class="muted" style="margin:8px 0 0">of 1,000, scaled. The score shows on screen at the end.</p></div>
    </div>
    <div class="card section">
      <p class="card-title">${icon('learn')} The night before</p>
      <p style="margin:0 0 12px">Read <a href="/learn/07-rapid-review" data-link>07, the rapid review</a>, then your <a href="/diary" data-link>mistake diary</a>. Listen to the night-before brief if you made it. No new material, and sleep.</p>
      <a class="btn sm" href="${LINKS.faq}" target="_blank" rel="noopener">Certification FAQ ${icon('ext')}</a>
    </div>
    ${footer()}
  </div>`;
  $$('input.cb[data-k]', main).forEach(c => c.onchange = () => store.setFlag('checks', c.dataset.k, c.checked));
}
