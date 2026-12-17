import { parseDecision } from './decision.js';
import { commentVisible } from './visible.js';

// Stores the decision a Jira comment states. `jira` returns null for what the app cannot read.
export const captureComment = async ({ selfGenerated, issue: { id: issueId }, comment: { id: commentId } }, { jira, store }) => {
  if (selfGenerated) return;
  const comment = await jira.getComment(issueId, commentId);
  // D-6: nothing is captured from a restricted comment, an internal note or a secured issue.
  if (!commentVisible(comment)) return;
  const decision = parseDecision(comment.body);
  if (!decision) return;
  const issue = await jira.getIssue(issueId);
  if (!issue || issue.fields.security) return;

  const existing = await store.get(commentId);
  // Create and edit run separately, so a slower run may hold an older copy of the comment.
  // shortcut: get and set are not atomic; use a conditional transaction if overlaps still show up.
  if (Date.parse(existing?.updatedAt) > Date.parse(comment.updated)) return;

  const { text, reason } = decision;
  await store.set(commentId, {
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
  });
};

// D-5: deleting a comment keeps the decision; marking it lets read-time checks distinguish deleted from restricted.
export const markCommentDeleted = async (event, { store }) => {
  const commentId = event?.comment?.id;
  if (!commentId) return;
  const existing = await store.get(commentId);
  if (!existing) return;
  await store.set(commentId, { ...existing, commentDeleted: true });
};
