import { test } from 'node:test';
import assert from 'node:assert/strict';
import { captureComment } from '../src/domain/capture.js';
import { approveSuggestion, cueDecision, likelyReplaced, rejectSuggestion, replacement, visiblePending } from '../src/domain/suggest.js';
import { replaceDecision } from '../src/domain/supersede.js';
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
  assert.deepEqual((await projectOverview({ projectId: '10000' }, stores)).suggestions, [{ id: '555', issue: 'DESIGN-1', text: 'We decided to use REST', reason: '', date: '2026-12-17', replaces: null }]);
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

const active = (commentId, text, over = {}) => ({ commentId, issueId: '7', projectId: '10000', status: 'active', createdAt: '2026-12-10T10:00:00.000+0700', text, labels: [], components: [], ...over });
const REST = active('rest', 'Use REST, not GraphQL, for the public partner API');

test('a reversal that shares one key word with an active decision asks to replace it (R1.3)', () => {
  assert.deepEqual(likelyReplaced("Actually let's go with GraphQL", [REST]).map((d) => d.commentId), ['rest']);
});

test('unrelated, superseded, own and newer decisions are not offered, and the best match comes first', () => {
  const decisions = [
    REST,
    active('logs', 'Log every line as JSON'),
    active('old', 'Use GraphQL for the partner API', { status: 'superseded' }),
    active('self', "Actually let's go with GraphQL"),
    active('newer', 'GraphQL gateway for partners', { createdAt: '2026-12-20T10:00:00.000+0700' }),
    active('close', 'Use GraphQL for the public partner API instead', { createdAt: '2026-12-09T10:00:00.000+0700' }),
  ];
  // Equal overlap: the newest first.
  assert.deepEqual(likelyReplaced("Actually let's go with GraphQL", decisions, { exceptId: 'self' }).map((d) => d.commentId), ['newer', 'rest', 'close']);
  assert.deepEqual(likelyReplaced("Actually let's go with GraphQL", decisions, { exceptId: 'self', olderThan: '2026-12-15T00:00:00.000+0700' }).map((d) => d.commentId), ['rest', 'close']);
  // More shared words first.
  assert.deepEqual(likelyReplaced('Use GraphQL for the public partner API', decisions, { exceptId: 'self' }).map((d) => d.commentId)[0], 'rest');
  assert.deepEqual(likelyReplaced('Paint the logo blue', decisions), []);
});

test('a decision the reader cannot see is never named, the next one is (D-6)', async () => {
  const hidden = active('hidden', 'Use GraphQL for the partner API', { issueId: '8' });
  const jira = { getIssue: async (id) => (id === '8' ? null : { fields: { project: { id: '10000' } } }), getComment: async () => ({}) };
  assert.deepEqual(await replacement("Let's go with GraphQL", [hidden, REST], '10000', jira), { commentId: 'rest', text: REST.text });
  assert.equal(await replacement("Let's go with GraphQL", [hidden], '10000', jira), null);
});

const pair = (over = {}) => {
  const rows = new Map([['rest', REST], ['new', active('new', 'Use GraphQL', { issueId: '9', createdAt: '2026-12-22T10:00:00.000+0700' })]]);
  const calls = [];
  return {
    rows,
    calls,
    decisions: { get: async (id) => rows.get(id), set: async (id, value) => void rows.set(id, value) },
    user: { canComment: async (id) => (calls.push(id), over.can !== false) },
  };
};
const replace = (f, over = {}) => replaceDecision({ oldDecisionId: 'rest', newDecisionId: 'new', projectId: '10000', accountId: 'person', ...over }, f);

test('yes to Replaces X? marks X superseded by the new decision and keeps the new one active (D-9)', async () => {
  const f = pair();
  const replaced = await replace(f);
  assert.equal(replaced.status, 'superseded');
  assert.equal(replaced.supersededBy, 'new');
  assert.equal(f.rows.get('rest').status, 'superseded');
  assert.equal(f.rows.get('new').status, 'active');
  assert.deepEqual(f.calls.sort(), ['7', '9']);
});

test('replace needs a person who may comment on both issues, two active decisions of the project, and two different ids', async () => {
  const noRight = pair({ can: false });
  assert.equal(await replace(noRight), null);
  assert.equal(noRight.rows.get('rest').status, 'active');
  for (const over of [{ accountId: undefined }, { projectId: 'other' }, { oldDecisionId: 'new' }, { oldDecisionId: 'nope' }, { newDecisionId: 5 }]) {
    const f = pair();
    assert.equal(await replace(f, over), null, JSON.stringify(over));
    assert.equal(f.rows.get('rest').status, 'active');
  }
  const gone = pair();
  gone.rows.set('new', { ...gone.rows.get('new'), status: 'retired' });
  assert.equal(await replace(gone), null);
});

test('the panel asks Replaces X? for a pending suggestion and a decision made today, not for an old decision', async () => {
  const now = new Date().toISOString();
  const recent = active('recent', 'Use GraphQL for the partner API', { issueId: '10001', createdAt: now });
  const older = active('older', 'Use GraphQL', { issueId: '10001', createdAt: '2026-11-01T10:00:00.000+0700' });
  const stores = {
    decisions: { listForIssue: async () => [recent, older], listForProject: async () => [REST, recent, older], get: async () => undefined },
    conflicts: { listForIssue: async () => [] },
    dismissals: { get: async () => undefined, count: async () => 0 },
    suggestions: {
      get: async (id) => (id === 'sg' ? { commentId: 'sg', issueId: '10001', status: 'pending', text: "Actually let's go with GraphQL", issueKey: 'D-1' } : undefined),
      listForIssue: async () => [{ commentId: 'sg', status: 'pending' }],
    },
    jira: { getIssue: async () => ({ fields: { project: { id: '10000' } } }), getComment: async () => ({}) },
  };
  const data = await panelData({ issueId: '10001', projectId: '10000' }, stores);
  assert.equal(data.suggestions[0].replaces.commentId, 'recent');
  const byId = Object.fromEntries(data.decisions.map((d) => [d.commentId, d]));
  assert.equal(byId.recent.replaces.commentId, 'rest');
  assert.equal(byId.older.replaces, undefined);
});
