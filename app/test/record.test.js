import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recordDecision, recordDecisionByKey } from '../src/domain/record.js';

const issue = (fields = {}) => ({
  id: '10001',
  key: 'DESIGN-1',
  fields: { project: { id: '10000' }, labels: ['db'], components: [{ name: 'billing' }], ...fields },
});

const fakes = ({ on = issue(), canComment = true } = {}) => {
  const saved = new Map();
  return {
    saved,
    jira: { getIssue: async () => on },
    user: { canComment: async () => canComment },
    store: { get: async (id) => saved.get(id), set: async (id, value) => void saved.set(id, value) },
  };
};

test('stores the decision with the current person, the issue fields and status active', async () => {
  const f = fakes();
  const stored = await recordDecision(
    { issueId: '10001', accountId: 'user-1', text: 'Use PostgreSQL', reason: 'ACID transactions' },
    f,
  );
  assert.equal(f.saved.size, 1);
  assert.equal(stored.issueId, '10001');
  assert.equal(stored.issueKey, 'DESIGN-1');
  assert.equal(stored.projectId, '10000');
  assert.equal(stored.text, 'Use PostgreSQL');
  assert.equal(stored.reason, 'ACID transactions');
  assert.equal(stored.authorId, 'user-1');
  assert.deepEqual(stored.labels, ['db']);
  assert.deepEqual(stored.components, ['billing']);
  assert.equal(stored.status, 'active');
  assert.ok(stored.commentId);
  assert.ok(stored.createdAt);
  assert.deepEqual(f.saved.get(stored.commentId), stored);
});

test('refuses: no person, blank, not a string, too long', async () => {
  const cases = [
    { issueId: '10001', accountId: '', text: 'Use PostgreSQL' },
    { issueId: '10001', accountId: null, text: 'Use PostgreSQL' },
    { issueId: '10001', accountId: 'user-1', text: '   ' },
    { issueId: '10001', accountId: 'user-1', text: 123 },
    { issueId: '10001', accountId: 'user-1', text: 'x'.repeat(501) },
    { issueId: '10001', accountId: 'user-1', text: 'Use PostgreSQL', reason: 42 },
    { issueId: '10001', accountId: 'user-1', text: 'Use PostgreSQL', reason: 'y'.repeat(2001) },
  ];
  for (const input of cases) {
    const f = fakes();
    const res = await recordDecision(input, f);
    assert.equal(res, null);
    assert.equal(f.saved.size, 0);
  }
});

test('refuses a person who may not comment on the issue (D-21)', async () => {
  const f = fakes({ canComment: false });
  const res = await recordDecision({ issueId: '10001', accountId: 'user-1', text: 'Use PostgreSQL' }, f);
  assert.equal(res, null);
  assert.equal(f.saved.size, 0);
});

test('refuses a secured or unreadable issue', async () => {
  for (const f of [fakes({ on: issue({ security: { id: '1', name: 'Internal' } }) }), fakes({ on: null })]) {
    const res = await recordDecision({ issueId: '10001', accountId: 'user-1', text: 'Use PostgreSQL' }, f);
    assert.equal(res, null);
    assert.equal(f.saved.size, 0);
  }
});

test('the same words saved twice stay one decision', async () => {
  const f = fakes();
  const first = await recordDecision({ issueId: '10001', accountId: 'user-1', text: 'Use PostgreSQL', reason: '   ' }, f);
  assert.equal('reason' in first, false);
  const second = await recordDecision(
    { issueId: '10001', accountId: 'user-2', text: '  Use PostgreSQL  ', reason: 'Updated reason' },
    f,
  );
  assert.equal(f.saved.size, 1);
  assert.equal(second.commentId, first.commentId);
  assert.equal(second.authorId, 'user-1');
  assert.equal(second.createdAt, first.createdAt);
  assert.equal(second.reason, 'Updated reason');
});

test('the same words saved again after the decision was retired make a new active decision', async () => {
  const f = fakes();
  const first = await recordDecision({ issueId: '10001', accountId: 'user-1', text: 'Use PostgreSQL' }, f);
  f.saved.set(first.commentId, { ...first, status: 'retired' });
  const again = await recordDecision({ issueId: '10001', accountId: 'user-1', text: 'Use PostgreSQL' }, f);
  assert.notEqual(again.commentId, first.commentId);
  assert.equal(again.status, 'active');
  assert.equal(f.saved.get(first.commentId).status, 'retired');
});

test('recordDecisionByKey stores a rovo:-scoped active decision and returns summary', async () => {
  let lookedUp = null;
  const f = fakes();
  const jira = {
    getIssue: async (key) => {
      lookedUp = key;
      return issue();
    },
  };
  const res = await recordDecisionByKey(
    { issueKey: 'design-1', accountId: 'user-1', text: 'Use PostgreSQL', reason: 'ACID transactions' },
    { ...f, jira },
  );
  assert.equal(lookedUp, 'DESIGN-1');
  assert.equal(f.saved.size, 1);
  const [stored] = f.saved.values();
  assert.ok(stored.commentId.startsWith('rovo:10001:'));
  assert.equal(stored.status, 'active');
  assert.deepEqual(res, {
    decision: 'Use PostgreSQL',
    reason: 'ACID transactions',
    issue: 'DESIGN-1',
    status: 'active',
    date: stored.createdAt.slice(0, 10),
  });
});

test('recordDecisionByKey refuses missing or malformed issueKey without calling Jira', async () => {
  for (const issueKey of ['', null, undefined, 'DESIGN', '123-1', 'DESIGN-abc']) {
    let called = false;
    const f = fakes();
    const jira = {
      getIssue: async () => {
        called = true;
        return issue();
      },
    };
    const res = await recordDecisionByKey(
      { issueKey, accountId: 'user-1', text: 'Use PostgreSQL' },
      { ...f, jira },
    );
    assert.ok(res.error);
    assert.equal(called, false);
    assert.equal(f.saved.size, 0);
  }
});

test('recordDecisionByKey refuses invalid accountId, text, or reason without calling Jira', async () => {
  const cases = [
    { issueKey: 'DESIGN-1', accountId: '', text: 'Use PostgreSQL' },
    { issueKey: 'DESIGN-1', accountId: 'user-1', text: '   ' },
    { issueKey: 'DESIGN-1', accountId: 'user-1', text: 123 },
    { issueKey: 'DESIGN-1', accountId: 'user-1', text: 'x'.repeat(501) },
    { issueKey: 'DESIGN-1', accountId: 'user-1', text: 'Use PostgreSQL', reason: 42 },
    { issueKey: 'DESIGN-1', accountId: 'user-1', text: 'Use PostgreSQL', reason: 'y'.repeat(2001) },
  ];
  for (const input of cases) {
    let called = false;
    const f = fakes();
    const jira = {
      getIssue: async () => {
        called = true;
        return issue();
      },
    };
    const res = await recordDecisionByKey(input, { ...f, jira });
    assert.ok(res.error);
    assert.equal(called, false);
    assert.equal(f.saved.size, 0);
  }
});

test('recordDecisionByKey refuses secured or unreadable issue (D-6)', async () => {
  for (const on of [issue({ security: { id: '1', name: 'Internal' } }), null]) {
    const f = fakes({ on });
    const res = await recordDecisionByKey(
      { issueKey: 'DESIGN-1', accountId: 'user-1', text: 'Use PostgreSQL' },
      f,
    );
    assert.ok(res.error);
    assert.equal(f.saved.size, 0);
  }
});

test('recordDecisionByKey refuses caller without ADD_COMMENTS permission (D-21)', async () => {
  const f = fakes({ canComment: false });
  const res = await recordDecisionByKey(
    { issueKey: 'DESIGN-1', accountId: 'user-1', text: 'Use PostgreSQL' },
    f,
  );
  assert.ok(res.error);
  assert.equal(f.saved.size, 0);
});
