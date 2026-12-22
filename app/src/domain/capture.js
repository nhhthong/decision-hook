import { parseDecision, plainText } from './decision.js';
import { commentVisible } from './visible.js';
import { saveDecision } from './save.js';
import { cueDecision, suggestComment } from './suggest.js';

// Stores the decision a Jira comment states, or suggests one when it only says so (D-49). `jira` returns null for what the app cannot read.
// Without `suggestions` a comment with a cue is ignored. `extract` is the LLM step (R1.1): it may say the comment is no decision, or give a
// cleaner text and a reason; null (no step, or the model could not answer) keeps the rules-only suggestion.
export const captureComment = async ({ selfGenerated, issue: { id: issueId }, comment: { id: commentId } }, { jira, store, suggestions, extract, recheck }) => {
  if (selfGenerated) return;
  const comment = await jira.getComment(issueId, commentId);
  // D-6: nothing is captured from a restricted comment, an internal note or a secured issue.
  if (!commentVisible(comment)) return;
  const decision = parseDecision(comment.body);
  const cue = !decision && suggestions ? cueDecision(comment.body) : null;
  if (!decision && !cue) return;
  const issue = await jira.getIssue(issueId);
  if (!issue || issue.fields.security) return;

  const existing = await store.get(commentId);
  if (!decision) {
    // A comment that already holds a decision (approved earlier, or edited into a `Decision:`) needs no suggestion.
    // A suggestion already there (a retry, or one a person rejected) must not cost another model call.
    if (existing || (await suggestions.get(commentId))) return;
    const extracted = extract ? await extract(plainText(comment.body)) : null;
    if (extracted && !extracted.isDecision) return;
    await suggestComment({ comment, issue, text: extracted?.text ?? cue, reason: extracted?.reason }, { suggestions });
    return;
  }
  // The comment now states its decision itself: an open suggestion for it is moot.
  if (suggestions) await suggestions.remove(commentId);
  const { text, reason } = decision;
  // Create and edit run separately, so saveDecision drops the older copy of the comment.
  const saved = {
    commentId,
    issueId: issue.id,
    issueKey: issue.key,
    projectId: issue.fields.project.id,
    text,
    // The entity store refuses an empty string.
    ...(reason && { reason }),
    authorId: existing?.authorId ?? comment.author.accountId,
    createdAt: existing?.createdAt ?? comment.created,
    updatedAt: comment.updated,
    labels: issue.fields.labels,
    components: issue.fields.components.map((c) => c.name),
    status: existing?.status ?? 'active',
    ...(existing?.supersededBy && { supersededBy: existing.supersededBy }),
    ...(existing?.commentDeleted && { commentDeleted: true }),
  };
  const wrote = await saveDecision(store, saved);
  // R2.2: a new decision, or a changed text, is checked against the tickets already open.
  if (wrote && saved.status === 'active' && existing?.text !== text) await recheck?.(saved);
};

// D-5: deleting a comment keeps the decision; marking it lets read-time checks distinguish deleted from restricted.
export const markCommentDeleted = async (event, { store }) => {
  const commentId = event?.comment?.id;
  if (!commentId) return;
  const existing = await store.get(commentId);
  if (!existing) return;
  await store.set(commentId, { ...existing, commentDeleted: true });
};
