// Draws the app icon (a ring with a check on terracotta) as PNGs, with no dependencies.
import { writeFile, mkdir } from 'node:fs/promises';
import { deflateSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons');
const BG = [181, 82, 46];
const FG = [255, 255, 255];

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = buf => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, px) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) { raw[y * (size * 4 + 1)] = 0; px.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
function sdRoundRect(x, y, half, r) { const qx = Math.abs(x) - half + r, qy = Math.abs(y) - half + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; }
function sdSegment(px, py, ax, ay, bx, by) { const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay; const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay)); return Math.hypot(pax - bax * h, pay - bay * h); }

// Coordinates in a 24-unit box, matching the SVG mark.
function draw(size, { maskable = false, rounded = true } = {}) {
  const px = Buffer.alloc(size * size * 4);
  const s = size / 24;
  const scale = maskable ? 0.72 : 0.86; // keep the glyph inside the maskable safe zone
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = (x + 0.5) / s, v = (y + 0.5) / s;
    const bgD = rounded && !maskable ? sdRoundRect(u - 12, v - 12, 12, 5.3) : -1;
    const bgA = clamp(0.5 - bgD * s);
    const gu = (u - 12) / scale + 12, gv = (v - 12) / scale + 12;
    const w = 1.1 / scale * scale;
    const ring = Math.abs(Math.hypot(gu - 12, gv - 12) - 8.2) - 1.1;
    const chk = Math.min(sdSegment(gu, gv, 8.4, 12.3, 10.9, 14.8), sdSegment(gu, gv, 10.9, 14.8, 15.8, 9.6)) - 1.1;
    const fgA = clamp(0.5 - Math.min(ring, chk) * s * scale) * (w > 0 ? 1 : 1);
    const i = (y * size + x) * 4;
    for (let c = 0; c < 3; c++) px[i + c] = Math.round(BG[c] * (1 - fgA) + FG[c] * fgA);
    px[i + 3] = Math.round(255 * bgA);
  }
  return png(size, px);
}

await mkdir(dir, { recursive: true });
await writeFile(path.join(dir, 'icon-192.png'), draw(192));
await writeFile(path.join(dir, 'icon-512.png'), draw(512));
await writeFile(path.join(dir, 'maskable-512.png'), draw(512, { maskable: true }));
await writeFile(path.join(dir, 'apple-touch-icon.png'), draw(180, { rounded: false }));
await writeFile(path.join(dir, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="5.3" fill="rgb(${BG.join(',')})"/><g transform="translate(12 12) scale(.86) translate(-12 -12)" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.2"/><path d="m8.4 12.3 2.5 2.5 4.9-5.2"/></g></svg>\n`);
console.log('icons written to public/icons');
