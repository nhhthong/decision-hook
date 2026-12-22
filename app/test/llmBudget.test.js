import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

// The platform store only runs inside Forge: this one keeps values in memory and records the options of each write.
const kvs = `const rows = new Map(); export const writes = [];
  export const kvs = { get: async (key) => rows.get(key), set: async (key, value, options) => { writes.push({ key, options }); rows.set(key, value); } };`;
registerHooks({
  resolve: (specifier, context, next) =>
    specifier === '@forge/kvs' && context.parentURL?.includes('/src/')
      ? { url: `data:text/javascript,${encodeURIComponent(kvs)}`, shortCircuit: true }
      : next(specifier, context),
});
const { llmBudget, LLM_CALLS_PER_HOUR } = await import('../src/store/llmBudget.js');

const at = (iso) => new Date(iso);

test('a site may make 300 calls in one hour, the 301st is refused', async () => {
  assert.equal(LLM_CALLS_PER_HOUR, 300);
  const now = at('2026-12-22T05:10:00.000Z');
  for (let i = 0; i < 300; i += 1) assert.equal(await llmBudget.take(now), true, `call ${i + 1}`);
  assert.equal(await llmBudget.take(now), false);
  assert.equal(await llmBudget.take(at('2026-12-22T05:59:59.000Z')), false);
});

test('the next hour starts with a full budget', async () => {
  assert.equal(await llmBudget.take(at('2026-12-22T06:00:00.000Z')), true);
});

