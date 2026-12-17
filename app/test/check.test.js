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
const fakes = ({ found = jiraIssue(), active = [decision()] } = {}) => {
  const rows = new Map();
  const asked = [];
  return {
    rows,
    asked,
    jira: { getIssueText: async () => found },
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
  const f = fakes();
  await checkIssue(created, f);
  assert.deepEqual(f.asked, ['p1']);
  const [{ createdAt, ...row }] = [...f.rows.values()];
  assert.deepEqual(row, { issueId: '2', issueKey: 'DESIGN-2', projectId: 'p1', decisionId: 'd1', status: 'open' });
  assert.ok(createdAt);
});

test('words in the description count', async () => {
  const description = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'second database for data' }] }] };
  const f = fakes({ found: jiraIssue({ summary: 'Task', description }) });
  await checkIssue(created, f);
  assert.equal(f.rows.size, 1);
});

test('only changes of summary, description, labels or components are checked', async () => {
  for (const field of ['summary', 'description', 'labels', 'components', 'project']) {
    const f = fakes();
    await checkIssue(updated('status', field), f);
    assert.equal(f.rows.size, 1, field);
  }
  const f = fakes();
  await checkIssue(updated('status', 'assignee'), f);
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

test('a dismissed pair is never reopened or removed', async () => {
  const f = fakes();
  const dismissed = { issueId: '2', decisionId: 'd1', status: 'dismissed' };
  f.rows.set('d1', dismissed);
  await checkIssue(updated('summary'), f);
  assert.equal(f.rows.get('d1'), dismissed);
  f.jira.getIssueText = async () => jiraIssue({ summary: 'Change the logo' });
  await checkIssue(updated('summary'), f);
  assert.equal(f.rows.get('d1'), dismissed);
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
