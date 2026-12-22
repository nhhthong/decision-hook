import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

// The platform store only runs inside Forge: this one refuses a taken key, as FAIL_IF_EXISTS does.
const kvs = `const rows = new Map();
  export const kvs = { entity: () => ({
    get: async (key) => rows.get(key),
    set: async (key, value, options) => {
      if (options?.keyPolicy === 'FAIL_IF_EXISTS' && rows.has(key)) throw new Error('taken');
      if (value.decisionId === 'down') throw new Error('storage down');
      rows.set(key, value);
    },
    query: () => ({ index: (name, { partition }) => ({ limit: () => ({ getMany: async () => ({
      results: [...rows.values()].filter((v) => v.decisionId === partition[0]).map((value) => ({ value })),
    }) }) }) }),
  }), get: async (key) => rows.get(key), set: async (key, value) => void rows.set(key, value) };`;
registerHooks({
  resolve: (specifier, context, next) =>
    specifier === '@forge/kvs' && context.parentURL?.includes('/src/')
      ? { url: `data:text/javascript,${encodeURIComponent(kvs)}`, shortCircuit: true }
      : next(specifier, context),
});
const { dismissalStore } = await import('../src/store/dismissals.js');

test('the first person and time are kept when a pair is dismissed again', async () => {
  const record = (dismissedBy) => ({ issueId: '2', decisionId: 'd1', dismissedBy });
  await Promise.all([dismissalStore.add(record('alice')), dismissalStore.add(record('bob'))]);
  assert.equal((await dismissalStore.get('2', 'd1')).dismissedBy, 'alice');
});

test('a failure that is not a taken key is not swallowed', async () => {
  await assert.rejects(dismissalStore.add({ issueId: '2', decisionId: 'down' }), /storage down/);
});

test('the count of a decision is the number of tickets that dismissed it', async () => {
  assert.equal(await dismissalStore.count('d9'), 0);
  await Promise.all(['5', '6', '7'].map((issueId) => dismissalStore.add({ issueId, decisionId: 'd9', dismissedBy: 'alice' })));
  await dismissalStore.add({ issueId: '5', decisionId: 'd9', dismissedBy: 'bob' });
  assert.equal(await dismissalStore.count('d9'), 3);
  assert.equal(await dismissalStore.count('d8'), 0);
});
