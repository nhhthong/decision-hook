import { test } from 'node:test';
import assert from 'node:assert/strict';
import { panelData } from '../src/domain/panel.js';

const own = { issueId: '2', status: 'active' };
const issues = {
  2: { fields: { project: { id: 'p1' } } },
  s1: { fields: { project: { id: 'p1' } } },
  secured: { fields: { project: { id: 'p1' }, security: { id: '9' } } },
  moved: { fields: { project: { id: 'p2' } } },
};
const panel = (stored, rows = Object.keys(stored).map((decisionId) => ({ decisionId })), dismissed = []) =>
  panelData(
    { issueId: '2', projectId: 'p1' },
    {
      decisions: { listForIssue: async () => [own], get: async (id) => stored[id] },
      conflicts: { listForIssue: async () => rows },
      dismissals: { get: async (issueId, decisionId) => (dismissed.includes(decisionId) ? {} : undefined) },
      jira: { getIssue: async (id) => issues[id] ?? null },
    },
  );
const active = (issueId) => ({ issueId, status: 'active' });

test('the panel gets the issue decisions and the open conflicts whose decision is still active', async () => {
  const stored = { a: active('s1'), b: { issueId: 's1', status: 'superseded' }, c: active('s1') };
  const data = await panel(stored, [{ decisionId: 'a' }, { decisionId: 'b' }, { decisionId: 'c' }, { decisionId: 'gone' }], ['c']);
  assert.deepEqual(data, { decisions: [own], conflicts: [stored.a] });
});

test('a decision whose source is now secured, moved away or unreadable is not shown', async () => {
  const data = await panel({ a: active('secured'), b: active('moved'), c: active('deleted') });
  assert.deepEqual(data.conflicts, []);
});

test('never more than three conflicts, even with more rows', async () => {
  const data = await panel({ a: active('s1'), b: active('s1'), c: active('s1'), d: active('s1') });
  assert.equal(data.conflicts.length, 3);
});
