// Local development server: static files from public/ with SPA fallback,
// and the /api handlers backed by files in .data/ instead of Vercel Blob.
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'public');
const port = +process.env.PORT || 8792;
const api = {
  '/api/auth': await import(path.join(root, 'api', 'auth.js')),
  '/api/progress': await import(path.join(root, 'api', 'progress.js')),
};
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain' };

async function sendFile(res, file) {
  const body = await readFile(file);
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
  res.end(body);
}

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const mod = api[url.pathname];
    if (mod) {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const request = new Request(url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) });
      const fn = mod[req.method];
      const response = fn ? await fn(request) : new Response('Method not allowed', { status: 405 });
      const headers = {};
      response.headers.forEach((v, k) => { if (k !== 'set-cookie') headers[k] = v; });
      const cookies = response.headers.getSetCookie ? response.headers.getSetCookie() : [];
      if (cookies.length) headers['set-cookie'] = cookies;
      res.writeHead(response.status, headers);
      res.end(Buffer.from(await response.arrayBuffer()));
      return;
    }
    const file = path.join(pub, decodeURIComponent(url.pathname));
    if (file.startsWith(pub)) {
      const s = await stat(file).catch(() => null);
      if (s && s.isFile()) return sendFile(res, file);
    }
    if (path.extname(url.pathname)) { res.writeHead(404); res.end('Not found'); return; }
    return sendFile(res, path.join(pub, 'index.html'));
  } catch (e) {
    console.error(e);
    res.writeHead(500);
    res.end('Server error');
  }
}).listen(port, '127.0.0.1', () => console.log(`CCAR-F Study Hub on http://127.0.0.1:${port}`));
