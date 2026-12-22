import { test } from 'node:test';
import assert from 'node:assert/strict';
import { saveDecision } from '../src/domain/save.js';

const fakeStore = () => {
  const saved = new Map();
  return { saved, get: async (id) => saved.get(id), set: async (id, value) => void saved.set(id, value) };
};
const decision = (over = {}) => ({ commentId: 'c1', text: 'Use PostgreSQL', updatedAt: '2026-12-17T10:00:00.000+0700', ...over });

test('saving the same comment twice leaves one row', async () => {
  const store = fakeStore();
  await saveDecision(store, decision());
  await saveDecision(store, decision());
  assert.equal(store.saved.size, 1);
});

test('a newer save replaces the stored decision, an older one is dropped', async () => {
  const store = fakeStore();
  await saveDecision(store, decision({ text: 'first' }));
  assert.equal(await saveDecision(store, decision({ text: 'newer', updatedAt: '2026-12-17T10:05:00.000+0700' })), true);
  assert.equal(await saveDecision(store, decision({ text: 'older', updatedAt: '2026-12-17T10:01:00.000+0700' })), false);
  assert.equal(store.saved.get('c1').text, 'newer');
});
