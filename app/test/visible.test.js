import { test } from 'node:test';
import assert from 'node:assert/strict';
import { markCommentDeleted } from '../src/domain/capture.js';
import { listDecisions } from '../src/domain/list.js';
import { panelData } from '../src/domain/panel.js';
import { sourceVisible } from '../src/domain/visible.js';

const issue = { id: 'i1', fields: { project: { id: 'p1' } } };
const commentDecision = (over = {}) => ({
  commentId: 'c1',
  issueId: 'i1',
  issueKey: 'DESIGN-1',
  projectId: 'p1',
  text: 'Secret decision',
  status: 'active',
  createdAt: '2026-12-17T10:00:00.000Z',
  authorId: 'u1',
  ...over,
});

test('hides a decision whose comment is no longer readable in sourceVisible, panelData, and listDecisions', async () => {
  const restricted = commentDecision();
  const jira = {
    getProject: async () => ({ id: 'p1', key: 'DESIGN' }),
    getIssue: async () => issue,
    getComment: async () => null,
  };
  assert.equal(await sourceVisible(restricted, 'p1', jira), false);

  const panel = await panelData(
    { issueId: 'i1', projectId: 'p1' },
    {
      decisions: { listForIssue: async () => [restricted], get: async () => restricted },
      conflicts: { listForIssue: async () => [{ issueId: 'i2', decisionId: 'c1' }] },
      suggestions: { listForIssue: async () => [], listForProject: async () => [] },
      dismissals: { get: async () => null },
      jira,
    },
  );
  assert.deepEqual(panel, { decisions: [], conflicts: [], suggestions: [] });

  const listed = await listDecisions(
    { projectKey: 'DESIGN' },
    { decisions: { listForProject: async () => [restricted] }, jira },
  );
  assert.deepEqual(listed.decisions, []);
});

test('hides a decision whose comment has visibility or jsdPublic false', async () => {
  for (const comment of [{ visibility: { type: 'role', value: 'Admins' } }, { jsdPublic: false }]) {
    const jira = { getIssue: async () => issue, getComment: async () => comment };
    assert.equal(await sourceVisible(commentDecision(), 'p1', jira), false);
  }
});

test('keeps a decision whose comment was deleted (D-5) and keeps form-recorded decisions', async () => {
  const jira = { getIssue: async () => issue, getComment: async () => null };
  assert.equal(await sourceVisible(commentDecision({ commentDeleted: true }), 'p1', jira), true);
  assert.equal(await sourceVisible(commentDecision({ commentId: 'form:i1:abc' }), 'p1', jira), true);
  assert.equal(await sourceVisible(commentDecision({ commentId: 'mcp:i1:abc' }), 'p1', jira), true);
  assert.equal(await sourceVisible(commentDecision({ commentId: 'rovo:i1:abc' }), 'p1', jira), true);
});

test('markCommentDeleted marks existing decision commentDeleted: true and ignores missing', async () => {
  const saved = new Map([['c1', commentDecision()]]);
  const store = { get: async (id) => saved.get(id), set: async (id, v) => void saved.set(id, v) };
  await markCommentDeleted({ comment: { id: 'c1' } }, { store });
  await markCommentDeleted({ comment: { id: 'missing' } }, { store });
  await markCommentDeleted({}, { store });
  assert.equal(saved.get('c1').commentDeleted, true);
  assert.equal(saved.size, 1);
});

test('panelData isolates getComment errors and sourceVisible handles non-string commentId', async () => {
  const d1 = commentDecision({ commentId: 'c1' });
  const d2 = commentDecision({ commentId: 'form:i1:ok' });
  const jira = {
    getIssue: async () => issue,
    getComment: async () => {
      throw new Error('Jira answered 429');
    },
  };
  const panel = await panelData(
    { issueId: 'i1', projectId: 'p1' },
    {
      decisions: { listForIssue: async () => [d1, d2], get: async () => d1 },
      conflicts: { listForIssue: async () => [{ issueId: 'i2', decisionId: 'c1' }] },
      suggestions: { listForIssue: async () => [], listForProject: async () => [] },
      dismissals: { get: async () => null, count: async () => 0 },
      jira,
    },
  );
  assert.deepEqual(panel, { decisions: [d2], conflicts: [], suggestions: [] });
  assert.equal(await sourceVisible({ issueId: 'i1', commentId: 123 }, 'p1', { ...jira, getComment: async () => null }), false);
});
