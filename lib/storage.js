// Key-value JSON storage with compare-and-swap.
// Production: a private Vercel Blob store (reads skip the CDN cache, writes use ETags).
// Local development: files under .data/ with the same semantics.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';

export class Conflict extends Error {
  constructor(message = 'conflict') { super(message); this.name = 'Conflict'; }
}

const onVercel = !!process.env.VERCEL;
const hasBlob = !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

// Accounts need durable storage and a session secret. Local development needs neither.
export function storageReady() {
  if (!onVercel) return true;
  return hasBlob && (process.env.SESSION_SECRET || '').length >= 32;
}

let blobMod = null;
async function blob() {
  if (!blobMod) blobMod = await import('@vercel/blob');
  return blobMod;
}

// ---------- Vercel Blob ----------
async function blobRead(key) {
  const { get } = await blob();
  const r = await get(key, { access: 'private', useCache: false });
  if (!r || r.statusCode !== 200 || !r.stream) return null;
  const text = await new Response(r.stream).text();
  return { data: JSON.parse(text), etag: r.blob.etag };
}

async function blobWrite(key, data, { etag, createOnly } = {}) {
  const { put, BlobPreconditionFailedError } = await blob();
  const opts = { access: 'private', addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60 };
  if (createOnly) opts.allowOverwrite = false;
  else if (etag) opts.ifMatch = etag;
  else opts.allowOverwrite = true;
  try {
    const r = await put(key, JSON.stringify(data), opts);
    return r.etag;
  } catch (e) {
    if ((BlobPreconditionFailedError && e instanceof BlobPreconditionFailedError) || /already exists|precondition/i.test(String(e && e.message))) {
      throw new Conflict();
    }
    throw e;
  }
}

async function blobRemove(key) {
  const { del } = await blob();
  await del(key);
}

// ---------- Local files ----------
const DATA_DIR = path.resolve(process.env.CCARF_DATA_DIR || path.join(process.cwd(), '.data'));
const tagOf = text => createHash('sha256').update(text).digest('hex').slice(0, 16);
const fileOf = key => path.join(DATA_DIR, key.replace(/[^a-zA-Z0-9/_.-]/g, '_'));

async function fsRead(key) {
  try {
    const text = await readFile(fileOf(key), 'utf8');
    return { data: JSON.parse(text), etag: tagOf(text) };
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
}

async function fsWrite(key, data, { etag, createOnly } = {}) {
  const file = fileOf(key);
  const current = await fsRead(key);
  if (createOnly && current) throw new Conflict();
  if (etag && (!current || current.etag !== etag)) throw new Conflict();
  const text = JSON.stringify(data);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, text);
  return tagOf(text);
}

async function fsRemove(key) {
  await rm(fileOf(key), { force: true });
}

export const read = key => (hasBlob ? blobRead(key) : fsRead(key));
export const write = (key, data, opts) => (hasBlob ? blobWrite(key, data, opts) : fsWrite(key, data, opts));
export const remove = key => (hasBlob ? blobRemove(key) : fsRemove(key));
