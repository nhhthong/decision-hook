import { keywords } from './candidates.js';
import { plainText } from './decision.js';
import { keyFor } from './record.js';
import { decisionSummary } from './list.js';
import { commentVisible, hasComment, visibleOrHidden } from './visible.js';
import { saveDecision } from './save.js';

// D-10: English only. A comment that says the team decided, agreed or chose something, without the `Decision:` marker.
const CUE = new RegExp(
  [
    String.raw`(?:we|i)\s+(?:have\s+|all\s+)?(?:decided|agreed|concluded)\s+(?:to|on|that)\b`,
    String.raw`(?:agreed|decided)\s+(?:to|on)\b`,
    String.raw`let['’]?s\s+(?:go|stick|proceed|use|keep)\b`,
    String.raw`(?:we(?:['’]ll|\s+will)|we['’]re)\s+(?:go|going|stick|sticking)\s+with\b`,
    String.raw`the\s+decision\s+(?:is|was)\b`,
  ].join('|'),
  'i',
);

const MAX_TEXT = 300;

// The first line of a comment that carries a cue, or null. A quote answers someone else, a question decides nothing.
export const cueDecision = (body) => {
  if (body.content?.[0]?.type === 'blockquote') return null;
  const first = plainText(body).trim().split('\n')[0].trim();
  if (!first || first.endsWith('?') || !CUE.test(first)) return null;
  return first.slice(0, MAX_TEXT);
};

// D-6: the caller has already seen that the comment is visible and the issue is not secured. Idempotent per comment id.
export const suggestComment = async ({ comment, issue, text, reason }, { suggestions }) =>
  suggestions.add({
    commentId: comment.id,
    issueId: issue.id,
    issueKey: issue.key,
    projectId: issue.fields.project.id,
    text,
    // The entity store refuses an empty string.
    ...(reason && { reason }),
    authorId: comment.author.accountId,
    createdAt: comment.created,
    status: 'pending',
  });

// The pending suggestions of a list that this reader may still see: the source can be secured or restricted after the suggestion.
// An index lags a few minutes behind a write, so each row is read again by its key: a suggestion approved or rejected a moment ago must not come back.
export const visiblePending = async (rows, projectId, { jira, suggestions }) =>
  (
    await Promise.all(
      rows.map(async (listed) => {
        const s = await suggestions.get(listed.commentId);
        return s?.status === 'pending' && (await visibleOrHidden(s, projectId, jira)) ? s : null;
      }),
    )
  ).filter(Boolean);

// A suggestion of this project that is still pending, for a person who may comment on its issue (D-21).
const decidable = async ({ suggestionId, projectId, accountId }, { suggestions, user }) => {
  if (!accountId || typeof suggestionId !== 'string') return null;
  const suggestion = await suggestions.get(suggestionId);
  if (!suggestion || suggestion.projectId !== projectId || suggestion.status !== 'pending') return null;
  return (await user.canComment(suggestion.issueId)) ? suggestion : null;
};

// Approve turns the suggestion into a decision through the shared save, keyed by the comment id. Returns the decision, or null.
export const approveSuggestion = async (input, { suggestions, decisions, jira, user, recheck }) => {
  const suggestion = await decidable(input, { suggestions, user });
  if (!suggestion) return null;
  // D-6: the comment may have been restricted or deleted, and the issue secured or moved, since the suggestion was made.
  // A suggestion from a coding agent has no comment (R5.3).
  const issue = await jira.getIssue(suggestion.issueId);
  if (!issue || issue.fields.security || issue.fields.project.id !== input.projectId) return null;
  if (hasComment(suggestion.commentId) && !commentVisible(await jira.getComment(suggestion.issueId, suggestion.commentId))) return null;

  // A decision already there (the comment was edited to start with Decision:) is kept as it is.
  let decision = await decisions.get(suggestion.commentId);
  if (!decision) {
    decision = {
      commentId: suggestion.commentId,
      issueId: issue.id,
      issueKey: issue.key,
      projectId: input.projectId,
      text: suggestion.text,
      ...(suggestion.reason && { reason: suggestion.reason }),
      authorId: suggestion.authorId,
      createdAt: suggestion.createdAt,
      updatedAt: new Date().toISOString(),
      labels: issue.fields.labels,
      components: issue.fields.components.map((c) => c.name),
      status: 'active',
    };
    await saveDecision(decisions, decision);
    await recheck?.(decision);
  }
  await suggestions.remove(suggestion.commentId);
  return decision;
};

// Reject keeps the row, so the same comment is not suggested again.
export const rejectSuggestion = async (input, { suggestions, user }) => {
  const suggestion = await decidable(input, { suggestions, user });
  if (!suggestion) return null;
  await suggestions.set({ ...suggestion, status: 'rejected' });
  return true;
};

// R5.3, D-49: a coding agent proposes a decision, a person approves it. One row per issue and text, so a repeated call adds nothing.
// Returns the decision when the same one is already recorded, else the pending (or rejected) suggestion.
export const proposeDecision = async ({ issue, accountId, text, reason }, { suggestions, decisions }) => {
  const commentId = keyFor(issue.id, text.trim(), 'mcp');
  const recorded = await decisions.get(commentId);
  if (recorded) return { decision: { ...decisionSummary(recorded), status: recorded.status } };
  await suggestions.add({
    commentId,
    issueId: issue.id,
    issueKey: issue.key,
    projectId: issue.fields.project.id,
    text: text.trim(),
    ...(reason?.trim() && { reason: reason.trim() }),
    authorId: accountId,
    createdAt: new Date().toISOString(),
    status: 'pending',
  });
  const row = await suggestions.get(commentId);
  return { suggestion: { decision: row.text, ...(row.reason && { reason: row.reason }), status: row.status, issue: row.issueKey, date: row.createdAt.slice(0, 10) } };
};

// R1.3, D-49: the active decisions a new text may replace, best first. A shared keyword is enough when it is at least half of the
// shorter text ("Actually let's go with GraphQL" against "Use REST, not GraphQL, for the partner API"): the person only gets a question,
// and declining keeps both. `olderThan` leaves out decisions made after the new one, so two decisions do not each ask to replace the other.
// shortcut: keyword overlap cannot tell a reversal from a refinement; ask the model here if the question comes up too often.
export const likelyReplaced = (text, decisions, { exceptId, olderThan } = {}) => {
  const words = keywords(text);
  return decisions
    .filter((d) => d.status === 'active' && d.commentId !== exceptId && (!olderThan || Date.parse(d.createdAt) < Date.parse(olderThan)))
    .map((decision) => {
      const theirs = keywords(decision.text);
      const shared = [...words].filter((w) => theirs.has(w)).length;
      return { decision, shared, ratio: shared / Math.max(1, Math.min(words.size, theirs.size)) };
    })
    .filter((c) => c.shared >= 1 && c.ratio >= 0.5)
    .sort((a, b) => b.shared - a.shared || b.ratio - a.ratio || b.decision.createdAt.localeCompare(a.decision.createdAt))
    .map((c) => c.decision);
};

// The first of the best three the reader may see: a hidden decision is never named (D-6).
export const replacement = async (text, decisions, projectId, jira, options) => {
  for (const d of likelyReplaced(text, decisions, options).slice(0, 3)) {
    if (await visibleOrHidden(d, projectId, jira)) return { commentId: d.commentId, text: d.text };
  }
  return null;
};
