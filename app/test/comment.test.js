import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

// The platform modules only run inside Forge, so the app's own imports of them are replaced here.
const stubs = {
  '@forge/api': `export default { asApp: () => ({ requestJira: async () => ({ ok: false, status: 429 }) }) };
    export const route = () => '';`,
  '@forge/kvs': 'export const kvs = {};',
  '@forge/llm': 'export const chat = async () => { throw new Error("no model here"); };',
};
registerHooks({
  resolve: (specifier, context, next) =>
    stubs[specifier] && context.parentURL?.includes('/src/')
      ? { url: `data:text/javascript,${encodeURIComponent(stubs[specifier])}`, shortCircuit: true }
      : next(specifier, context),
});
const { onComment, onCommentCheck } = await import('../src/handlers/comment.js');

test('a Jira failure asks Forge to deliver the event again', async () => {
  const result = await onComment({ issue: { id: '1' }, comment: { id: '5' } });
  assert.equal(result?.retryOptions.retryReason, 'FUNCTION_RETRY_REQUEST');
});

test('a Jira failure in the comment check asks Forge to deliver the event again too', async () => {
  const result = await onCommentCheck({ issue: { id: '1' }, comment: { id: '5' } });
  assert.equal(result?.retryOptions.retryReason, 'FUNCTION_RETRY_REQUEST');
});
