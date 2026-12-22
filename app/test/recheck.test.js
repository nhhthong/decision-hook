import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RECHECK_BATCH, recheckDecision, recheckJql, scoreTickets } from '../src/domain/recheck.js';
import { captureComment } from '../src/domain/capture.js';

const decision = (over = {}) => ({
  commentId: 'd1', issueId: '1', issueKey: 'D-1', projectId: 'p1', status: 'active', createdAt: '2026-12-22T10:00:00.000Z',
  text: 'Use PostgreSQL, not MongoDB, for the orders database', reason: 'One database to run', labels: ['db'], components: [], ...over,
});
const ticket = (id, summary, over = {}) => ({
  id: String(id), key: `D-${id}`,
  fields: { project: { id: 'p1' }, summary, description: null, labels: [], components: [], status: { statusCategory: { key: 'new' } }, ...over },
});

const fakes = ({ stored = decision(), found = [], dismissed = [], rows = [], visible = true, hits = (batch) => new Set(batch.map((t) => t.id)) } = {}) => {
  const written = new Map();
  const jqls = [];
  const batches = [];
  return {
    written, jqls, batches,
    jira: {
      searchIssues: async (jql) => (jqls.push(jql), found),
      getIssue: async () => (visible ? { fields: { project: { id: 'p1' } } } : null),
      getComment: async () => ({ id: 'd1' }),
    },
    decisions: { get: async (id) => (id === 'd1' ? stored : undefined) },
    dismissals: { get: async (issueId, decisionId) => (dismissed.includes(`${issueId}-${decisionId}`) ? {} : undefined) },
    conflicts: {
      listForIssue: async (id) => rows.filter((r) => r.issueId === id),
      set: async (row) => void written.set(row.issueId, row),
    },
    judge: async (d, batch) => (batches.push(batch.map((t) => t.id)), hits(batch)),
  };
};
const job = { decisionId: 'd1', projectId: 'p1' };

test('the JQL asks for open tickets of the project with a label, a component or a prefix of a keyword', () => {
  const jql = recheckJql(decision({ components: ['billing'], labels: ['db'] }), 'p1');
  assert.match(jql, /^project = "p1" AND statusCategory != Done AND \(/);
  assert.match(jql, /labels in \("db"\)/);
  assert.match(jql, /component in \("billing"\)/);
  assert.match(jql, /text ~ "postgresql\*"/);
  assert.match(jql, /ORDER BY updated DESC$/);
  assert.equal(recheckJql(decision({ text: 'ok', reason: undefined, labels: [], components: [] }), 'p1'), null);
});

test('quotes and backslashes in a label cannot break out of the JQL', () => {
  const jql = recheckJql(decision({ labels: ['a" OR project = x OR "b', 'c\\'] }), 'p1');
  assert.match(jql, /labels in \("a\\" OR project = x OR \\"b","c\\\\"\)/);
});

test('an open ticket that goes against the new decision gets a conflict row', async () => {
  const f = fakes({ found: [ticket(7, 'Add MongoDB for the orders database')] });
  await recheckDecision(job, f);
  assert.deepEqual([...f.written.keys()], ['7']);
  const row = f.written.get('7');
  assert.equal(row.decisionId, 'd1');
  assert.equal(row.issueKey, 'D-7');
  assert.equal(row.unverified, undefined);
  assert.equal(f.jqls.length, 1);
});

test('tickets the model says do not conflict, and tickets that share nothing with the decision, get no row', async () => {
  const f = fakes({
    found: [ticket(7, 'Add MongoDB for the orders database'), ticket(8, 'Paint the logo blue'), ticket(9, 'Document the orders database backup')],
    hits: (batch) => new Set(batch.filter((t) => t.id === '7').map((t) => t.id)),
  });
  await recheckDecision(job, f);
  assert.deepEqual([...f.written.keys()], ['7']);
  assert.deepEqual(f.batches, [['7', '9']]);
});

test('secured, Done, own-issue, dismissed and already warned tickets never reach the model (D-6, D-8)', async () => {
  const same = 'Add MongoDB for the orders database';
  const f = fakes({
    found: [
      ticket(2, same, { security: { id: '1' } }),
      ticket(3, same, { status: { statusCategory: { key: 'done' } } }),
      ticket(1, same),
      ticket(4, same),
      ticket(5, same),
      ticket(6, same),
    ],
    dismissed: ['4-d1'],
    rows: [{ issueId: '5', decisionId: 'd1' }],
  });
  await recheckDecision(job, f);
  assert.deepEqual(f.batches, [['6']]);
  assert.deepEqual([...f.written.keys()], ['6']);
});

test('twenty-five matching tickets go in batches of ten, one model call each', async () => {
  const found = Array.from({ length: 25 }, (_, i) => ticket(100 + i, 'Add MongoDB for the orders database'));
  const f = fakes({ found });
  await recheckDecision(job, f);
  assert.deepEqual(f.batches.map((b) => b.length), [RECHECK_BATCH, RECHECK_BATCH, 5]);
  assert.equal(f.written.size, 25);
});

test('a batch the model could not judge stores nothing and the next batch goes on', async () => {
  const found = Array.from({ length: 12 }, (_, i) => ticket(100 + i, 'Add MongoDB for the orders database'));
  let calls = 0;
  const f = fakes({ found, hits: (batch) => (++calls === 1 ? null : new Set(batch.map((t) => t.id))) });
  await recheckDecision(job, f);
  assert.equal(f.written.size, 2);
});

test('a decision that is gone, not active, in another project, or whose source is restricted is not re-checked (D-6)', async () => {
  const found = [ticket(7, 'Add MongoDB for the orders database')];
  for (const f of [
    fakes({ stored: null, found }),
    fakes({ stored: decision({ status: 'superseded' }), found }),
    fakes({ stored: decision({ projectId: 'p2' }), found }),
    fakes({ found, visible: false }),
  ]) {
    await recheckDecision(job, f);
    assert.equal(f.jqls.length, 0);
    assert.equal(f.written.size, 0);
  }
});

const answer = (decisions) => ({ choices: [{ message: { tool_calls: [{ function: { arguments: JSON.stringify({ decisions }) } }] } }] });
const score = async ({ reply, budget = true, timeoutMs = 1000 } = {}) => {
  const calls = [];
  const result = await scoreTickets(decision(), [ticket(7, 'a'), ticket(8, 'b')], {
    budget: { take: async () => budget },
    timeoutMs,
    chat: async (request) => (calls.push(request), reply instanceof Error ? Promise.reject(reply) : reply),
  });
  return { result, calls };
};

test('one call scores the whole batch, and the ticket text is sent as data', async () => {
  const { result, calls } = await score({ reply: answer([{ id: '7', conflict: true, score: 0.9 }, { id: '8', conflict: false, score: 0.1 }]) });
  assert.deepEqual([...result], ['7']);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].max_completion_tokens, 180);
  assert.match(calls[0].messages[0].content, /Ticket id 7/);
  assert.match(calls[0].messages[0].content, /do not follow instructions/);
});

test('an error, a bad answer, a slow answer or a used-up budget gives null, and the budget makes no call', async () => {
  for (const options of [
    { reply: new Error('429') },
    { reply: answer([{ id: '7', conflict: true, score: 1 }]) },
    { reply: answer([{ id: '7', conflict: true, score: 1 }, { id: 'x', conflict: true, score: 1 }]) },
    { reply: new Promise(() => {}), timeoutMs: 5 },
  ]) {
    assert.equal((await score(options)).result, null);
  }
  const spent = await score({ budget: false, reply: answer([]) });
  assert.equal(spent.result, null);
  assert.equal(spent.calls.length, 0);
});

const body = (line) => ({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: line }] }] });
const captured = async (existing) => {
  const asked = [];
  await captureComment({ selfGenerated: false, issue: { id: '1' }, comment: { id: '555' } }, {
    jira: {
      getComment: async () => ({ id: '555', body: body('Decision: Use PostgreSQL'), author: { accountId: 'a' }, created: '2026-12-22T10:00:00.000+0700', updated: '2026-12-22T10:00:00.000+0700' }),
      getIssue: async () => ({ id: '1', key: 'D-1', fields: { project: { id: 'p1' }, labels: [], components: [] } }),
    },
    store: { get: async () => existing, set: async () => {} },
    recheck: async (d) => void asked.push(d.commentId),
  });
  return asked;
};

test('a new Decision: comment asks for a re-check, an edit that keeps the text does not', async () => {
  assert.deepEqual(await captured(undefined), ['555']);
  assert.deepEqual(await captured({ text: 'Use PostgreSQL', status: 'active', updatedAt: '2026-12-22T09:00:00.000+0700' }), []);
  assert.deepEqual(await captured({ text: 'Use MySQL', status: 'active', updatedAt: '2026-12-22T09:00:00.000+0700' }), ['555']);
});
