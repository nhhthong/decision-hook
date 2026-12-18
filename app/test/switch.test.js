import { test } from 'node:test';
import assert from 'node:assert/strict';
import { changeRerank } from '../src/domain/switch.js';

const run = async ({ allowed, on = true }) => {
  const saved = [];
  const result = await changeRerank(
    { on, projectKey: 'DESIGN' },
    { jira: { canAdminister: async (key) => (assert.equal(key, 'DESIGN'), allowed) }, settings: { setRerank: async (v) => saved.push(v), rerankOn: async () => saved.at(-1) ?? false } },
  );
  return { result, saved };
};

test('a project administrator turns the LLM switch on and off', async () => {
  assert.deepEqual(await run({ allowed: true, on: true }), { result: true, saved: [true] });
  assert.deepEqual(await run({ allowed: true, on: false }), { result: false, saved: [false] });
});

test('anyone else cannot change it: nothing is saved and the answer is null', async () => {
  assert.deepEqual(await run({ allowed: false }), { result: null, saved: [] });
});

test('only an explicit true turns it on', async () => {
  assert.deepEqual(await run({ allowed: true, on: 'yes' }), { result: false, saved: [false] });
});
