import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projectOverview } from '../src/domain/overview.js';

const decision = (commentId, over = {}) => ({
  commentId,
  issueId: commentId,
  issueKey: `D-${commentId}`,
  projectId: 'p1',
  text: `decision ${commentId}`,
  reason: 'because',
  status: 'active',
  createdAt: `2026-12-${commentId}T10:00:00.000Z`,
  ...over,
});
const source = (projectId = 'p1', extra = {}) => ({ fields: { project: { id: projectId }, ...extra } });
const conflict = (issueId, decisionId, over = {}) => ({
  issueId,
  issueKey: `D-${issueId}`,
  projectId: 'p1',
  decisionId,
  createdAt: `2026-12-${issueId}T12:00:00.000Z`,
  ...over,
});

// Stored decisions are looked up by id, like the real store.
const overview = ({ rows = [], conflictRows = [], dismissed = [], issues = {}, comments = {}, failing = [] } = {}) =>
  projectOverview(
    { projectId: 'p1' },
    {
      decisions: {
        listForProject: async () => rows,
        get: async (id) => rows.find((d) => d.commentId === id),
      },
      conflicts: { listForProject: async () => conflictRows },
      suggestions: { listForIssue: async () => [], listForProject: async () => [] },
      dismissals: { get: async (issueId, decisionId) => (dismissed.includes(`${issueId}-${decisionId}`) ? {} : undefined) },
      jira: {
        getIssue: async (id) => {
          if (failing.includes(id)) throw new Error('Jira answered 500');
          return id in issues ? issues[id] : source();
        },
        getComment: async (issueId, commentId) => (commentId in comments ? comments[commentId] : {}),
      },
    },
  );

test('decisions come newest first with reason, date and source issue; a superseded one shows what replaced it', async () => {
  const rows = [
    decision('10', { status: 'superseded', supersededBy: '12' }),
    decision('11'),
    decision('12'),
  ];
  const result = await overview({ rows });
  assert.deepEqual(result.decisions, [
    { decision: 'decision 12', reason: 'because', status: 'active', issue: 'D-12', date: '2026-12-12' },
    { decision: 'decision 11', reason: 'because', status: 'active', issue: 'D-11', date: '2026-12-11' },
  ]);
  assert.deepEqual(result.history, [
    {
      decision: 'decision 10',
      reason: 'because',
      status: 'superseded',
      issue: 'D-10',
      date: '2026-12-10',
      supersededBy: 'decision 12 (D-12)',
    },
  ]);
});

test('an empty project gives empty lists', async () => {
  assert.deepEqual(await overview(), { decisions: [], history: [], conflicts: [], suggestions: [], incomplete: false });
});

test('an open conflict shows the issue and the decision; a dismissed one is not shown', async () => {
  const rows = [decision('10'), decision('11')];
  const result = await overview({
    rows,
    conflictRows: [conflict('20', '10'), conflict('21', '11')],
    dismissed: ['21-11'],
  });
  assert.deepEqual(result.conflicts, [
    { issue: 'D-20', decision: 'decision 10', reason: 'because', decisionIssue: 'D-10', date: '2026-12-10' },
  ]);
});

test('a retired decision leaves the decisions and is listed in the history as retired', async () => {
  const rows = [decision('10', { status: 'retired' }), decision('11')];
  const result = await overview({ rows });
  assert.deepEqual(result.decisions.map((d) => d.issue), ['D-11']);
  assert.deepEqual(result.history.map((d) => [d.issue, d.status]), [['D-10', 'retired']]);
});

test('a conflict whose decision is no longer active or is gone is not shown', async () => {
  const rows = [decision('10', { status: 'superseded', supersededBy: '11' }), decision('11')];
  const result = await overview({ rows, conflictRows: [conflict('20', '10'), conflict('21', 'gone')] });
  assert.deepEqual(result.conflicts, []);
});

test('a decision whose issue is secured, moved or unreadable, or whose comment is restricted, is not listed (D-6, D-20)', async () => {
  const rows = [decision('10'), decision('11'), decision('12'), decision('13'), decision('14'), decision('15')];
  const result = await overview({
    rows,
    issues: { 11: source('p1', { security: { id: '9' } }), 12: source('p2'), 13: null },
    comments: { 14: { visibility: { type: 'role', value: 'Administrators' } }, 15: { jsdPublic: false } },
  });
  assert.deepEqual(
    result.decisions.map((d) => d.issue),
    ['D-10'],
  );
});

test('a conflict is not shown when its own issue is secured, moved or unreadable, or its decision source is hidden', async () => {
  const rows = [decision('10'), decision('11')];
  const issues = { 20: source('p1', { security: { id: '9' } }), 21: source('p2'), 22: null, 11: source('p1', { security: { id: '9' } }) };
  const result = await overview({
    rows,
    issues,
    conflictRows: [conflict('20', '10'), conflict('21', '10'), conflict('22', '10'), conflict('23', '11')],
  });
  assert.deepEqual(result.conflicts, []);
});

test('a Jira read that fails hides that one item only and marks the answer incomplete', async () => {
  const rows = [decision('10'), decision('11')];
  const result = await overview({
    rows,
    failing: ['11', '20'],
    conflictRows: [conflict('20', '10'), conflict('21', '10')],
  });
  assert.deepEqual(
    result.decisions.map((d) => d.issue),
    ['D-10'],
  );
  assert.deepEqual(
    result.conflicts.map((c) => c.issue),
    ['D-21'],
  );
  assert.equal(result.incomplete, true);
});

test('dismissed conflicts do not use up the limit: an older open conflict is still shown', async () => {
  const rows = [decision('10')];
  const conflictRows = Array.from({ length: 61 }, (_, i) => conflict(String(100 + i), '10', { createdAt: new Date(Date.UTC(2026, 11, 18, 10, i)).toISOString() }));
  const dismissed = conflictRows.slice(1).map((c) => `${c.issueId}-${c.decisionId}`);
  const result = await overview({ rows, conflictRows, dismissed });
  assert.deepEqual(
    result.conflicts.map((c) => c.issue),
    ['D-100'],
  );
  assert.equal(result.incomplete, false);
});

test('the page lists fifty decisions and fifty open conflicts without calling the list incomplete (D-66)', async () => {
  const rows = Array.from({ length: 50 }, (_, i) => decision(String(200 + i), { createdAt: new Date(Date.UTC(2026, 11, 18, 10, i)).toISOString() }));
  const conflictRows = Array.from({ length: 50 }, (_, i) => conflict(String(300 + i), '200'));
  const result = await overview({ rows, conflictRows });
  assert.equal(result.decisions.length, 50);
  assert.equal(result.conflicts.length, 50);
  assert.equal(result.incomplete, false);
});
