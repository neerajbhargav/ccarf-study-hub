// Pieces used by more than one view.
import { store } from '../store.js';
import { PLAN, DOMAINS, LINKS } from '../data.js';
import { esc, icon, fmtDate, dayProgress, resolveLink, linkAttrs, $$ } from '../ui.js';

export function dayCard(idx, info, { compact = false } = {}) {
  const d = PLAN[idx];
  const p = dayProgress(d);
  const date = info.set ? fmtDate(info.dates[idx], { weekday: 'long', month: 'short', day: 'numeric' }) : '';
  const items = d.items.map(([id, label, token, dur]) => {
    const on = store.is('checks', id);
    const l = resolveLink(token);
    const go = l ? `<a class="go" ${linkAttrs(l)}>Open ${icon(l.ext ? 'ext' : 'arrow')}</a>` : '';
    return `<li class="item${on ? ' done' : ''}">
      <input class="cb" type="checkbox" id="ck-${id}" data-k="${id}"${on ? ' checked' : ''}>
      <label for="ck-${id}">${esc(label)}${dur ? `<span class="dur">${esc(dur)}</span>` : ''}</label>
      ${go}
    </li>`;
  }).join('');
  return `<div class="card daycard">
    <div class="dayhead">
      <h3>Day ${d.day}${date ? ` · ${esc(date)}` : ''}: ${esc(d.title)}</h3>
      <span class="meta">${esc(d.hrs)}</span>
      <span class="prog">${p.n}/${p.total} done</span>
    </div>
    <div class="pbar"><i style="width:${p.pct}%"></i></div>
    <ul class="items">${items}</ul>
    ${d.gate && !compact ? `<div class="gate">${d.gate}</div>` : ''}
  </div>`;
}

export function bindChecks(root) {
  $$('input.cb[data-k]', root).forEach(c => {
    c.addEventListener('change', () => {
      const id = c.dataset.k;
      store.setFlag('checks', id, c.checked);
      if (id === 'book' && c.checked && !store.setting('booked', false)) store.setSetting('booked', true);
      const r = id.match(/^read(\d\d)$/);
      if (r && store.is('read', r[1]) !== c.checked) store.setFlag('read', r[1], c.checked);
    });
  });
}

export function bookingCard() {
  if (store.setting('booked', false)) return '';
  return `<div class="alert warn" style="margin-top:22px">
    ${icon('alert')}
    <div class="body">
      <b>Your seat is not booked yet</b>
      <p>Book first; the plan assumes a fixed date. Registration runs through Anthropic Partner Academy and needs a company email on a Claude Partner Network domain.</p>
      <ol>
        <li>Open the exam page, select Register, and confirm your name exactly as on your ID. It locks for a year.</li>
        <li>Continue to Pearson, pick online (OnVUE) or a test center, and pay. Have your card ready; checkout times out.</li>
        <li>Sign-in codes and the Pearson confirmation go to your Partner Academy email.</li>
      </ol>
    </div>
    <div class="row">
      <a class="btn pri" href="${LINKS.register}" target="_blank" rel="noopener">Open registration ${icon('ext')}</a>
      <button class="btn" data-act="booked">I booked it</button>
    </div>
  </div>`;
}

export function bindBooking(root) {
  const b = root.querySelector('[data-act="booked"]');
  if (b) b.onclick = () => { store.setSetting('booked', true); store.setFlag('checks', 'book', true); };
}

export function readiness() {
  const att = store.attempts();
  const agg = {};
  for (const a of att) for (const [d, [r, t]] of Object.entries(a.dom || {})) { (agg[d] ||= [0, 0]); agg[d][0] += r; agg[d][1] += t; }
  return { attempts: att, agg };
}

export function domainBars(agg) {
  return `<div class="dbars">${DOMAINS.map(d => {
    const v = agg[d.id];
    const pct = v && v[1] ? Math.round((v[0] / v[1]) * 100) : null;
    const col = pct === null ? 'var(--line-2)' : pct >= 85 ? 'var(--ok)' : pct >= 72 ? 'var(--warn)' : 'var(--bad)';
    return `<div class="dbar" title="${esc(d.long)}${v ? `: ${v[0]} of ${v[1]} correct` : ''}"><span class="k">${d.key}</span><span class="track"><i style="width:${pct ?? 0}%;background:${col}"></i><b></b></span><span class="v">${pct === null ? '<span class="muted">-</span>' : pct + '%'}</span></div>`;
  }).join('')}</div>`;
}

export function weightsBar() {
  return `<div class="weights">${DOMAINS.map(d => `<div style="flex:${d.w};background:var(--d${d.id})"></div>`).join('')}</div>
    <div class="wlab">${DOMAINS.map(d => `<div style="flex:${d.w}"><b>${d.w}%</b>${d.key} ${esc(d.name)}${d.note ? `<br><em>${d.note}</em>` : ''}</div>`).join('')}</div>`;
}

export function footer() {
  return `<footer class="foot"><span>Unofficial study tool, not affiliated with or endorsed by Anthropic. Built against exam guide v1.2 (December 2026); the official guide wins when anything disagrees.</span><span><a href="${LINKS.repo}" target="_blank" rel="noopener">Source on GitHub</a></span></footer>`;
}
