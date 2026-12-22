// Scores the rules alone (no LLM, no Jira, no network) against the expected answers of the seed data:
// node app/scripts/score-seed.js
import { readFileSync } from 'node:fs';
import { ISSUES, commentDoc, commentText } from '../src/domain/demo.js';
import { parseDecision } from '../src/domain/decision.js';
import { cueDecision } from '../src/domain/suggest.js';
import { findCandidates } from '../src/domain/candidates.js';

const answers = JSON.parse(readFileSync(new URL('../test/fixtures/seed-v2-answers.json', import.meta.url), 'utf8'));
// A Done issue is not checked, so it expects no warning and offers no candidates.
const expected = answers.issues;

// What capture stores: the Decision: comments, the first of a supersede pair already replaced.
const decisions = [];
ISSUES.forEach((issue, n) => {
  let previous;
  for (const c of issue.comments) {
    const parsed = parseDecision(commentDoc(c));
    if (!parsed) continue;
    if (c.replacesPrevious) previous.status = 'superseded';
    previous = { ...parsed, issueId: String(n), labels: issue.labels, components: [], status: 'active', createdAt: String(decisions.length).padStart(4, '0') };
    decisions.push(previous);
  }
});

const rate = (hits, total) => (total ? (hits / total).toFixed(2) : 'n/a');
const report = (name, found, wanted) => {
  const hits = found.filter((x) => wanted.includes(x)).length;
  console.log(`${name}: precision ${rate(hits, found.length)} (${hits}/${found.length}), recall ${rate(hits, wanted.length)} (${hits}/${wanted.length})`);
};

const key = (...parts) => parts.join(' | ');
const wantedDecisions = expected.flatMap((i) => i.comments.filter((c) => c.label === 'decision').map((c) => key(i.summary, c.text, c.decision)));
const foundDecisions = ISSUES.flatMap((i) =>
  i.comments.filter((c) => parseDecision(commentDoc(c))).map((c) => key(i.summary, commentText(c), parseDecision(commentDoc(c)).text)),
);
report('decision capture', foundDecisions, wantedDecisions);

// Comments without `Decision:` that say a decision was made: the rules suggest them (D-57); the LLM then reads only these (R1.1).
const isCue = (i, c) => !parseDecision(commentDoc(c)) && cueDecision(commentDoc(c));
const wantedCues = expected.flatMap((i) => i.comments.filter((c) => c.label === 'decision' && !c.text.startsWith('Decision:')).map((c) => key(i.summary, c.text)));
const foundCues = ISSUES.flatMap((i) => i.comments.filter((c) => isCue(i, c)).map((c) => key(i.summary, commentText(c))));
report('cue suggestions (rules)', foundCues, wantedCues);

// D-49: the parent epic is always considered.
const parentOf = (i) => new Set(i.parent ? [String(ISSUES.findIndex((p) => p.summary === i.parent))] : []);
const wantedConflicts = expected.flatMap((i) => i.conflictsWith.map((d) => key(i.summary, d)));
const foundConflicts = ISSUES.flatMap((i, n) =>
  i.done ? [] : findCandidates({ id: String(n), labels: i.labels, components: [], text: `${i.summary}\n${i.description}`, related: parentOf(i) }, decisions).map((d) => key(i.summary, d.text)),
);
report('conflicts', foundConflicts, wantedConflicts);
console.log(`seeded: ${ISSUES.length} issues, ${ISSUES.reduce((n, i) => n + i.comments.length, 0)} comments`);
