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

const run = async ({ enabled = async () => true, visible = async () => true, chat, timeoutMs = 1000 } = {}) => {
  const calls = [];
  const result = await rerank(issue, candidates, {
    enabled,
    visible,
    timeoutMs,
    chat: async (request) => (calls.push(request), chat(request)),
  });
  return { calls, ids: result.map((d) => d.commentId), result };
};

test('switch off makes no call and returns the candidates', async () => {
  const { calls, result } = await run({ enabled: async () => false, chat: async () => assert.fail('called') });
  assert.equal(calls.length, 0);
  assert.equal(result, candidates);
});

test('no candidates, no call', async () => {
  let called = false;
  const result = await rerank(issue, [], { enabled: async () => true, visible: async () => true, chat: async () => (called = true), timeoutMs: 1000 });
  assert.deepEqual(result, []);
  assert.equal(called, false);
});

test('the kept order follows the model score', async () => {
  const { ids } = await run({ chat: async () => scored(['d1', true, 0.2], ['d2', true, 0.9], ['d3', true, 0.5]) });
  assert.deepEqual(ids, ['d2', 'd3', 'd1']);
});

test('a candidate the model judges not conflicting is dropped', async () => {
  const { ids } = await run({ chat: async () => scored(['d1', true, 0.8], ['d2', false, 0.1], ['d3', true, 0.4]) });
  assert.deepEqual(ids, ['d1', 'd3']);
});

test('arguments as an object work too', async () => {
  const { ids } = await run({ chat: async () => answer([{ id: 'd1', conflict: true, score: 1 }, { id: 'd2', conflict: false, score: 0 }, { id: 'd3', conflict: true, score: 0.5 }], true) });
  assert.deepEqual(ids, ['d1', 'd3']);
});

test('only the issue text, the three candidates and the tool go to the model', async () => {
  const { calls } = await run({ chat: async () => scored(['d1', true, 1], ['d2', true, 1], ['d3', true, 1]) });
  assert.equal(calls.length, 1);
  const [{ messages, tools, tool_choice: choice }] = calls;
  assert.equal(messages.length, 1);
  const text = messages[0].content;
  for (const part of [issue.text, 'Decision d1', 'Decision d2', 'Decision d3', 'Reason d2']) assert.ok(text.includes(part), part);
  assert.equal(tools.length, 1);
  assert.deepEqual(choice, { type: 'function', function: { name: tools[0].function.name } });
});

// Anything the model gets wrong gives exactly the rules result: the same array.
const fallsBack = (name, chat, extra = {}) =>
  test(`${name} gives the rules result`, async () => {
    const { result } = await run({ chat, ...extra });
    assert.equal(result, candidates);
  });

fallsBack('an id the candidates do not have', async () => scored(['d1', true, 1], ['d2', true, 1], ['d3', true, 1], ['d9', true, 1]));
fallsBack('a candidate left out', async () => scored(['d1', true, 1], ['d2', true, 1]));
fallsBack('a repeated id', async () => scored(['d1', true, 1], ['d1', false, 1], ['d2', true, 1], ['d3', true, 1]));
fallsBack('JSON that does not parse', async () => ({ choices: [{ message: { tool_calls: [{ function: { arguments: '{"decisions": [' } }] } }] }));
fallsBack('an answer with no tool call', async () => ({ choices: [{ message: { content: 'All conflict.' } }] }));
fallsBack('a row of the wrong shape', async () => answer([{ id: 'd1', conflict: 'yes', score: 'high' }, { id: 'd2', conflict: true, score: 1 }, { id: 'd3', conflict: true, score: 1 }]));
fallsBack('a call that throws', async () => {
  throw new Error('402 payment required');
});
fallsBack('a call that never answers', () => new Promise(() => {}), { timeoutMs: 20 });
fallsBack('a switch that cannot be read', async () => assert.fail('called'), {
  enabled: async () => {
    throw new Error('storage down');
  },
});

test('a switch read slower than the timeout still gives the candidates and no unhandled rejection', async () => {
  const { calls, result } = await run({
    enabled: () => new Promise((resolve) => setTimeout(() => resolve(false), 40)),
    timeoutMs: 5,
    chat: async () => assert.fail('called'),
  });
  assert.equal(calls.length, 0);
  assert.equal(result, candidates);
  await new Promise((resolve) => setTimeout(resolve, 20));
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

test('nothing visible means no call and no candidates', async () => {
  const { calls, result } = await run({ visible: async () => false, chat: async () => assert.fail('called') });
  assert.equal(calls.length, 0);
  assert.deepEqual(result, []);
});

test('switch off checks no visibility', async () => {
  const { result } = await run({
    enabled: async () => false,
    visible: async () => assert.fail('visibility read with the switch off'),
    chat: async () => assert.fail('called'),
  });
  assert.equal(result, candidates);
});
