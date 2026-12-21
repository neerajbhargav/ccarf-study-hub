import { store } from '../store.js';
import { VIDEOS } from '../data.js';
import { esc, yt, $$ } from '../ui.js';
import { footer } from './shared.js';

let filter = 'All';
const FILTERS = ['All', 'D1', 'D2', 'D3', 'D4', 'D5', 'Optional'];

export const title = () => 'Watch';

export function render(main) {
  const list = VIDEOS.filter(v => filter === 'All' ? true : filter === 'Optional' ? v.pill === 'Optional' : v.dom.includes(filter) || v.dom.includes('All'));
  const seen = VIDEOS.filter(v => store.is('watched', v.id)).length;
  main.innerHTML = `<div class="wrap">
    <p class="eyebrow"><span>Watch</span><span class="acc">${seen} of ${VIDEOS.length} watched</span></p>
    <h1>Videos worth your time</h1>
    <p class="lede">Checked against guide v1.2. Links open at the right start time; the notes say which parts to skip and what speed works.</p>
    <div class="chips" role="group" aria-label="Filter by domain">${FILTERS.map(f => `<button class="chip${f === filter ? ' on' : ''}" data-f="${f}" aria-pressed="${f === filter}">${f}</button>`).join('')}</div>
    <div class="vgrid section" style="margin-top:20px">${list.map(v => {
      const on = store.is('watched', v.id);
      return `<div class="card vid">
        <a class="thumb${on ? ' seen' : ''}" href="${esc(yt(v.id, v.start))}" target="_blank" rel="noopener" aria-label="${esc(v.t)} on YouTube">
          <img loading="lazy" alt="" src="https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg">
          ${v.pill ? `<span class="p">${esc(v.pill)}</span>` : ''}<span class="d">${esc(v.dur)}</span>
        </a>
        <div class="b">
          <a class="vt" href="${esc(yt(v.id, v.start))}" target="_blank" rel="noopener">${esc(v.t)}</a>
          <div class="ch">${esc(v.ch)}</div>
          <div class="how">${esc(v.how)}</div>
          <div class="foot">
            <span class="row" style="gap:5px">${v.dom.map(d => `<span class="tag">${esc(d)}</span>`).join('')}</span>
            <label><input class="cb" type="checkbox" data-k="w-${esc(v.id)}" data-v="${esc(v.id)}"${on ? ' checked' : ''}> Watched</label>
          </div>
        </div>
      </div>`;
    }).join('')}</div>
    ${footer()}
  </div>`;
  $$('.chip', main).forEach(c => c.onclick = () => { filter = c.dataset.f; render(main); });
  $$('input[data-v]', main).forEach(c => c.onchange = () => store.setFlag('watched', c.dataset.v, c.checked));
}
