import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyState, merge, sanitize, sameState } from '../public/js/merge.js';

test('newer timestamp wins per key, in either merge order', () => {
  const a = { ...emptyState(), checks: { book: { v: true, t: 10 }, read00: { v: true, t: 5 } } };
  const b = { ...emptyState(), checks: { book: { v: false, t: 20 }, read00: { v: false, t: 1 } } };
  for (const m of [merge(a, b), merge(b, a)]) {
    assert.equal(m.checks.book.v, false);
    assert.equal(m.checks.read00.v, true);
  }
});

test('changes on two devices both survive', () => {
  const phone = { ...emptyState(), read: { '01': { v: true, t: 100 } } };
  const laptop = { ...emptyState(), watched: { abc: { v: true, t: 200 } } };
  const m = merge(phone, laptop);
  assert.equal(m.read['01'].v, true);
  assert.equal(m.watched.abc.v, true);
});

test('diary deletions are tombstones that beat older copies', () => {
  const kept = { ...emptyState(), diary: { d1: { q: 'Batch API', c: 1, t: 1 } } };
  const deleted = { ...emptyState(), diary: { d1: { x: 1, c: 1, t: 2 } } };
  assert.equal(merge(kept, deleted).diary.d1.x, 1);
  assert.equal(merge(deleted, kept).diary.d1.x, 1);
});

test('practice history merges as a union', () => {
  const a = { ...emptyState(), history: { a1: { when: 1, pct: 50 } } };
  const b = { ...emptyState(), history: { a2: { when: 2, pct: 80 } } };
  assert.deepEqual(Object.keys(merge(a, b).history).sort(), ['a1', 'a2']);
});

test('sanitize drops malformed and unsafe entries', () => {
  const dirty = JSON.parse('{"checks":{"__proto__":{"v":true,"t":1},"ok":{"v":true,"t":1},"bad":{"v":{"nested":1},"t":1}},"diary":{"d":{"q":"' + 'x'.repeat(5000) + '","t":1}},"history":{"h":{"when":"nope","pct":90}},"junk":{"a":1}}');
  const s = sanitize(dirty);
  assert.deepEqual(Object.keys(s.checks), ['ok']);
  assert.equal(s.diary.d.q.length, 2000);
  assert.equal(s.history.h.when, 0);
  assert.equal(s.junk, undefined);
  assert.equal(Object.getPrototypeOf(merge(dirty, emptyState()).checks), Object.prototype);
});

test('sameState ignores key order', () => {
  const a = { ...emptyState(), checks: { x: { v: true, t: 1 }, y: { v: false, t: 2 } } };
  const b = { ...emptyState(), checks: { y: { t: 2, v: false }, x: { t: 1, v: true } } };
  assert.ok(sameState(a, b));
});
