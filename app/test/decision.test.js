import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDecision } from '../src/domain/decision.js';

const text = (t) => ({ type: 'text', text: t });
const br = { type: 'hardBreak' };
const p = (...content) => ({ type: 'paragraph', content });
const doc = (...content) => ({ type: 'doc', version: 1, content });

test('the first line after Decision: is the decision, the rest is the reason', () => {
  const body = doc(p(text('Decision: Use PostgreSQL'), br, text('One database to run.')), p(text('Agreed on Monday.')));
  assert.deepEqual(parseDecision(body), { text: 'Use PostgreSQL', reason: 'One database to run.\nAgreed on Monday.' });
});

test('formatting that splits a line into several text nodes does not split it', () => {
  assert.deepEqual(parseDecision(doc(p(text('Decision: Use '), text('PostgreSQL')))), { text: 'Use PostgreSQL', reason: '' });
});

test('the prefix is matched in any letter case', () => {
  assert.equal(parseDecision(doc(p(text('decision: ship Friday')))).text, 'ship Friday');
});

test('a comment without the prefix at its start is not a decision', () => {
  assert.equal(parseDecision(doc(p(text('We took a Decision: later')))), null);
  assert.equal(parseDecision(doc(p(text('Looks good')))), null);
});

test('a date picked in the editor stays in the decision', () => {
  const date = { type: 'date', attrs: { timestamp: '1767225600000' } };
  assert.equal(parseDecision(doc(p(text('Decision: freeze releases from '), date))).text, 'freeze releases from 2026-01-01');
});

test('each task or decision item is its own line', () => {
  const list = (type, item) => ({ type, content: ['cheap', 'known'].map((t) => ({ type: item, content: [text(t)] })) });
  for (const [type, item] of [['taskList', 'taskItem'], ['decisionList', 'decisionItem']]) {
    assert.equal(parseDecision(doc(p(text('Decision: SQLite')), list(type, item))).reason, 'cheap\nknown');
  }
});

test('a comment that opens with a quoted decision is not a new decision', () => {
  const quote = { type: 'blockquote', content: [p(text('Decision: use MySQL'))] };
  assert.equal(parseDecision(doc(quote, p(text('I disagree')))), null);
});

test('a prefix with nothing after it is not a decision', () => {
  assert.equal(parseDecision(doc(p(text('Decision:   ')))), null);
});
