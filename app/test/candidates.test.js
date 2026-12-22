import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findCandidates } from '../src/domain/candidates.js';

const issue = (over = {}) => ({ id: '2', labels: [], components: [], text: 'Unrelated words', ...over });
const decision = (over = {}) => ({
  commentId: 'd1', issueId: '1', status: 'active', createdAt: '2026-12-17T10:00:00.000+0700',
  text: 'Store all data in PostgreSQL', reason: 'One database to run', labels: [], components: [], ...over,
});
const ids = (list) => list.map((d) => d.commentId);

test('a shared label or component makes a candidate', () => {
  assert.deepEqual(ids(findCandidates(issue({ labels: ['storage'] }), [decision({ labels: ['storage'] })])), ['d1']);
  assert.deepEqual(ids(findCandidates(issue({ components: ['billing'] }), [decision({ components: ['billing'] })])), ['d1']);
});

test('two shared keywords make a candidate, one does not', () => {
  assert.deepEqual(ids(findCandidates(issue({ text: 'Add MongoDB as a second database for data' }), [decision()])), ['d1']);
  assert.deepEqual(ids(findCandidates(issue({ text: 'Export data as CSV' }), [decision()])), []);
});

test('common words and word endings do not decide the match', () => {
  assert.deepEqual(ids(findCandidates(issue({ text: 'This should be for all of the users' }), [decision({ text: 'This should be for all of the admins', reason: undefined })])), []);
  assert.deepEqual(ids(findCandidates(issue({ text: 'New databases for exports' }), [decision({ text: 'Keep one database', reason: 'No export' })])), ['d1']);
});

test('the issue own decision and superseded decisions are never candidates', () => {
  const decisions = [decision({ labels: ['x'], issueId: '2' }), decision({ labels: ['x'], commentId: 'd2', status: 'superseded' })];
  assert.deepEqual(findCandidates(issue({ labels: ['x'] }), decisions), []);
});

test('shared labels and components come before keywords, then the newest', () => {
  const decisions = [
    decision({ commentId: 'words' }),
    decision({ commentId: 'old', labels: ['x'], createdAt: '2026-12-01T10:00:00.000+0700' }),
    decision({ commentId: 'new', labels: ['x'], createdAt: '2026-12-10T10:00:00.000+0700' }),
    decision({ commentId: 'two-tags', labels: ['x'], components: ['c'], createdAt: '2026-11-01T10:00:00.000+0700' }),
  ];
  const found = findCandidates(issue({ labels: ['x'], components: ['c'], text: 'database data' }), decisions);
  assert.deepEqual(ids(found), ['two-tags', 'new', 'old', 'words']);
});

test('at most 20 candidates go on', () => {
  const many = Array.from({ length: 25 }, (_, i) => decision({ commentId: `c${i}`, labels: ['x'] }));
  assert.equal(findCandidates(issue({ labels: ['x'], text: 'database' }), many).length, 20);
});

test('links, contractions and filler words are not shared topics', () => {
  const pairs = [
    ['Fix footer https://acme.atlassian.net/browse/WEB-7', 'Agreed in https://acme.atlassian.net/browse/WEB-3'],
    ["Footer doesn't render, don't know why", 'We don’t support it, it doesn’t work'],
    ['Please wait for review before merging', 'Please wait until Monday'],
    ['Add a fix for the new issue', 'Fix and add new things for an issue'],
  ];
  for (const [mine, theirs] of pairs) {
    assert.deepEqual(findCandidates(issue({ text: mine }), [decision({ text: theirs, reason: undefined })]), [], mine);
  }
});

test('other forms of a word are the same keyword', () => {
  const pairs = [
    ['Add automatic retries for failed payments', 'Never retry a payment'],
    ['Relax the password policies', 'Keep the strict password policy'],
    ['Add caching to the API', 'Do not cache API responses'],
  ];
  for (const [mine, theirs] of pairs) {
    assert.equal(findCandidates(issue({ text: mine }), [decision({ text: theirs, reason: undefined })]).length, 1, mine);
  }
});

test('a decision on a related issue is a candidate with nothing else in common, and comes first', () => {
  const found = findCandidates(
    issue({ text: 'Add Mongo cache layer', labels: ['x'], related: new Set(['9']) }),
    [decision({ commentId: 'tagged', labels: ['x'] }), decision({ commentId: 'epic', issueId: '9', text: 'Use PostgreSQL, not MongoDB', labels: [], createdAt: '2020-01-01T00:00:00.000+0700' }), decision({ commentId: 'far', issueId: '8' })],
  );
  assert.deepEqual(ids(found), ['epic', 'tagged']);
});

test('related decisions still count against the cap of 20, and a superseded or own one never joins', () => {
  const many = Array.from({ length: 25 }, (_, i) => decision({ commentId: `r${i}`, issueId: '9' }));
  const found = findCandidates(issue({ related: new Set(['9']) }), [...many, decision({ commentId: 'old', issueId: '9', status: 'superseded' }), decision({ commentId: 'mine', issueId: '2' })]);
  assert.equal(found.length, 20);
  assert.ok(!ids(found).includes('old') && !ids(found).includes('mine'));
});

test('the demo label alone makes no candidate', () => {
  assert.deepEqual(ids(findCandidates(issue({ labels: ['dh-demo'] }), [decision({ labels: ['dh-demo'] })])), []);
  assert.deepEqual(ids(findCandidates(issue({ labels: ['dh-demo', 'api'] }), [decision({ labels: ['dh-demo', 'api'] })])), ['d1']);
});
