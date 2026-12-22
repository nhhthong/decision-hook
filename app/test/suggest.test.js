import { test } from 'node:test';
import assert from 'node:assert/strict';
import { captureComment } from '../src/domain/capture.js';
import { approveSuggestion, cueDecision, rejectSuggestion, visiblePending } from '../src/domain/suggest.js';
import { panelData } from '../src/domain/panel.js';
import { projectOverview } from '../src/domain/overview.js';

const body = (line) => ({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: line }] }] });
const comment = (line, over = {}) => ({
  id: '555',
  body: body(line),
  author: { accountId: 'author-1' },
  created: '2026-12-17T10:00:00.000+0700',
  updated: '2026-12-17T10:00:00.000+0700',
  ...over,
});
const issue = (fields = {}) => ({
  id: '10001',
  key: 'DESIGN-1',
  fields: { project: { id: '10000' }, labels: ['db'], components: [{ name: 'billing' }], ...fields },
});
const event = { selfGenerated: false, issue: { id: '10001' }, comment: { id: '555' } };

const fakes = ({ found = comment('We decided to use REST'), on = issue(), canComment = true } = {}) => {
  const decisions = new Map();
  const rows = new Map();
  const state = { found, on, canComment };
  return {
    state,
    decisions,
    rows,
    jira: { getComment: async () => state.found, getIssue: async () => state.on },
    user: { canComment: async () => state.canComment },
    store: { get: async (id) => decisions.get(id), set: async (id, value) => void decisions.set(id, value) },
    suggestions: {
      get: async (id) => rows.get(id),
      add: async (row) => !rows.has(row.commentId) && !!rows.set(row.commentId, row),
      set: async (row) => void rows.set(row.commentId, row),
      remove: async (id) => void rows.delete(id),
      listForIssue: async (issueId) => [...rows.values()].filter((r) => r.issueId === issueId),
      listForProject: async (projectId) => [...rows.values()].filter((r) => r.projectId === projectId),
    },
  };
};
const capture = (f, ev = event) => captureComment(ev, { jira: f.jira, store: f.store, suggestions: f.suggestions });
const approve = (f, over = {}) =>
  approveSuggestion({ suggestionId: '555', projectId: '10000', accountId: 'person', ...over }, { suggestions: f.suggestions, decisions: f.store, jira: f.jira, user: f.user });

test('English decision cues are found, and chat, questions and quotes are not', () => {
  const yes = ['We decided to use REST', 'We agreed to use URL versioning', 'Agreed to use server-side encryption', "Let's go with email only", 'Lets stick with Postgres', "We'll go with Valkey", 'The decision is to wait', 'i decided on the second option'];
  const no = ['LGTM', 'Agreed, will do.', "Let's discuss on Monday", 'Have we decided to use REST?', 'Thanks all, see you there.', 'Can you share the list?', ''];
  for (const line of yes) assert.ok(cueDecision(body(line)), line);
  for (const line of no) assert.equal(cueDecision(body(line)), null, line);
  const quote = { type: 'doc', content: [{ type: 'blockquote', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'We decided to use REST' }] }] }] };
  assert.equal(cueDecision(quote), null);
});

test('only the first line of the comment is the suggestion, cut to 300 characters', () => {
  assert.equal(cueDecision(body(`We decided to ${'x'.repeat(400)}`)).length, 300);
  const two = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'We decided to use REST\nbecause partners cache it' }] }] };
  assert.equal(cueDecision(two), 'We decided to use REST');
});

test('a comment with a cue makes one pending suggestion, and a second event for it makes no second', async () => {
  const f = fakes();
  await capture(f);
  await capture(f);
  assert.deepEqual([...f.rows.values()], [{
    commentId: '555',
    issueId: '10001',
    issueKey: 'DESIGN-1',
    projectId: '10000',
    text: 'We decided to use REST',
    authorId: 'author-1',
    createdAt: '2026-12-17T10:00:00.000+0700',
    status: 'pending',
  }]);
  assert.equal(f.decisions.size, 0);
});

test('a comment without a cue, a restricted comment, an internal note and a secured issue make no suggestion (D-6)', async () => {
  for (const f of [
    fakes({ found: comment('LGTM') }),
    fakes({ found: comment('We decided to use REST', { visibility: { type: 'role', value: 'Developers' } }) }),
    fakes({ found: comment('We decided to use REST', { jsdPublic: false }) }),
    fakes({ on: issue({ security: { id: '9' } }) }),
  ]) {
    await capture(f);
    assert.equal(f.rows.size, 0);
  }
});

test('a comment that already holds a decision gets no suggestion', async () => {
  const f = fakes({ found: comment('We decided to use REST') });
  f.decisions.set('555', { commentId: '555', status: 'active' });
  await capture(f);
  assert.equal(f.rows.size, 0);
});

test('a comment edited into Decision: becomes a decision and its open suggestion goes', async () => {
  const f = fakes();
  await capture(f);
  f.state.found = comment('Decision: Use REST', { updated: '2026-12-17T11:00:00.000+0700' });
  await capture(f);
  assert.equal(f.rows.size, 0);
  assert.equal(f.decisions.get('555').text, 'Use REST');
});

test('without a suggestion store a comment with a cue is ignored', async () => {
  const f = fakes();
  await captureComment(event, { jira: f.jira, store: f.store });
  assert.equal(f.rows.size, 0);
  assert.equal(f.decisions.size, 0);
});

test('approve saves the decision with the labels of the issue and removes the suggestion', async () => {
  const f = fakes();
  await capture(f);
  const decision = await approve(f);
  assert.equal(decision, f.decisions.get('555'));
  assert.deepEqual(
    { ...decision, updatedAt: undefined },
    {
      commentId: '555',
      issueId: '10001',
      issueKey: 'DESIGN-1',
      projectId: '10000',
      text: 'We decided to use REST',
      authorId: 'author-1',
      createdAt: '2026-12-17T10:00:00.000+0700',
      updatedAt: undefined,
      labels: ['db'],
      components: ['billing'],
      status: 'active',
    },
  );
  assert.ok(decision.updatedAt);
  assert.equal(f.rows.size, 0);
});

test('approve twice, or a decision already stored for the comment, keeps one decision', async () => {
  const f = fakes();
  await capture(f);
  f.decisions.set('555', { commentId: '555', text: 'Use REST', status: 'active' });
  const decision = await approve(f);
  assert.equal(decision.text, 'Use REST');
  assert.equal(f.rows.size, 0);
  assert.equal(await approve(f), null);
});

test('approve and reject need a person who may comment, a pending suggestion and the project of the suggestion (D-21, D-3)', async () => {
  const f = fakes();
  await capture(f);
  f.state.canComment = false;
  assert.equal(await approve(f), null);
  assert.equal(await rejectSuggestion({ suggestionId: '555', projectId: '10000', accountId: 'person' }, f), null);
  f.state.canComment = true;
  for (const over of [{ projectId: 'other' }, { accountId: undefined }, { suggestionId: 555 }, { suggestionId: 'nope' }, { suggestionId: '__proto__' }]) {
    assert.equal(await approve(f, over), null, JSON.stringify(over));
  }
  assert.equal(f.decisions.size, 0);
  assert.equal(f.rows.get('555').status, 'pending');
});

test('approve stores nothing when the comment was restricted or deleted, or the issue secured or moved, since the suggestion (D-6)', async () => {
  for (const change of [
    (s) => (s.found = comment('x', { visibility: { type: 'role', value: 'Developers' } })),
    (s) => (s.found = null),
    (s) => (s.on = issue({ security: { id: '9' } })),
    (s) => (s.on = issue({ project: { id: 'other' } })),
    (s) => (s.on = null),
  ]) {
    const f = fakes();
    await capture(f);
    change(f.state);
    assert.equal(await approve(f), null);
    assert.equal(f.decisions.size, 0);
    assert.equal(f.rows.get('555').status, 'pending');
  }
});

test('reject keeps a marked row, so the comment is not suggested again, and it no longer shows', async () => {
  const f = fakes();
  await capture(f);
  assert.equal(await rejectSuggestion({ suggestionId: '555', projectId: '10000', accountId: 'person' }, f), true);
  assert.equal(f.rows.get('555').status, 'rejected');
  await capture(f);
  assert.equal(f.rows.get('555').status, 'rejected');
  assert.equal(await approve(f), null);
  assert.deepEqual(await visiblePending([...f.rows.values()], '10000', f), []);
});

test('the panel and the project page list pending suggestions the reader may still see', async () => {
  const f = fakes();
  await capture(f);
  const stores = {
    decisions: { listForIssue: async () => [], listForProject: async () => [], get: async () => undefined },
    conflicts: { listForIssue: async () => [], listForProject: async () => [] },
    dismissals: { get: async () => undefined, count: async () => 0 },
    suggestions: f.suggestions,
    jira: f.jira,
  };
  assert.equal((await panelData({ issueId: '10001', projectId: '10000' }, stores)).suggestions.length, 1);
  assert.deepEqual((await projectOverview({ projectId: '10000' }, stores)).suggestions, [{ id: '555', issue: 'DESIGN-1', text: 'We decided to use REST', reason: '', date: '2026-12-17' }]);
  f.state.found = comment('x', { visibility: { type: 'role', value: 'Developers' } });
  assert.deepEqual((await panelData({ issueId: '10001', projectId: '10000' }, stores)).suggestions, []);
  assert.deepEqual((await projectOverview({ projectId: '10000' }, stores)).suggestions, []);
});

test('a row the index still lists after approve or reject is not shown again', async () => {
  const f = fakes();
  await capture(f);
  const listed = [...f.rows.values()];
  await approve(f);
  assert.deepEqual(await visiblePending(listed, '10000', f), []);
  const g = fakes();
  await capture(g);
  const stale = [...g.rows.values()];
  await rejectSuggestion({ suggestionId: '555', projectId: '10000', accountId: 'person' }, g);
  assert.deepEqual(await visiblePending(stale, '10000', g), []);
});

test('approve of an agent suggestion needs no comment, keeps the reason and the agent caller as author (R5.3)', async () => {
  const f = fakes();
  f.suggestions.add({
    commentId: 'mcp:10001:abc',
    issueId: '10001',
    issueKey: 'DESIGN-1',
    projectId: '10000',
    text: 'Use PostgreSQL',
    reason: 'ACID',
    authorId: 'agent-caller',
    createdAt: '2026-12-22T10:00:00.000Z',
    status: 'pending',
  });
  f.state.found = null;
  const decision = await approve(f, { suggestionId: 'mcp:10001:abc' });
  assert.equal(decision.commentId, 'mcp:10001:abc');
  assert.equal(decision.reason, 'ACID');
  assert.equal(decision.authorId, 'agent-caller');
  assert.equal(f.rows.size, 0);
});
