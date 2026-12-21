import { store } from '../store.js';
import { esc, icon, download, toast, $$ } from '../ui.js';
import { footer } from './shared.js';

export const title = () => 'Mistake diary';

export function render(main) {
  const list = store.diary();
  main.innerHTML = `<div class="wrap">
    <p class="eyebrow"><span>Mistake diary</span><span class="acc">${list.length} ${list.length === 1 ? 'entry' : 'entries'}</span></p>
    <h1>Every miss, once</h1>
    <p class="lede">One entry per wrong answer: why you picked it, why it was wrong, and the rule that fixes it. Re-read it the night before and the morning of the exam.</p>
    <div class="diary">
      <form class="card" id="dform" autocomplete="off">
        <label class="field"><span>Question or topic</span><input name="q" required maxlength="2000" placeholder="e.g. Batch API for pre-merge checks"></label>
        <label class="field"><span>What I picked, and why</span><textarea name="p" rows="2" maxlength="2000"></textarea></label>
        <label class="field"><span>Why it was wrong</span><textarea name="w" rows="2" maxlength="2000"></textarea></label>
        <label class="field"><span>The rule that fixes it</span><input name="r" maxlength="2000" placeholder="e.g. Blocking work needs the synchronous API"></label>
        <div class="row"><button class="btn pri" type="submit">Add entry</button><button class="btn ghost" type="button" data-act="export"${list.length ? '' : ' disabled'}>${icon('download')} Download</button></div>
      </form>
      <div class="entries">${list.length ? list.map(e => `<div class="card entry">
          <button class="x" data-del="${esc(e.id)}" title="Delete entry" aria-label="Delete entry">${icon('x')}</button>
          <div class="q">${esc(e.q)}</div>
          ${e.p ? `<div class="line"><b>Picked</b>${esc(e.p)}</div>` : ''}
          ${e.w ? `<div class="line"><b>Wrong because</b>${esc(e.w)}</div>` : ''}
          ${e.r ? `<div class="rule">${esc(e.r)}</div>` : ''}
          <div class="when">${e.c ? esc(new Date(e.c).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })) : ''}</div>
        </div>`).join('') : `<div class="empty">No entries yet. Add one for every question you miss, starting with the official samples.</div>`}</div>
    </div>
    ${footer()}
  </div>`;
  const f = main.querySelector('#dform');
  f.onsubmit = e => {
    e.preventDefault();
    const v = n => f.elements[n].value.trim();
    if (!v('q')) return;
    store.addDiary({ q: v('q'), p: v('p'), w: v('w'), r: v('r') });
    f.reset();
    f.elements.q.blur();
    toast('Added to your diary.');
  };
  main.querySelector('[data-act="export"]').onclick = () => {
    const md = '# CCAR-F mistake diary\n\n' + store.diary().slice().reverse().map((e, i) => `## ${i + 1}. ${e.q}\n- Picked: ${e.p || ''}\n- Wrong because: ${e.w || ''}\n- Rule: ${e.r || ''}\n`).join('\n');
    download('ccarf-mistake-diary.md', md, 'text/markdown');
  };
  $$('[data-del]', main).forEach(b => b.onclick = () => { if (confirm('Delete this entry?')) store.removeDiary(b.dataset.del); });
}
