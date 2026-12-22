import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dismissConflict } from '../src/domain/dismiss.js';

const fakes = () => {
  const rows = new Map([['d1', { decisionId: 'd1' }], ['d2', { decisionId: 'd2' }]]);
  const added = [];
  const counted = [];
  const stored = { d1: { projectId: 'p1' }, d2: { projectId: 'p1' }, other: { projectId: 'p2' } };
  return {
    rows,
    added,
    counted,
    decisions: { get: async (id) => stored[id] },
    conflicts: { remove: async (issueId, decisionId) => void rows.delete(decisionId) },
    // As the real store: a second click on the same ticket and decision makes no new row.
    dismissals: {
      add: async (record) => !added.some((r) => r.issueId === record.issueId && r.decisionId === record.decisionId) && !!added.push(record),
      countUp: async (decisionId) => void counted.push(decisionId),
    },
  };
};
const click = (over = {}) => ({ issueId: '2', projectId: 'p1', decisionId: 'd1', accountId: 'person', ...over });

test('Not a conflict stores who and when and removes only that conflict', async () => {
  const f = fakes();
  await dismissConflict(click(), f);
  const [{ dismissedAt, ...record }] = f.added;
  assert.deepEqual(record, { issueId: '2', decisionId: 'd1', dismissedBy: 'person' });
  assert.ok(dismissedAt);
  assert.deepEqual([...f.rows.keys()], ['d2']);
});

test('a click on a conflict the issue has just stopped having is still kept', async () => {
  const f = fakes();
  f.rows.clear();
  await dismissConflict(click(), f);
  assert.equal(f.added.length, 1);
});

test('nothing is stored without a person, or for a decision that is not of this project', async () => {
  for (const over of [{ accountId: undefined }, { decisionId: undefined }, { decisionId: 5 }, { decisionId: 'other' }, { decisionId: 'gone' }]) {
    const f = fakes();
    await dismissConflict(click(over), f);
    assert.equal(f.added.length, 0, JSON.stringify(over));
    assert.equal(f.rows.size, 2);
  }
});

test('a decision is counted once per ticket that dismisses it', async () => {
  const f = fakes();
  await dismissConflict(click(), f);
  await dismissConflict(click({ accountId: 'other person' }), f);
  await dismissConflict(click({ issueId: '3' }), f);
  await dismissConflict(click({ decisionId: 'd2' }), f);
  assert.deepEqual(f.counted, ['d1', 'd1', 'd2']);
});
