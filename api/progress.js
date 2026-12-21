// /api/progress
//   GET            -> { state }  the signed-in user's saved progress
//   PUT { state }  -> merges the device's copy into the saved copy, returns the result
import { read, write, Conflict, storageReady } from '../lib/storage.js';
import { readSession, userKey, progressKey, json, readBody, sameOrigin } from '../lib/auth.js';
import { emptyState, merge, sanitize, sameState } from '../public/js/merge.js';

async function currentUser(request) {
  const s = readSession(request);
  if (!s) return null;
  const got = await read(userKey(s.handle));
  if (!got || got.data.sv !== s.sv) return null;
  return { handle: s.handle };
}

export async function GET(request) {
  try {
    if (!storageReady()) return json({ error: 'Accounts are not set up on this deployment.' }, 503);
    const u = await currentUser(request);
    if (!u) return json({ error: 'Not signed in.' }, 401);
    const got = await read(progressKey(u.handle));
    return json({ state: got ? got.data : emptyState() });
  } catch (e) {
    console.error('progress GET', e);
    return json({ error: 'Something went wrong.' }, 500);
  }
}

export async function PUT(request) {
  try {
    if (!storageReady()) return json({ error: 'Accounts are not set up on this deployment.' }, 503);
    if (!sameOrigin(request)) return json({ error: 'Bad origin.' }, 403);
    const u = await currentUser(request);
    if (!u) return json({ error: 'Not signed in.' }, 401);
    const body = await readBody(request, 600_000);
    const incoming = sanitize(body.state);
    const key = progressKey(u.handle);
    for (let attempt = 0; attempt < 4; attempt++) {
      const got = await read(key);
      const base = got ? sanitize(got.data) : emptyState();
      const merged = sanitize(merge(base, incoming));
      if (got && sameState(base, merged)) return json({ state: base, saved: false });
      try {
        await write(key, merged, got ? { etag: got.etag } : { createOnly: true });
        return json({ state: merged, saved: true });
      } catch (e) {
        if (!(e instanceof Conflict)) throw e;
      }
    }
    return json({ error: 'Busy. Try again in a moment.' }, 409);
  } catch (e) {
    if (e.status) return json({ error: e.message }, e.status);
    console.error('progress PUT', e);
    return json({ error: 'Something went wrong.' }, 500);
  }
}
