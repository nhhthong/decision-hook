import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkIssue } from '../src/domain/check.js';

const jiraIssue = (fields = {}) => ({
  id: '2',
  key: 'DESIGN-2',
  fields: { project: { id: 'p1' }, summary: 'Add MongoDB database for data', description: null, labels: [], components: [], ...fields },
});
const decision = (over = {}) => ({
  commentId: 'd1', issueId: '1', status: 'active', createdAt: '2026-12-17T10:00:00.000+0700',
  text: 'Store all data in PostgreSQL', reason: 'One database to run', labels: [], components: [], ...over,
});
const fakes = ({ found = jiraIssue(), active = [decision()], dismissed = [], rerank } = {}) => {
  const rows = new Map();
  const asked = [];
  return {
    rows,
    asked,
    rerank,
    jira: { getIssueText: async () => found },
    dismissals: { listForIssue: async () => dismissed.map((decisionId) => ({ decisionId })) },
    decisions: { listForProject: async (id) => (asked.push(id), active) },
    conflicts: {
      listForIssue: async (issueId) => [...rows.values()].filter((r) => r.issueId === issueId),
      set: async (row) => void rows.set(row.decisionId, row),
      remove: async (issueId, decisionId) => void rows.delete(decisionId),
    },
  };
};
const created = { eventType: 'avi:jira:created:issue', issue: { id: '2' } };
const updated = (...fields) => ({
  eventType: 'avi:jira:updated:issue',
  issue: { id: '2' },
  changelog: { items: fields.map((fieldId) => ({ field: fieldId, fieldId })) },
});

test('a new issue gets an open conflict against a decision of its project', async () => {
  const f = fakes({ rerank: async (issue, candidates) => ({ found: candidates, verified: true }) });
  await checkIssue(created, f);
  assert.deepEqual(f.asked, ['p1']);
  const [{ createdAt, ...row }] = [...f.rows.values()];
  assert.deepEqual(row, { issueId: '2', issueKey: 'DESIGN-2', projectId: 'p1', decisionId: 'd1' });
  assert.ok(createdAt);
});

test('words in the description count', async () => {
  const description = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'second database for data' }] }] };
  const f = fakes({ found: jiraIssue({ summary: 'Task', description }) });
  await checkIssue(created, f);
  assert.equal(f.rows.size, 1);
});

test('only changes of summary, description, labels, components, project or status are checked', async () => {
  for (const field of ['summary', 'description', 'labels', 'components', 'project', 'status']) {
    const f = fakes();
    await checkIssue(updated('assignee', field), f);
    assert.equal(f.rows.size, 1, field);
  }
  const f = fakes();
  await checkIssue(updated('assignee', 'priority'), f);
  assert.equal(f.rows.size, 0);
});

test('an event the app caused does nothing', async () => {
  const f = fakes();
  await checkIssue({ ...created, selfGenerated: true }, f);
  assert.equal(f.rows.size, 0);
});

test('a secured or unreadable issue stores nothing', async () => {
  for (const found of [null, jiraIssue({ security: { id: '1' } })]) {
    const f = fakes({ found });
    await checkIssue(created, f);
    assert.equal(f.rows.size, 0);
  }
});

test('the same event again keeps the row, and a row that no longer matches is removed', async () => {
  const f = fakes();
  await checkIssue(created, f);
  const first = f.rows.get('d1');
  await checkIssue(updated('summary'), f);
  assert.equal(f.rows.get('d1'), first);
  f.jira.getIssueText = async () => jiraIssue({ summary: 'Change the logo' });
  await checkIssue(updated('summary'), f);
  assert.equal(f.rows.size, 0);
});

test('a dismissed pair is not reopened, and other decisions still conflict', async () => {
  const f = fakes({ active: [decision(), decision({ commentId: 'd2' })], dismissed: ['d1'] });
  await checkIssue(updated('summary'), f);
  assert.deepEqual([...f.rows.keys()], ['d2']);
});

test('a mentioned person is not a topic of the issue', async () => {
  const description = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'mention', attrs: { text: '@Alice Van Nguyen' } }] }] };
  const f = fakes({ found: jiraIssue({ summary: 'Task', description }), active: [decision({ reason: 'Proposed by @Alice Van Nguyen' })] });
  await checkIssue(created, f);
  assert.equal(f.rows.size, 0);
});

test('a run that read an older text writes and removes nothing', async () => {
  const f = fakes();
  await checkIssue(created, f);
  const texts = ['Change the logo', 'Add MongoDB database for data'];
  f.jira.getIssueText = async () => jiraIssue({ summary: texts.shift() });
  await checkIssue(updated('summary'), f);
  assert.equal(f.rows.size, 1);
});

test('the re-score sees the issue text and the rule candidates, and only its kept decisions are stored', async () => {
  const seen = [];
  const f = fakes({
    active: [decision(), decision({ commentId: 'd2' })],
    rerank: async (issue, candidates) => (seen.push({ issue, ids: candidates.map((d) => d.commentId) }), { found: [candidates[1]], verified: true }),
  });
  await checkIssue(created, f);
  assert.deepEqual(seen, [{ issue: { text: 'Add MongoDB database for data\n', projectId: 'p1' }, ids: ['d1', 'd2'] }]);
  assert.deepEqual([...f.rows.keys()], ['d2']);
});

test('a decision the re-score drops loses its open conflict', async () => {
  const f = fakes({ active: [decision(), decision({ commentId: 'd2' })] });
  await checkIssue(created, f);
  assert.equal(f.rows.size, 2);
  f.rerank = async (issue, candidates) => ({ found: [candidates[0]], verified: true });
  await checkIssue(updated('summary'), f);
  assert.deepEqual([...f.rows.keys()], ['d1']);
});

const inStatus = (key) => jiraIssue({ status: { statusCategory: { key } } });

test('a Done ticket is not checked: no candidates, no re-score, no row', async () => {
  let called = false;
  const f = fakes({ found: inStatus('done'), rerank: async () => (called = true, { found: [], verified: true }) });
  await checkIssue(created, f);
  assert.equal(called, false);
  assert.deepEqual(f.asked, []);
  assert.equal(f.rows.size, 0);
});

test('moving a ticket to Done removes its open conflicts, and reopening checks it again', async () => {
  const f = fakes({ found: inStatus('indeterminate') });
  await checkIssue(created, f);
  assert.equal(f.rows.size, 1);
  f.jira.getIssueText = async () => inStatus('done');
  await checkIssue(updated('status'), f);
  assert.equal(f.rows.size, 0);
  f.jira.getIssueText = async () => inStatus('new');
  await checkIssue(updated('status'), f);
  assert.deepEqual([...f.rows.keys()], ['d1']);
});

test('a conflict the model could not check is stored as unverified, and written again once it is checked', async () => {
  const f = fakes({ rerank: async (issue, candidates) => ({ found: candidates, verified: false }) });
  await checkIssue(created, f);
  assert.equal(f.rows.get('d1').unverified, true);
  f.rerank = async (issue, candidates) => ({ found: candidates, verified: true });
  await checkIssue(updated('summary'), f);
  assert.equal(f.rows.get('d1').unverified, undefined);
});

test('without a re-score step the best rule matches are stored as unverified', async () => {
  const f = fakes({ active: [1, 2, 3, 4, 5].map((n) => decision({ commentId: `d${n}` })) });
  await checkIssue(created, f);
  assert.equal(f.rows.size, 3);
  assert.ok([...f.rows.values()].every((r) => r.unverified === true));
});
