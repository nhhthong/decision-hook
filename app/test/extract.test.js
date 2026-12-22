import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractDecision } from '../src/domain/extract.js';
import { captureComment } from '../src/domain/capture.js';

const answer = (args) => ({ choices: [{ message: { tool_calls: [{ function: { arguments: typeof args === 'string' ? args : JSON.stringify(args) } }] } }] });
const run = async ({ reply, budget = true, timeoutMs = 1000, text = "Let's go with Node 24." } = {}) => {
  const calls = [];
  const result = await extractDecision(text, {
    budget: { take: async () => budget },
    timeoutMs,
    chat: async (request) => {
      calls.push(request);
      if (reply instanceof Error) throw reply;
      return reply instanceof Function ? reply() : reply;
    },
  });
  return { result, calls };
};

test('the model gives the decision text and the reason', async () => {
  const { result, calls } = await run({ reply: answer({ is_decision: true, decision: ' Use Node 24 on all CI runners ', reason: 'Node 22 reaches end of life' }) });
  assert.deepEqual(result, { isDecision: true, text: 'Use Node 24 on all CI runners', reason: 'Node 22 reaches end of life' });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].tool_choice.function.name, 'extract_decision');
  assert.match(calls[0].messages[0].content, /Let's go with Node 24\./);
});

test('a comment that is not a decision gives { isDecision: false }, arguments as text or as an object', async () => {
  assert.deepEqual((await run({ reply: answer({ is_decision: false }) })).result, { isDecision: false });
  const asObject = { choices: [{ message: { tool_calls: [{ function: { arguments: { is_decision: false } } }] } }] };
  assert.deepEqual((await run({ reply: asObject })).result, { isDecision: false });
});

test('an empty reason is left out', async () => {
  const { result } = await run({ reply: answer({ is_decision: true, decision: 'Use REST', reason: '  ' }) });
  assert.deepEqual(result, { isDecision: true, text: 'Use REST' });
});

test('an error, a slow answer, a bad answer or a used-up budget gives null and, for the budget, makes no call', async () => {
  for (const options of [
    { reply: new Error('Jira answered 429') },
    { reply: () => new Promise(() => {}), timeoutMs: 5 },
    { reply: answer('not json') },
    { reply: answer({ reason: 'only a reason' }) },
    { reply: answer({ is_decision: 'yes', decision: 'Use REST' }) },
    { reply: answer({ is_decision: true, decision: '' }) },
    { reply: answer({ is_decision: true, decision: 'x'.repeat(501) }) },
    { reply: { choices: [] } },
  ]) {
    assert.equal((await run(options)).result, null, JSON.stringify(Object.keys(options)));
  }
  const spent = await run({ budget: false, reply: answer({ is_decision: true, decision: 'Use REST' }) });
  assert.equal(spent.result, null);
  assert.equal(spent.calls.length, 0);
});

test('only the first 2000 characters of a long comment go to the model', async () => {
  const { calls } = await run({ text: `We decided to use REST ${'x'.repeat(5000)}`, reply: answer({ is_decision: false }) });
  assert.ok(calls[0].messages[0].content.length < 2600);
});

const body = (line) => ({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: line }] }] });
const capture = async (extract, line = 'We decided to use REST') => {
  const rows = new Map();
  let calls = 0;
  const deps = {
    jira: {
      getComment: async () => ({ id: '555', body: body(line), author: { accountId: 'a1' }, created: '2026-12-22T10:00:00.000+0700', updated: '2026-12-22T10:00:00.000+0700' }),
      getIssue: async () => ({ id: '1', key: 'D-1', fields: { project: { id: 'p1' }, labels: [], components: [] } }),
    },
    store: { get: async () => undefined, set: async () => {} },
    suggestions: {
      get: async (id) => rows.get(id),
      add: async (row) => !rows.has(row.commentId) && !!rows.set(row.commentId, row),
      remove: async () => {},
    },
    extract: extract && (async (text) => (calls++, extract(text))),
  };
  const event = { selfGenerated: false, issue: { id: '1' }, comment: { id: '555' } };
  await captureComment(event, deps);
  await captureComment(event, deps);
  return { rows, calls: () => calls };
};

test('the extracted text and reason go into the suggestion, and a repeat event costs no second call', async () => {
  const { rows, calls } = await capture(() => ({ isDecision: true, text: 'Use REST for the partner API', reason: 'Partners cache it' }));
  const [row] = [...rows.values()];
  assert.equal(row.text, 'Use REST for the partner API');
  assert.equal(row.reason, 'Partners cache it');
  assert.equal(calls(), 1);
});

test('a comment the model says is no decision makes no suggestion', async () => {
  const { rows } = await capture(() => ({ isDecision: false }), 'We agreed to meet on Friday');
  assert.equal(rows.size, 0);
});

test('when the model could not answer, the rules-only suggestion is kept, with no reason', async () => {
  const { rows } = await capture(() => null);
  const [row] = [...rows.values()];
  assert.equal(row.text, 'We decided to use REST');
  assert.equal(row.reason, undefined);
});

test('a comment without a cue never reaches the model', async () => {
  const { rows, calls } = await capture(() => ({ isDecision: true, text: 'x' }), 'LGTM, thanks');
  assert.equal(rows.size, 0);
  assert.equal(calls(), 0);
});

test('a decision text without the yes or no still counts as a decision', async () => {
  const { result } = await run({ reply: answer({ decision: 'Use REST', reason: '' }) });
  assert.deepEqual(result, { isDecision: true, text: 'Use REST' });
});
