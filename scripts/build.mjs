// Build step: render content/texts/*.md to HTML and copy the question bank into public/data.
// No dependencies; runs on Vercel before the static files are published.
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public', 'data');

const escH = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const slugify = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/`/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function inline(s) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = escH(s);
  s = s.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,;:]|$)/g, '$1<em>$2</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => `<a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`);
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]*[^\s<).,;:])/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
  s = s.replace(/\u0000(\d+)\u0000/g, (_, k) => `<code>${escH(codes[+k])}</code>`);
  return s;
}

export function md2html(md) {
  const L = md.replace(/\r/g, '').split('\n');
  const html = [];
  const toc = [];
  let title = '';
  let i = 0;
  const fence = start => {
    const ind = L[start].search(/\S/);
    const body = [];
    let j = start + 1;
    while (j < L.length && !L[j].trim().startsWith('```')) { const l = L[j]; body.push(l.slice(Math.min(ind, l.search(/\S|$/)))); j++; }
    return { out: `<pre><code>${escH(body.join('\n'))}</code></pre>`, next: j + 1 };
  };
  const cells = r => {
    const codes = [];
    r = r.replace(/`[^`]*`/g, m => { codes.push(m); return `\u0001${codes.length - 1}\u0001`; });
    return r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim().replace(/\u0001(\d+)\u0001/g, (_, k) => codes[+k]));
  };
  while (i < L.length) {
    const line = L[i], t = line.trim();
    let m;
    if (!t) { i++; continue; }
    if (t.startsWith('```')) { const f = fence(i); html.push(f.out); i = f.next; continue; }
    if ((m = line.match(/^(#{1,4})\s+(.*)$/))) {
      const lv = m[1].length, raw = m[2];
      if (lv === 1 && !title) { title = raw.replace(/^CCAR-F Source \d+:\s*/, ''); i++; continue; }
      const id = slugify(raw);
      if (lv === 2) toc.push({ id, text: raw.replace(/`/g, '') });
      html.push(`<h${lv} id="${id}">${inline(raw)}</h${lv}>`);
      i++;
      continue;
    }
    if (t.startsWith('|')) {
      const rows = [];
      while (i < L.length && L[i].trim().startsWith('|')) { rows.push(L[i]); i++; }
      const head = cells(rows[0]);
      const body = rows.slice(1).filter(r => !/^\s*\|[\s:|-]+\|?\s*$/.test(r));
      html.push(`<div class="tbl"><table><thead><tr>${head.map(h => `<th>${inline(h)}</th>`).join('')}</tr></thead><tbody>${body.map(r => `<tr>${cells(r).map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if ((m = line.match(/^([-*]|\d+\.)\s+(.*)$/))) {
      const ordered = /\d/.test(m[1]);
      const tag = ordered ? 'ol' : 'ul';
      let list = `<${tag}>`;
      while (i < L.length) {
        const mm = L[i].match(/^([-*]|\d+\.)\s+(.*)$/);
        if (!mm || /\d/.test(mm[1]) !== ordered) break;
        let li = inline(mm[2]);
        const val = ordered ? ` value="${parseInt(mm[1], 10)}"` : '';
        i++;
        while (i < L.length) {
          const c = L[i];
          if (!c.trim()) {
            let k = i + 1;
            while (k < L.length && !L[k].trim()) k++;
            if (k < L.length && /^\s{2,}\S/.test(L[k])) { i = k; continue; }
            break;
          }
          if (/^\s{2,}\S/.test(c)) {
            const ct = c.trim();
            if (ct.startsWith('```')) { const f = fence(i); li += f.out; i = f.next; continue; }
            if (/^([-*]|\d+\.)\s+/.test(ct)) {
              let sub = '<ul>';
              while (i < L.length && /^\s{2,}([-*]|\d+\.)\s+/.test(L[i])) { sub += `<li>${inline(L[i].trim().replace(/^([-*]|\d+\.)\s+/, ''))}</li>`; i++; }
              li += sub + '</ul>';
              continue;
            }
            li += `<p>${inline(ct)}</p>`;
            i++;
            continue;
          }
          break;
        }
        list += `<li${val}>${li}</li>`;
      }
      html.push(list + `</${tag}>`);
      continue;
    }
    if (/^---+$/.test(t)) { html.push('<hr>'); i++; continue; }
    const para = [];
    while (i < L.length && L[i].trim() && !/^(#{1,4}\s|\||```|[-*]\s|\d+\.\s)/.test(L[i].trim())) { para.push(L[i].trim()); i++; }
    if (para.length) html.push(`<p>${inline(para.join(' '))}</p>`);
    else { html.push(`<p>${inline(t)}</p>`); i++; }
  }
  return { title, toc, html: html.join('\n') };
}

async function main() {
  await mkdir(out, { recursive: true });
  const dir = path.join(root, 'content', 'texts');
  const files = (await readdir(dir)).filter(f => /^\d\d-.*\.md$/.test(f)).sort();
  const texts = [];
  for (const f of files) {
    const md = await readFile(path.join(dir, f), 'utf8');
    const r = md2html(md);
    const words = md.split(/\s+/).filter(Boolean).length;
    texts.push({ id: f.slice(0, 2), slug: f.replace(/\.md$/, ''), title: r.title, minutes: Math.max(1, Math.round(words / 220)), toc: r.toc, html: r.html, md });
  }
  await writeFile(path.join(out, 'texts.json'), JSON.stringify(texts));
  const q = await readFile(path.join(root, 'content', 'questions.json'), 'utf8');
  await writeFile(path.join(out, 'questions.json'), JSON.stringify(JSON.parse(q)));
  console.log(`built ${texts.length} texts (${texts.map(t => `${t.id}:${t.minutes}m`).join(' ')}) and the question bank`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch(e => { console.error(e); process.exit(1); });
