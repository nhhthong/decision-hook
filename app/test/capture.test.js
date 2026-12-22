import { test } from 'node:test';
import assert from 'node:assert/strict';
import { captureComment } from '../src/domain/capture.js';

const body = (line) => ({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: line }] }] });
const comment = (over = {}) => ({
  body: body('Decision: Use PostgreSQL'),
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
const event = (over = {}) => ({ selfGenerated: false, issue: { id: '10001' }, comment: { id: '555' }, ...over });

const fakes = ({ found = comment(), on = issue() } = {}) => {
  const saved = new Map();
  return {
    saved,
    jira: { getComment: async () => found, getIssue: async () => on },
    store: { get: async (id) => saved.get(id), set: async (id, value) => void saved.set(id, value) },
  };
};

test('a Decision: comment is stored as an active decision of the issue project', async () => {
  const f = fakes();
  await captureComment(event(), f);
  assert.deepEqual([...f.saved.entries()], [['555', {
    commentId: '555',
    issueId: '10001',
    issueKey: 'DESIGN-1',
    projectId: '10000',
    text: 'Use PostgreSQL',
    authorId: 'author-1',
    createdAt: '2026-12-17T10:00:00.000+0700',
    updatedAt: '2026-12-17T10:00:00.000+0700',
    labels: ['db'],
    components: ['billing'],
    status: 'active',
  }]]);
});

test('a restricted comment stores nothing', async () => {
  const f = fakes({ found: comment({ visibility: { type: 'role', value: 'Administrators' } }) });
  await captureComment(event(), f);
  assert.equal(f.saved.size, 0);
});

test('an issue with a security level stores nothing', async () => {
  const f = fakes({ on: issue({ security: { id: '1', name: 'Internal' } }) });
  await captureComment(event(), f);
  assert.equal(f.saved.size, 0);
});

test('a comment or issue the app cannot read stores nothing', async () => {
  for (const f of [fakes({ found: null }), fakes({ on: null })]) {
    await captureComment(event(), f);
    assert.equal(f.saved.size, 0);
  }
});

test('an edit updates the same decision and keeps decider, date and status', async () => {
  const f = fakes();
  await captureComment(event(), f);
  f.saved.set('555', { ...f.saved.get('555'), status: 'superseded' });
  f.jira.getComment = async () => comment({ body: body('Decision: Use MySQL'), author: { accountId: 'editor' }, created: 'later' });
  await captureComment(event(), f);
  assert.equal(f.saved.size, 1);
  const { text, authorId, createdAt, status } = f.saved.get('555');
  assert.deepEqual({ text, authorId, createdAt, status }, {
    text: 'Use MySQL',
    authorId: 'author-1',
    createdAt: '2026-12-17T10:00:00.000+0700',
    status: 'superseded',
  });
});

test('an edit that removes the prefix keeps the decision', async () => {
  const f = fakes();
  await captureComment(event(), f);
  f.jira.getComment = async () => comment({ body: body('never mind') });
  await captureComment(event(), f);
  assert.equal(f.saved.get('555').text, 'Use PostgreSQL');
});

test('an event the app caused does nothing', async () => {
  const f = fakes();
  await captureComment(event({ selfGenerated: true }), f);
  assert.equal(f.saved.size, 0);
});

// The entity store refuses an empty string (EMPTY_PROPERTY_VALUE on the dev site).
test('a one-line decision is stored without a reason attribute', async () => {
  const f = fakes();
  await captureComment(event(), f);
  assert.equal('reason' in f.saved.get('555'), false);
});

test('a slow run holding an older comment does not overwrite a newer edit', async () => {
  const f = fakes({ found: comment({ body: body('Decision: Use MySQL'), updated: '2026-12-17T10:05:00.000+0700' }) });
  await captureComment(event(), f);
  f.jira.getComment = async () => comment();
  await captureComment(event(), f);
  assert.equal(f.saved.get('555').text, 'Use MySQL');
});

test('an internal service-desk note stores nothing', async () => {
  const f = fakes({ found: comment({ jsdPublic: false }) });
  await captureComment(event(), f);
  assert.equal(f.saved.size, 0);
});

test('a comment on a Done ticket is still captured as a decision', async () => {
  const f = fakes({ on: issue({ status: { statusCategory: { key: 'done' } } }) });
  await captureComment(event(), f);
  assert.equal(f.saved.get('555').status, 'active');
});
