import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rerank } from '../src/domain/rerank.js';

const decision = (commentId, text = `Decision ${commentId}`) => ({ commentId, text, reason: `Reason ${commentId}`, status: 'active', labels: ['x'] });
const candidates = [decision('d1'), decision('d2'), decision('d3')];
const issue = { text: 'Add MongoDB database for data' };

// What the model answers: one tool call with the arguments as JSON text (spike #9).
const answer = (decisions, asObject = false) => ({
  choices: [{ message: { tool_calls: [{ function: { name: 'score_candidates', arguments: asObject ? { decisions } : JSON.stringify({ decisions }) } }] } }],
});
const scored = (...rows) => answer(rows.map(([id, conflict, score]) => ({ id, conflict, score })));

const open = { take: async () => true };

const run = async ({ visible = async () => true, chat, timeoutMs = 1000, budget = open, list = candidates } = {}) => {
  const calls = [];
  const { found, verified } = await rerank(issue, list, {
    visible,
    timeoutMs,
    budget,
    chat: async (request) => (calls.push(request), chat(request)),
  });
  return { calls, ids: found.map((d) => d.commentId), found, verified };
};

test('no candidates, no call and no budget spent', async () => {
  const budget = { take: async () => assert.fail('budget taken') };
  const { calls, found, verified } = await run({ list: [], budget, chat: async () => assert.fail('called') });
  assert.equal(calls.length, 0);
  assert.deepEqual(found, []);
  assert.equal(verified, true);
});

test('the kept order follows the model score, and the answer is verified', async () => {
  const { ids, verified } = await run({ chat: async () => scored(['d1', true, 0.2], ['d2', true, 0.9], ['d3', true, 0.5]) });
  assert.deepEqual(ids, ['d2', 'd3', 'd1']);
  assert.equal(verified, true);
});

test('a candidate the model judges not conflicting is dropped', async () => {
  const { ids } = await run({ chat: async () => scored(['d1', true, 0.8], ['d2', false, 0.1], ['d3', true, 0.4]) });
  assert.deepEqual(ids, ['d1', 'd3']);
});

test('the model may drop every candidate and that answer is verified', async () => {
  const { ids, verified } = await run({ chat: async () => scored(['d1', false, 0], ['d2', false, 0], ['d3', false, 0]) });
  assert.deepEqual(ids, []);
  assert.equal(verified, true);
});

test('arguments as an object work too', async () => {
  const { ids } = await run({ chat: async () => answer([{ id: 'd1', conflict: true, score: 1 }, { id: 'd2', conflict: false, score: 0 }, { id: 'd3', conflict: true, score: 0.5 }], true) });
  assert.deepEqual(ids, ['d1', 'd3']);
});

test('only the issue text, the candidates and the tool go to the model', async () => {
  const { calls } = await run({ chat: async () => scored(['d1', true, 1], ['d2', true, 1], ['d3', true, 1]) });
  assert.equal(calls.length, 1);
  const [{ messages, tools, tool_choice: choice }] = calls;
  assert.equal(messages.length, 1);
  const text = messages[0].content;
  for (const part of [issue.text, 'Decision d1', 'Decision d2', 'Decision d3', 'Reason d2']) assert.ok(text.includes(part), part);
  assert.equal(tools.length, 1);
  assert.deepEqual(choice, { type: 'function', function: { name: tools[0].function.name } });
});

test('the answer budget grows with the number of candidates, and 20 candidates go in one call', async () => {
  const many = Array.from({ length: 20 }, (_, i) => decision(`m${i}`));
  const rows = many.map((d) => [d.commentId, true, 0.5]);
  const small = await run({ chat: async () => scored(['d1', true, 1], ['d2', true, 1], ['d3', true, 1]) });
  const big = await run({ list: many, chat: async () => scored(...rows) });
  assert.equal(big.calls.length, 1);
  assert.ok(big.calls[0].max_completion_tokens > small.calls[0].max_completion_tokens);
  assert.equal(big.ids.length, 20);
});

// D-49: anything the model gets wrong keeps the best three rule matches, not verified.
const fallsBack = (name, chat, extra = {}) =>
  test(`${name} keeps the rule matches, not verified`, async () => {
    const { ids, verified } = await run({ chat, ...extra });
    assert.deepEqual(ids, ['d1', 'd2', 'd3']);
    assert.equal(verified, false);
  });

fallsBack('an id the candidates do not have', async () => scored(['d1', true, 1], ['d2', true, 1], ['d3', true, 1], ['d9', true, 1]));
fallsBack('a candidate left out', async () => scored(['d1', true, 1], ['d2', true, 1]));
fallsBack('a repeated id', async () => scored(['d1', true, 1], ['d1', false, 1], ['d2', true, 1], ['d3', true, 1]));
fallsBack('JSON that does not parse', async () => ({ choices: [{ message: { tool_calls: [{ function: { arguments: '{"decisions": [' } }] } }] }));
fallsBack('an answer with no tool call', async () => ({ choices: [{ message: { content: 'All conflict.' } }] }));
fallsBack('a row of the wrong shape', async () => answer([{ id: 'd1', conflict: 'yes', score: 'high' }, { id: 'd2', conflict: true, score: 1 }, { id: 'd3', conflict: true, score: 1 }]));
fallsBack('a call that throws (a 429, a 402)', async () => {
  throw new Error('429 FORGE_LLMS_USAGE_QUOTA_EXCEEDED');
});
fallsBack('a call that never answers', () => new Promise(() => {}), { timeoutMs: 20 });
fallsBack('a budget that cannot be read', async () => assert.fail('called'), {
  budget: {
    take: async () => {
      throw new Error('storage down');
    },
  },
});

test('at most three rule matches are kept when there are more candidates', async () => {
  const many = Array.from({ length: 8 }, (_, i) => decision(`m${i}`));
  const { ids, verified } = await run({ list: many, chat: async () => assert.fail('called'), budget: { take: async () => false } });
  assert.deepEqual(ids, ['m0', 'm1', 'm2']);
  assert.equal(verified, false);
});

test('a used up budget makes no call', async () => {
  const { calls, ids, verified } = await run({ budget: { take: async () => false }, chat: async () => assert.fail('called') });
  assert.equal(calls.length, 0);
  assert.deepEqual(ids, ['d1', 'd2', 'd3']);
  assert.equal(verified, false);
});

test('a slow visibility check past the timeout still gives the rule matches and no unhandled rejection', async () => {
  const { calls, ids, verified } = await run({
    visible: () => new Promise((resolve) => setTimeout(() => resolve(true), 40)),
    timeoutMs: 5,
    chat: async () => scored(['d1', true, 1], ['d2', true, 1], ['d3', true, 1]),
  });
  // The timer began before the visibility check: whatever the model said, the answer came too late.
  assert.ok(calls.length <= 1);
  assert.equal(verified, false);
  assert.deepEqual(ids, ['d1', 'd2', 'd3']);
  await new Promise((resolve) => setTimeout(resolve, 60));
});

// D-42: a decision whose comment or issue was restricted after capture never reaches the model.
test('a candidate the viewer cannot see is not sent to the model and not returned', async () => {
  const { calls, ids } = await run({
    visible: async (d) => d.commentId !== 'd2',
    chat: async () => scored(['d1', true, 0.4], ['d3', true, 0.9]),
  });
  const sent = calls[0].messages[0].content;
  assert.ok(sent.includes('Decision d1') && sent.includes('Decision d3'));
  assert.ok(!sent.includes('d2') && !sent.includes('Reason d2'));
  assert.deepEqual(ids, ['d3', 'd1']);
});

test('a failed visibility check counts as not visible', async () => {
  const { calls, ids } = await run({
    visible: async (d) => {
      if (d.commentId === 'd1') throw new Error('Jira answered 500');
      return true;
    },
    chat: async () => scored(['d2', true, 0.5], ['d3', true, 0.6]),
  });
  assert.ok(!calls[0].messages[0].content.includes('Decision d1'));
  assert.deepEqual(ids, ['d3', 'd2']);
});

test('nothing visible means no call, no budget spent and no candidates', async () => {
  const budget = { take: async () => assert.fail('budget taken') };
  const { calls, found, verified } = await run({ visible: async () => false, budget, chat: async () => assert.fail('called') });
  assert.equal(calls.length, 0);
  assert.deepEqual(found, []);
  assert.equal(verified, true);
});
