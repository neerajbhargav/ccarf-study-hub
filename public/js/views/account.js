import { store } from '../store.js';
import { esc, icon, initials, syncText, download, toast, ymd } from '../ui.js';
import { footer } from './shared.js';

let tab = 'signin';
let prefillName = '';

export const title = () => 'Account';

export function render(main) {
  const prev = main.querySelector('#authForm');
  if (prev && prev.elements.name.value) prefillName = prev.elements.name.value;
  const user = store.user;
  const sync = syncText();
  const examDate = store.setting('examDate', '');
  const booked = !!store.setting('booked', false);
  const nb = store.setting('notebookUrl', '');

  const authCard = `<div class="card">
    <div class="seg" role="tablist">
      <button type="button" data-tab="signin" class="${tab === 'signin' ? 'on' : ''}">Sign in</button>
      <button type="button" data-tab="signup" class="${tab === 'signup' ? 'on' : ''}">Create account</button>
    </div>
    <form id="authForm" class="grid" style="margin-top:18px;max-width:420px" autocomplete="on">
      <label class="field"><span>Your name</span><input name="name" autocomplete="username" required minlength="2" maxlength="32" value="${esc(prefillName)}" placeholder="The name you will sign in with"></label>
      <label class="field"><span>Passphrase</span><input name="pass" type="password" autocomplete="${tab === 'signup' ? 'new-password' : 'current-password'}" required minlength="8" placeholder="At least 8 characters"></label>
      <p class="err" id="authErr" role="alert"></p>
      <div class="row"><button class="btn pri" type="submit">${tab === 'signup' ? 'Create account' : 'Sign in'}</button></div>
      <p class="hint" style="margin:0">Anything you did on this device before signing in moves into your account.${tab === 'signup' ? ' There is no email reset, so let your browser or password manager save the passphrase.' : ''}</p>
    </form>
  </div>`;

  const profileCard = `<div class="card">
    <div class="profile">
      <span class="avatar">${esc(initials(user ? user.name : ''))}</span>
      <div style="flex:1;min-width:0"><b>${esc(user ? user.name : '')}</b><span class="muted small" style="display:flex;align-items:center;gap:6px"><span class="dot ${sync.cls}"></span>${esc(sync.label)}${store.lastSync ? ` · last sync ${esc(new Date(store.lastSync).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }))}` : ''}</span></div>
      <button class="btn sm" data-act="sync">${icon('cloud')} Sync now</button>
    </div>
  </div>`;

  main.innerHTML = `<div class="wrap" style="max-width:760px">
    <p class="eyebrow"><span>Account</span><span class="acc">${user ? 'Signed in' : 'Not signed in'}</span></p>
    <h1>${user ? 'Your account' : 'Keep your progress on every device'}</h1>
    <p class="lede">${user ? 'Your checklist, reading, videos, practice history and mistake diary sync to this account. Sign in with the same name on your phone or another computer to pick up where you left off.' : 'The hub works without an account and saves to this browser. Create one with just a name and a passphrase to carry your progress to your phone and other computers.'}</p>
    ${user ? profileCard : (store.accountsAvailable ? authCard : `<div class="card"><p style="margin:0">Accounts are switched off on this copy of the hub. Your progress saves in this browser.</p></div>`)}

    <div class="card section">
      <p class="card-title">${icon('plan')} Your exam</p>
      <div class="setrow" id="exam-date">
        <div class="lbl"><b>Exam date</b><span>The six-day plan ends on this day.</span></div>
        <input class="input ctl" type="date" data-set="examDate" value="${esc(examDate)}">
      </div>
      <div class="setrow">
        <div class="lbl"><b>Seat booked</b><span>Turns off the booking reminder on Today.</span></div>
        <label class="switch ctl"><input type="checkbox" data-set="booked"${booked ? ' checked' : ''} aria-label="Seat booked"></label>
      </div>
      <div class="setrow">
        <div class="lbl"><b>NotebookLM notebook</b><span>Paste your notebook link so every "Listen" item opens it.</span></div>
        <form class="ctl row" data-form="nb" style="gap:8px"><input class="input" type="url" name="nb" inputmode="url" placeholder="https://notebooklm.google.com/…" value="${esc(nb)}" style="width:230px"><button class="btn sm" type="submit">Save</button></form>
      </div>
    </div>

    <div class="card section">
      <p class="card-title">${icon('download')} Your data</p>
      <p class="muted small" style="margin:-4px 0 14px">A copy of everything this hub stores for you, as JSON. Import merges a copy back in.</p>
      <div class="row">
        <button class="btn sm" data-act="export">${icon('download')} Download my data</button>
        <label class="btn sm">${icon('upload')} Import<input type="file" accept="application/json,.json" data-act="import" hidden></label>
        <button class="btn sm ghost" data-act="clearpx">Clear practice history</button>
      </div>
    </div>

    ${user ? `<div class="card section">
      <p class="card-title">${icon('lock')} Passphrase</p>
      <form class="grid" data-form="pass" style="max-width:420px" autocomplete="on">
        <input type="text" name="username" autocomplete="username" value="${esc(user.name)}" hidden>
        <label class="field"><span>Current passphrase</span><input type="password" name="cur" autocomplete="current-password" required></label>
        <label class="field"><span>New passphrase</span><input type="password" name="next" autocomplete="new-password" required minlength="8"></label>
        <p class="err" data-err="pass" role="alert"></p>
        <div class="row"><button class="btn sm" type="submit">Change passphrase</button><span class="hint">Signs out your other devices.</span></div>
      </form>
    </div>
    <div class="card section">
      <p class="card-title">${icon('account')} Session</p>
      <div class="row"><button class="btn" data-act="signout">Sign out on this device</button><button class="btn danger" data-act="delete">Delete account</button></div>
      <form class="grid" data-form="delete" style="max-width:420px;margin-top:16px" hidden>
        <p style="margin:0">This deletes your account and all synced progress. It cannot be undone.</p>
        <label class="field"><span>Passphrase to confirm</span><input type="password" name="pass" autocomplete="current-password" required></label>
        <p class="err" data-err="delete" role="alert"></p>
        <div class="row"><button class="btn danger" type="submit">Delete my account</button></div>
      </form>
    </div>` : `<div class="card section flat" style="background:transparent">
      <p class="card-title">${icon('lock')} What gets stored</p>
      <p class="small" style="margin:0;color:var(--ink-2)">Your name, a salted scrypt hash of your passphrase (never the passphrase itself), and your progress, in a private storage bucket. No email, no tracking, no ads.</p>
    </div>`}
    ${footer()}
  </div>`;

  bind(main);
}

function bind(main) {
  main.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
    const f = main.querySelector('#authForm');
    if (f) prefillName = f.elements.name.value;
    tab = b.dataset.tab;
    render(main);
    const n = main.querySelector('#authForm input[name="pass"]');
    if (n && prefillName) n.focus();
  });

  const af = main.querySelector('#authForm');
  if (af) af.onsubmit = async e => {
    e.preventDefault();
    const err = main.querySelector('#authErr');
    const btn = af.querySelector('button[type="submit"]');
    const name = af.elements.name.value.trim();
    const pass = af.elements.pass.value;
    err.textContent = '';
    btn.disabled = true;
    const r = tab === 'signup' ? await store.signUp(name, pass) : await store.signIn(name, pass);
    btn.disabled = false;
    if (r.error) {
      if (r.code === 'no_account') {
        err.innerHTML = `${esc(r.error)} <button type="button" class="linkish" data-act="toSignup">Create it</button>`;
        err.querySelector('[data-act="toSignup"]').onclick = () => { prefillName = name; tab = 'signup'; render(main); main.querySelector('#authForm input[name="pass"]').focus(); };
      } else if (r.code === 'taken') {
        err.innerHTML = `${esc(r.error)} <button type="button" class="linkish" data-act="toSignin">Sign in</button>`;
        err.querySelector('[data-act="toSignin"]').onclick = () => { prefillName = name; tab = 'signin'; render(main); main.querySelector('#authForm input[name="pass"]').focus(); };
      } else err.textContent = r.error;
      return;
    }
    prefillName = '';
    toast(`Signed in as ${r.user.name}. Progress synced.`);
  };

  const dateIn = main.querySelector('[data-set="examDate"]');
  dateIn.onchange = () => { store.setSetting('examDate', dateIn.value || ''); toast(dateIn.value ? 'Exam date saved.' : 'Exam date cleared.'); };
  const bk = main.querySelector('[data-set="booked"]');
  bk.onchange = () => { store.setSetting('booked', bk.checked); store.setFlag('checks', 'book', bk.checked); };
  const nbf = main.querySelector('[data-form="nb"]');
  nbf.onsubmit = e => {
    e.preventDefault();
    const v = nbf.elements.nb.value.trim();
    if (v && !/^https:\/\//i.test(v)) { toast('Use the full https:// link to your notebook.'); return; }
    store.setSetting('notebookUrl', v);
    toast(v ? 'Notebook link saved.' : 'Notebook link removed.');
  };

  const act = (name, fn) => { const el = main.querySelector(`[data-act="${name}"]`); if (el) el.addEventListener(el.tagName === 'INPUT' ? 'change' : 'click', fn); };
  act('sync', async () => { await store.syncNow(); toast(store.status === 'synced' ? 'Synced.' : 'Could not sync right now.'); });
  act('export', () => download(`ccarf-progress-${ymd(new Date())}.json`, store.exportJSON(), 'application/json'));
  act('import', async e => {
    const file = e.target.files[0];
    if (!file) return;
    const ok = store.importJSON(await file.text());
    toast(ok ? 'Imported and merged.' : 'That file is not a hub export.');
  });
  act('clearpx', () => { if (confirm('Clear your practice history and the retry list?')) { store.clearHistory(); toast('Practice history cleared.'); } });
  act('signout', async () => { await store.signOut(); toast('Signed out. This device starts fresh.'); });
  act('delete', () => { const f = main.querySelector('[data-form="delete"]'); f.hidden = !f.hidden; if (!f.hidden) f.elements.pass.focus(); });

  const pf = main.querySelector('[data-form="pass"]');
  if (pf) pf.onsubmit = async e => {
    e.preventDefault();
    const err = main.querySelector('[data-err="pass"]');
    err.textContent = '';
    const r = await store.changePassphrase(pf.elements.cur.value, pf.elements.next.value);
    if (r.error) { err.textContent = r.error; return; }
    pf.reset();
    toast('Passphrase changed. Other devices are signed out.');
  };
  const df = main.querySelector('[data-form="delete"]');
  if (df) df.onsubmit = async e => {
    e.preventDefault();
    const err = main.querySelector('[data-err="delete"]');
    err.textContent = '';
    const r = await store.deleteAccount(df.elements.pass.value);
    if (r.error) { err.textContent = r.error; return; }
    toast('Account deleted.');
  };
}
