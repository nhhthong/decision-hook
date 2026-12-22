import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findCandidates } from '../src/domain/candidates.js';
import { panelData } from '../src/domain/panel.js';
import { supersedeDecision } from '../src/domain/supersede.js';

const issue = (fields = {}) => ({
  id: '10001',
  key: 'DESIGN-1',
  fields: { project: { id: '10000' }, labels: ['db'], components: [{ name: 'billing' }], ...fields },
});

const oldDecision = (over = {}) => ({
  commentId: '555',
  issueId: '10001',
  issueKey: 'DESIGN-1',
  projectId: '10000',
  text: 'Use MySQL',
  authorId: 'author-1',
  createdAt: '2026-12-17T10:00:00.000Z',
  updatedAt: '2026-12-17T10:00:00.000Z',
  labels: ['db'],
  components: ['billing'],
  status: 'active',
  ...over,
});

const fakes = ({ on = issue(), canComment = true, initial = [oldDecision()] } = {}) => {
  const saved = new Map(initial.map((d) => [d.commentId, d]));
  return {
    saved,
    jira: { getIssue: async () => on },
    user: { canComment: async () => canComment },
    decisions: {
      get: async (id) => saved.get(id),
      set: async (id, value) => void saved.set(id, value),
    },
  };
};

test('replaces an active decision: old becomes superseded with supersededBy, new is active', async () => {
  const f = fakes();
  const result = await supersedeDecision(
    {
      issueId: '10001',
      projectId: '10000',
      accountId: 'user-2',
      oldDecisionId: '555',
      text: 'Use PostgreSQL',
      reason: 'Better JSONB support',
    },
    f,
  );
  assert.ok(result);
  assert.equal(result.replaced.status, 'superseded');
  assert.equal(result.replaced.supersededBy, result.created.commentId);
  assert.equal(result.created.status, 'active');
  assert.equal(result.created.text, 'Use PostgreSQL');
  assert.equal(result.created.reason, 'Better JSONB support');
  assert.equal(result.created.authorId, 'user-2');
  assert.equal(f.saved.get('555').status, 'superseded');
  assert.equal(f.saved.get('555').supersededBy, result.created.commentId);
  assert.equal(f.saved.get(result.created.commentId).status, 'active');
});

test('refuses: no person, missing, already superseded, other project, or same text', async () => {
  const cases = [
    { input: { accountId: '' }, setup: {} },
    { input: { oldDecisionId: 'missing' }, setup: {} },
    { input: { oldDecisionId: null }, setup: {} },
    { input: {}, setup: { initial: [oldDecision({ status: 'superseded' })] } },
    { input: { projectId: 'other-project' }, setup: {} },
    { input: { text: '  Use MySQL  ' }, setup: {} },
  ];
  for (const { input, setup } of cases) {
    const f = fakes(setup);
    const res = await supersedeDecision(
      {
        issueId: '10001',
        projectId: '10000',
        accountId: 'user-2',
        oldDecisionId: '555',
        text: 'Use PostgreSQL',
        ...input,
      },
      f,
    );
    assert.equal(res, null);
    assert.equal(f.saved.size, setup.initial?.length ?? 1);
  }
});

test('refuses a person who may not comment or a secured/unreadable issue', async () => {
  for (const f of [
    fakes({ canComment: false }),
    fakes({ on: issue({ security: { id: '1', name: 'Internal' } }) }),
    fakes({ on: null }),
  ]) {
    const res = await supersedeDecision(
      { issueId: '10001', projectId: '10000', accountId: 'user-2', oldDecisionId: '555', text: 'Use PostgreSQL' },
      f,
    );
    assert.equal(res, null);
    assert.equal(f.saved.get('555').status, 'active');
  }
});

test('a superseded decision raises no warning in panelData and findCandidates', async () => {
  const f = fakes();
  const { replaced, created } = await supersedeDecision(
    { issueId: '10001', projectId: '10000', accountId: 'user-2', oldDecisionId: '555', text: 'Use PostgreSQL' },
    f,
  );
  const candidates = findCandidates(
    { id: '10002', text: 'billing db migration', labels: ['db'], components: ['billing'] },
    [...f.saved.values()],
  );
  assert.deepEqual(candidates.map((d) => d.commentId), [created.commentId]);

  const panel = await panelData(
    { issueId: '10002', projectId: '10000' },
    {
      decisions: {
        get: f.decisions.get,
        listForIssue: async () => [],
      },
      conflicts: {
        listForIssue: async () => [{ issueId: '10002', decisionId: replaced.commentId }],
      },
      suggestions: { listForIssue: async () => [], listForProject: async () => [] },
      dismissals: { get: async () => null },
      jira: f.jira,
    },
  );
  assert.deepEqual(panel.conflicts, []);
});

test('superseding back to an earlier text keeps old history and creates a new active decision', async () => {
  const f = fakes({ initial: [oldDecision({ commentId: 'form:10001:orig' })] });
  const second = await supersedeDecision(
    { issueId: '10001', projectId: '10000', accountId: 'user-2', oldDecisionId: 'form:10001:orig', text: 'Use PostgreSQL' },
    f,
  );
  const third = await supersedeDecision(
    { issueId: '10001', projectId: '10000', accountId: 'user-3', oldDecisionId: second.created.commentId, text: 'Use MySQL' },
    f,
  );
  assert.equal(f.saved.get('form:10001:orig').status, 'superseded');
  assert.equal(f.saved.get('form:10001:orig').supersededBy, second.created.commentId);
  assert.equal(f.saved.get(second.created.commentId).status, 'superseded');
  assert.equal(f.saved.get(second.created.commentId).supersededBy, third.created.commentId);
  assert.equal(third.created.status, 'active');
  assert.notEqual(third.created.commentId, 'form:10001:orig');
});

test('rolls back old decision to active if writing the new decision fails', async () => {
  const f = fakes();
  let writes = 0;
  f.decisions.set = async (id, value) => {
    writes += 1;
    if (writes === 2) throw new Error('KVS write failed');
    f.saved.set(id, value);
  };
  await assert.rejects(
    supersedeDecision(
      { issueId: '10001', projectId: '10000', accountId: 'user-2', oldDecisionId: '555', text: 'Use PostgreSQL' },
      f,
    ),
    /KVS write failed/,
  );
  assert.equal(f.saved.size, 1);
  assert.equal(f.saved.get('555').status, 'active');
});

test('does not create the new decision when the old one was changed after this call began', async () => {
  const f = fakes({ initial: [oldDecision({ updatedAt: '2999-01-01T00:00:00.000Z' })] });
  const result = await supersedeDecision(
    { issueId: '10001', projectId: '10000', accountId: 'user-2', oldDecisionId: '555', text: 'Use Postgres' },
    f,
  );
  assert.equal(result, null);
  assert.equal(f.saved.size, 1);
  assert.equal(f.saved.get('555').status, 'active');
});
