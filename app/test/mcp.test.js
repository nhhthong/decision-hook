import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mcpCheckAgainstDecisions, mcpGetDecisionsFor } from '../src/domain/mcp.js';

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
  labels: [],
  components: [],
  ...over,
});

const source = (projectId = 'p1', extra = {}) => ({ fields: { project: { id: projectId }, ...extra } });

const fakes = ({
  rows = [decision('10'), decision('11')],
  issues = {},
  comments = {},
  project = { id: 'p1', key: 'D' },
  canBrowse = true,
} = {}) => {
  const read = [];
  const browseCalls = [];
  const projectCalls = [];
  return {
    read,
    browseCalls,
    projectCalls,
    decisions: { listForProject: async (id) => (read.push(id), rows) },
    jira: {
      canBrowseProject: async (accountId, key) => (browseCalls.push([accountId, key]), canBrowse),
      getProject: async (key) => (projectCalls.push(key), project),
      getIssue: async (id) => (id in issues ? issues[id] : source()),
      getComment: async (issueId, commentId) => (commentId in comments ? comments[commentId] : {}),
    },
  };
};

test('valid caller receives project decisions newest first, including supersededBy when present', async () => {
  const f = fakes({
    rows: [
      decision('10', { status: 'superseded', supersededBy: '11' }),
      decision('11'),
    ],
  });
  const result = await mcpGetDecisionsFor({ projectKey: 'D', accountId: 'acc-1' }, f);
  assert.deepEqual(f.browseCalls, [['acc-1', 'D']]);
  assert.deepEqual(result, {
    project: 'D',
    decisions: [
      { decision: 'decision 11', reason: 'because', status: 'active', issue: 'D-11', date: '2026-12-11' },
      {
        decision: 'decision 10',
        reason: 'because',
        status: 'superseded',
        issue: 'D-10',
        date: '2026-12-10',
        supersededBy: '11',
      },
    ],
    incomplete: false,
  });
});

test('lower-case projectKey is upper-cased for permission and project lookup', async () => {
  const f = fakes();
  await mcpGetDecisionsFor({ projectKey: 'design', accountId: 'acc-1' }, f);
  assert.deepEqual(f.browseCalls, [['acc-1', 'DESIGN']]);
  assert.deepEqual(f.projectCalls, ['DESIGN']);
});

test('unauthorized caller is refused and reads zero decisions', async () => {
  const f = fakes({ canBrowse: false });
  const result = await mcpGetDecisionsFor({ projectKey: 'SECRET', accountId: 'acc-1' }, f);
  assert.equal(typeof result.error, 'string');
  assert.deepEqual(f.read, []);
});

test('missing project is refused and reads zero decisions', async () => {
  const f = fakes({ project: null });
  const result = await mcpGetDecisionsFor({ projectKey: 'MISSING', accountId: 'acc-1' }, f);
  assert.equal(typeof result.error, 'string');
  assert.deepEqual(f.read, []);
});

test('missing or invalid accountId is refused without calling Jira or reading decisions', async () => {
  for (const accountId of [undefined, null, '', '   ', 42]) {
    const f = fakes();
    const result = await mcpGetDecisionsFor({ projectKey: 'D', accountId }, f);
    assert.equal(typeof result.error, 'string', String(accountId));
    assert.deepEqual(f.browseCalls, []);
    assert.deepEqual(f.read, []);
  }
});

test('missing or malformed projectKey is refused without calling Jira or reading decisions', async () => {
  for (const projectKey of [undefined, '', 'a/b', '../x', 5]) {
    const f = fakes();
    const result = await mcpGetDecisionsFor({ projectKey, accountId: 'acc-1' }, f);
    assert.equal(typeof result.error, 'string', String(projectKey));
    assert.deepEqual(f.browseCalls, []);
    assert.deepEqual(f.read, []);
  }
});

test('hidden, secured, moved, and restricted decisions are excluded', async () => {
  const f = fakes({
    rows: [decision('10'), decision('11'), decision('12'), decision('13'), decision('14'), decision('15')],
    issues: {
      11: null,
      12: source('p1', { security: { id: '1' } }),
      13: source('p2'),
    },
    comments: {
      14: { visibility: { type: 'role', value: 'Admins' } },
      15: { jsdPublic: false },
    },
  });
  const result = await mcpGetDecisionsFor({ projectKey: 'D', accountId: 'acc-1' }, f);
  assert.deepEqual(result.decisions.map((d) => d.issue), ['D-10']);
});

const many = (count) => Array.from({ length: count }, (_, i) => decision(String(i + 1).padStart(3, '0')));
const hidden = (from, to) => Object.fromEntries(Array.from({ length: to - from + 1 }, (_, i) => [String(from + i).padStart(3, '0'), null]));

test('caps at 20 returned decisions and 60 source reads and sets incomplete', async () => {
  const over20 = await mcpGetDecisionsFor({ projectKey: 'D', accountId: 'acc-1' }, fakes({ rows: many(23) }));
  assert.equal(over20.decisions.length, 20);
  assert.equal(over20.incomplete, true);

  const over60 = await mcpGetDecisionsFor(
    { projectKey: 'D', accountId: 'acc-1' },
    fakes({ rows: many(70), issues: hidden(11, 70) }),
  );
  assert.deepEqual(over60.decisions, []);
  assert.equal(over60.incomplete, true);
});

test('check_against_decisions returns matching visible active decisions', async () => {
  const f = fakes({
    rows: [
      decision('10', { text: 'Store all data in PostgreSQL', reason: 'One database to run', labels: ['storage'] }),
      decision('11', { text: 'Use Redis for sessions', reason: 'Fast cache', components: ['auth'] }),
      decision('12', { text: 'Legacy rule', status: 'superseded', labels: ['storage'] }),
      decision('13', { text: 'Unrelated topic', reason: 'Nothing shared' }),
    ],
  });
  const result = await mcpCheckAgainstDecisions(
    {
      projectKey: 'D',
      accountId: 'acc-1',
      summary: 'Add MongoDB database',
      description: 'Use Redis for fast cache',
      labels: ['storage'],
      components: ['auth'],
    },
    f,
  );
  assert.deepEqual(f.browseCalls, [['acc-1', 'D']]);
  assert.deepEqual(result, {
    project: 'D',
    matches: [
      { decision: 'Use Redis for sessions', reason: 'Fast cache', issue: 'D-11', date: '2026-12-11' },
      { decision: 'Store all data in PostgreSQL', reason: 'One database to run', issue: 'D-10', date: '2026-12-10' },
    ],
  });
});

test('check_against_decisions upper-cases projectKey for permission and project lookup', async () => {
  const f = fakes({ rows: [] });
  const result = await mcpCheckAgainstDecisions({ projectKey: 'design', accountId: 'acc-1', summary: 'Plan work' }, f);
  assert.deepEqual(f.browseCalls, [['acc-1', 'DESIGN']]);
  assert.deepEqual(f.projectCalls, ['DESIGN']);
  assert.deepEqual(result, { project: 'D', matches: [] });
});

test('check_against_decisions refuses unauthorized caller and missing project without reading decisions', async () => {
  const unauth = fakes({ canBrowse: false });
  const r1 = await mcpCheckAgainstDecisions({ projectKey: 'SECRET', accountId: 'acc-1', summary: 'Plan' }, unauth);
  assert.equal(typeof r1.error, 'string');
  assert.deepEqual(unauth.read, []);

  const missing = fakes({ project: null });
  const r2 = await mcpCheckAgainstDecisions({ projectKey: 'MISSING', accountId: 'acc-1', summary: 'Plan' }, missing);
  assert.equal(typeof r2.error, 'string');
  assert.deepEqual(missing.read, []);
});

test('check_against_decisions refuses invalid accountId, projectKey, or summary without calling Jira', async () => {
  for (const accountId of [undefined, null, '', '   ', 42]) {
    const f = fakes();
    const result = await mcpCheckAgainstDecisions({ projectKey: 'D', accountId, summary: 'Plan' }, f);
    assert.equal(typeof result.error, 'string', String(accountId));
    assert.deepEqual(f.browseCalls, []);
    assert.deepEqual(f.read, []);
  }
  for (const projectKey of [undefined, '', 'a/b', '../x', 5]) {
    const f = fakes();
    const result = await mcpCheckAgainstDecisions({ projectKey, accountId: 'acc-1', summary: 'Plan' }, f);
    assert.equal(typeof result.error, 'string', String(projectKey));
    assert.deepEqual(f.browseCalls, []);
    assert.deepEqual(f.read, []);
  }
  for (const summary of [undefined, null, '', '   ', 42]) {
    const f = fakes();
    const result = await mcpCheckAgainstDecisions({ projectKey: 'D', accountId: 'acc-1', summary }, f);
    assert.equal(typeof result.error, 'string', String(summary));
    assert.deepEqual(f.browseCalls, []);
    assert.deepEqual(f.read, []);
  }
});

test('check_against_decisions refuses invalid description, labels, or components without calling Jira', async () => {
  for (const bad of [
    { description: 123 },
    { description: null },
    { labels: 'storage' },
    { labels: [1, 2] },
    { components: 'auth' },
    { components: [null] },
  ]) {
    const f = fakes();
    const result = await mcpCheckAgainstDecisions({ projectKey: 'D', accountId: 'acc-1', summary: 'Plan', ...bad }, f);
    assert.equal(typeof result.error, 'string', JSON.stringify(bad));
    assert.deepEqual(f.browseCalls, []);
    assert.deepEqual(f.read, []);
  }
});

test('check_against_decisions excludes hidden, secured, moved, restricted, and errored decisions', async () => {
  const f1 = fakes({
    rows: [
      decision('10', { labels: ['x'] }),
      decision('11', { labels: ['x'] }),
      decision('12', { labels: ['x'] }),
    ],
    issues: {
      11: null,
      12: source('p1', { security: { id: '1' } }),
    },
  });
  const r1 = await mcpCheckAgainstDecisions({ projectKey: 'D', accountId: 'acc-1', summary: 'Plan', labels: ['x'] }, f1);
  assert.deepEqual(r1.matches.map((m) => m.issue), ['D-10']);

  const f2 = fakes({
    rows: [
      decision('13', { labels: ['x'] }),
      decision('14', { labels: ['x'] }),
      decision('15', { labels: ['x'] }),
    ],
    issues: { 13: source('p2') },
    comments: {
      14: { visibility: { type: 'role', value: 'Admins' } },
      15: { jsdPublic: false },
    },
  });
  const r2 = await mcpCheckAgainstDecisions({ projectKey: 'D', accountId: 'acc-1', summary: 'Plan', labels: ['x'] }, f2);
  assert.deepEqual(r2.matches, []);

  // Errored getIssue should not crash the whole call
  const f3 = fakes({ rows: [decision('10', { labels: ['x'] })] });
  f3.jira.getIssue = async () => {
    throw new Error('boom');
  };
  const r3 = await mcpCheckAgainstDecisions({ projectKey: 'D', accountId: 'acc-1', summary: 'Plan', labels: ['x'] }, f3);
  assert.deepEqual(r3.matches, []);
});
