import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listDecisions } from '../src/domain/list.js';

const decision = (commentId, over = {}) => ({
  commentId,
  issueId: commentId,
  issueKey: `D-${commentId}`,
  projectId: 'p1',
  text: `decision ${commentId}`,
  reason: 'because',
  status: 'active',
  createdAt: `2026-12-${commentId}T10:00:00.000Z`,
  authorId: 'someone',
  ...over,
});
const source = (projectId = 'p1', extra = {}) => ({ fields: { project: { id: projectId }, ...extra } });
const fakes = ({ rows = [decision('10'), decision('11')], issues = {}, project = { id: 'p1', key: 'D' } } = {}) => {
  const read = [];
  return {
    read,
    decisions: { listForProject: async (id) => (read.push(id), rows) },
    jira: {
      getProject: async () => project,
      getIssue: async (id) => (id in issues ? issues[id] : source()),
      getComment: async () => ({}),
    },
  };
};

test('the decisions of a project come newest first, with what a person needs to read them', async () => {
  const result = await listDecisions({ projectKey: 'D' }, fakes());
  assert.deepEqual(result, {
    project: 'D',
    decisions: [
      { decision: 'decision 11', reason: 'because', status: 'active', issue: 'D-11', date: '2026-12-11' },
      { decision: 'decision 10', reason: 'because', status: 'active', issue: 'D-10', date: '2026-12-10' },
    ],
    incomplete: false,
  });
});

test('a project the person cannot browse gives nothing and reads no decision', async () => {
  const f = fakes({ project: null });
  const result = await listDecisions({ projectKey: 'SECRET' }, f);
  assert.equal(typeof result, 'string');
  assert.deepEqual(f.read, []);
});

test('a decision whose source is unreadable, secured or moved is left out', async () => {
  const f = fakes({
    rows: [decision('10'), decision('11'), decision('12'), decision('13')],
    issues: { 11: null, 12: source('p1', { security: { id: '1' } }), 13: source('p2') },
  });
  const result = await listDecisions({ projectKey: 'D' }, f);
  assert.deepEqual(result.decisions.map((d) => d.issue), ['D-10']);
});

test('a missing or malformed project key asks for one', async () => {
  for (const projectKey of [undefined, '', 'a/b', '../x', 5]) {
    const f = fakes();
    assert.equal(typeof (await listDecisions({ projectKey }, f)), 'string', String(projectKey));
    assert.deepEqual(f.read, []);
  }
});

const many = (count) => Array.from({ length: count }, (_, i) => decision(String(i + 1).padStart(3, '0')));
const hidden = (from, to) => Object.fromEntries(Array.from({ length: to - from + 1 }, (_, i) => [String(from + i).padStart(3, '0'), null]));

test('twenty decisions are listed and the answer says there are more', async () => {
  const result = await listDecisions({ projectKey: 'D' }, fakes({ rows: many(23) }));
  assert.equal(result.decisions.length, 20);
  assert.equal(result.decisions[0].issue, 'D-023');
  assert.equal(result.incomplete, true);
});

test('hidden decisions neither take the places of readable ones nor show in any count', async () => {
  const result = await listDecisions({ projectKey: 'D' }, fakes({ rows: many(25), issues: hidden(6, 25) }));
  assert.deepEqual(result.decisions.map((d) => d.issue), ['D-005', 'D-004', 'D-003', 'D-002', 'D-001']);
  assert.equal(result.incomplete, false);
});

test('no more than sixty sources are read, and the answer says it stopped', async () => {
  const f = fakes({ rows: many(70), issues: hidden(11, 70) });
  const result = await listDecisions({ projectKey: 'D' }, f);
  assert.deepEqual(result.decisions, []);
  assert.equal(result.incomplete, true);
});

test('one source that cannot be read leaves only that decision out', async () => {
  const f = fakes();
  const read = f.jira.getIssue;
  f.jira.getIssue = async (id) => {
    if (id === '11') throw new Error('Jira answered 429');
    return read(id);
  };
  const result = await listDecisions({ projectKey: 'D' }, f);
  assert.deepEqual(result.decisions.map((d) => d.issue), ['D-10']);
  assert.equal(result.incomplete, true);
});

test('a project key typed in lower case finds the project', async () => {
  const asked = [];
  const f = fakes();
  f.jira.getProject = async (key) => (asked.push(key), { id: 'p1', key: 'D' });
  await listDecisions({ projectKey: 'design' }, f);
  assert.deepEqual(asked, ['DESIGN']);
});

test('a superseded decision resolves supersededBy to the visible replacement text and issue key', async () => {
  const f = fakes({
    rows: [
      decision('10', { status: 'superseded', supersededBy: '11' }),
      decision('11', { text: 'Use Postgres', issueKey: 'D-11' }),
    ],
  });
  const result = await listDecisions({ projectKey: 'D' }, f);
  assert.equal(result.decisions[1].supersededBy, 'Use Postgres (D-11)');
});

test('a superseded decision does not leak a hidden replacement text or issue key', async () => {
  const f = fakes({
    rows: [
      decision('10', { status: 'superseded', supersededBy: '11' }),
      decision('11', { text: 'Secret Postgres', issueKey: 'D-11' }),
    ],
    issues: { 11: source('p1', { security: { id: '1' } }) },
  });
  const result = await listDecisions({ projectKey: 'D' }, f);
  assert.equal(result.decisions.length, 1);
  assert.equal(result.decisions[0].supersededBy, 'another decision');
});
