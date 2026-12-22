import { test } from 'node:test';
import assert from 'node:assert/strict';
import { panelData } from '../src/domain/panel.js';

const own = { commentId: 'form:own', issueId: '2', status: 'active' };
const issues = {
  2: { fields: { project: { id: 'p1' } } },
  s1: { fields: { project: { id: 'p1' } } },
  secured: { fields: { project: { id: 'p1' }, security: { id: '9' } } },
  moved: { fields: { project: { id: 'p2' } } },
};
const panel = (stored, rows = Object.keys(stored).map((decisionId) => ({ decisionId })), dismissed = [], counts = {}) =>
  panelData(
    { issueId: '2', projectId: 'p1' },
    {
      decisions: { listForIssue: async () => [own], get: async (id) => stored[id] },
      conflicts: { listForIssue: async () => rows },
      suggestions: { listForIssue: async () => [], listForProject: async () => [] },
      dismissals: {
        get: async (issueId, decisionId) => (dismissed.includes(decisionId) ? {} : undefined),
        count: async (decisionId) => counts[decisionId] ?? 0,
      },
      jira: { getIssue: async (id) => issues[id] ?? null },
    },
  );
// form: ids are decisions without a Jira comment, so their source is only checked as an issue.
const active = (issueId, commentId) => ({ commentId, issueId, status: 'active' });

test('the panel gets the issue decisions and the open conflicts whose decision is still active', async () => {
  const stored = { a: active('s1'), b: { issueId: 's1', status: 'superseded' }, c: active('s1') };
  const data = await panel(stored, [{ decisionId: 'a' }, { decisionId: 'b' }, { decisionId: 'c' }, { decisionId: 'gone' }], ['c']);
  assert.deepEqual(data, { decisions: [own], conflicts: [stored.a], suggestions: [] });
});

test('a decision whose source is now secured, moved away or unreadable is not shown', async () => {
  const data = await panel({ a: active('secured'), b: active('moved'), c: active('deleted') });
  assert.deepEqual(data.conflicts, []);
});

test('never more than three conflicts, even with more rows', async () => {
  const data = await panel({ a: active('s1'), b: active('s1'), c: active('s1'), d: active('s1') });
  assert.equal(data.conflicts.length, 3);
});

test('an active decision dismissed on three tickets or more is flagged still valid, on the conflict list and on its own issue', async () => {
  const stored = { 'form:a': active('s1', 'form:a'), 'form:b': active('s1', 'form:b'), 'form:own': own };
  const data = await panel(stored, [{ decisionId: 'form:a' }, { decisionId: 'form:b' }], [], { 'form:a': 3, 'form:b': 2, 'form:own': 5 });
  assert.deepEqual(data.conflicts, [{ ...stored['form:a'], stillValid: true }, stored['form:b']]);
  assert.deepEqual(data.decisions, [{ ...own, stillValid: true }]);
});

test('a retired decision is never flagged still valid', async () => {
  const retired = { ...own, status: 'retired' };
  const data = await panelData(
    { issueId: '2', projectId: 'p1' },
    {
      decisions: { listForIssue: async () => [retired] },
      conflicts: { listForIssue: async () => [] },
      suggestions: { listForIssue: async () => [], listForProject: async () => [] },
      dismissals: { count: async () => 9 },
      jira: { getIssue: async () => issues[2] },
    },
  );
  assert.deepEqual(data.decisions, [retired]);
});

test('a counter that cannot be read leaves the panel without Still valid?', async () => {
  const data = await panelData(
    { issueId: '2', projectId: 'p1' },
    {
      decisions: { listForIssue: async () => [active('s1', 'form:a')], get: async () => undefined },
      conflicts: { listForIssue: async () => [] },
      suggestions: { listForIssue: async () => [], listForProject: async () => [] },
      dismissals: { get: async () => undefined, count: async () => { throw new Error('kvs down'); } },
      jira: { getIssue: async (id) => issues[id] ?? null },
    },
  );
  assert.equal(data.decisions.length, 1);
  assert.equal(data.decisions[0].stillValid, undefined);
});

test('a conflict row the model could not check shows as unverified, and one it checked does not', async () => {
  const stored = { a: active('s1'), b: active('s1') };
  const data = await panel(stored, [{ decisionId: 'a', unverified: true }, { decisionId: 'b' }]);
  assert.deepEqual(data.conflicts.map((d) => d.unverified), [true, undefined]);
});
