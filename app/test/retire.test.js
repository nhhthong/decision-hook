import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findCandidates } from '../src/domain/candidates.js';
import { retireDecision } from '../src/domain/retire.js';

const stored = (over = {}) => ({
  commentId: '555',
  issueId: '10001',
  projectId: '10000',
  text: 'Use MySQL',
  createdAt: '2026-12-17T10:00:00.000Z',
  updatedAt: '2026-12-17T10:00:00.000Z',
  labels: ['db'],
  components: [],
  status: 'active',
  ...over,
});

const fakes = ({ canComment = true, initial = [stored()] } = {}) => {
  const saved = new Map(initial.map((d) => [d.commentId, d]));
  const asked = [];
  return {
    saved,
    asked,
    decisions: { get: async (id) => saved.get(id), set: async (id, value) => void saved.set(id, value) },
    user: { canComment: async (issueId) => (asked.push(issueId), canComment) },
  };
};
const retire = (f, over = {}) => retireDecision({ decisionId: '555', projectId: '10000', accountId: 'user-2', ...over }, f);

test('an active decision becomes retired with a new updatedAt, and nothing else changes', async () => {
  const f = fakes();
  const result = await retire(f);
  assert.equal(result.status, 'retired');
  assert.notEqual(result.updatedAt, '2026-12-17T10:00:00.000Z');
  assert.deepEqual({ ...result, status: 'active', updatedAt: undefined }, { ...stored(), updatedAt: undefined });
  assert.deepEqual(f.saved.get('555'), result);
});

test('only an active decision of this project is retired', async () => {
  for (const [over, input] of [
    [{ status: 'superseded', supersededBy: '9' }, {}],
    [{ projectId: 'other' }, {}],
    [{}, { decisionId: 'gone' }],
    [{}, { decisionId: 5 }],
    [{}, { accountId: undefined }],
  ]) {
    const f = fakes({ initial: [stored(over)] });
    const before = structuredClone([...f.saved]);
    assert.equal(await retire(f, input), null, JSON.stringify([over, input]));
    assert.deepEqual([...f.saved], before);
  }
});

test('a person who may not comment on the issue of the decision cannot retire it', async () => {
  const f = fakes({ canComment: false });
  assert.equal(await retire(f), null);
  assert.deepEqual(f.asked, ['10001']);
  assert.equal(f.saved.get('555').status, 'active');
});

test('retiring a retired decision changes nothing', async () => {
  const f = fakes();
  const first = await retire(f);
  const again = await retire(f);
  assert.deepEqual(again, first);
  assert.equal(f.saved.get('555').updatedAt, first.updatedAt);
});

test('a retired decision is not a candidate for a conflict', () => {
  const issue = { id: '2', labels: ['db'], components: [], text: 'Add a database' };
  assert.equal(findCandidates(issue, [stored()]).length, 1);
  assert.deepEqual(findCandidates(issue, [stored({ status: 'retired' })]), []);
});

test('a supersede that lands while the permission is checked is not overwritten', async () => {
  const f = fakes();
  const user = {
    canComment: async () => {
      f.saved.set('555', stored({ status: 'superseded', supersededBy: 'form:new' }));
      return true;
    },
  };
  assert.equal(await retire({ decisions: f.decisions, user }), null);
  assert.equal(f.saved.get('555').status, 'superseded');
  assert.equal(f.saved.get('555').supersededBy, 'form:new');
});
