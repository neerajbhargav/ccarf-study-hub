import { store } from '../store.js';
import { esc, icon, syncText } from '../ui.js';
import { footer } from './shared.js';

export const title = () => 'More';

export function render(main) {
  const s = syncText();
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  main.innerHTML = `<div class="wrap">
    <p class="eyebrow"><span>More</span></p>
    <h1>Everything else</h1>
    <div class="card" style="padding:0;overflow:hidden">
      <nav class="morelist">
        <a href="/watch" data-link>${icon('watch')} Videos<span class="ch">${icon('arrow')}</span></a>
        <a href="/diary" data-link>${icon('diary')} Mistake diary<span class="ch">${icon('arrow')}</span></a>
        <a href="/exam-day" data-link>${icon('examday')} Exam day<span class="ch">${icon('arrow')}</span></a>
        <a href="/account" data-link>${icon('account')} ${store.user ? esc(store.user.name) : 'Sign in or create an account'}<span class="ch muted small">${esc(s.label)}</span></a>
      </nav>
    </div>
    ${standalone ? '' : `<div class="card section">
      <p class="card-title">${icon('device')} Put it on your home screen</p>
      <p style="margin:0;color:var(--ink-2)">${ios ? 'In Safari, tap Share, then Add to Home Screen. It opens full screen and works offline.' : 'Use your browser menu to install this app or add it to your home screen. It opens full screen and works offline.'}</p>
    </div>`}
    ${footer()}
  </div>`;
}
