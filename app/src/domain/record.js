import { createHash } from 'node:crypto';

const MAX_TEXT = 500;
const MAX_REASON = 2000;

const keyFor = (issueId, text) =>
  `form:${issueId}:${createHash('sha256').update(text).digest('hex').slice(0, 16)}`;

// Stores a decision submitted from the issue panel form.
export const recordDecision = async ({ issueId, accountId, text, reason }, { jira, user, store }) => {
  if (!accountId || typeof text !== 'string') return null;
  if (reason != null && typeof reason !== 'string') return null;
  const trimmed = text.trim();
  const trimmedReason = reason ? reason.trim() : '';
  if (!trimmed || trimmed.length > MAX_TEXT || trimmedReason.length > MAX_REASON) return null;

  // D-21: only a person who may comment on the issue may record from the form.
  if (!(await user.canComment(issueId))) return null;
  const issue = await jira.getIssue(issueId);
  // D-6: nothing is recorded on a secured or unreadable issue.
  if (!issue || issue.fields.security) return null;
  const commentId = keyFor(issueId, trimmed);
  const existing = await store.get(commentId);
  const now = new Date().toISOString();
  const decision = {
    commentId,
    issueId: issue.id,
    issueKey: issue.key,
    projectId: issue.fields.project.id,
    text: trimmed,
    ...(trimmedReason && { reason: trimmedReason }),
    authorId: existing?.authorId ?? accountId,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    labels: issue.fields.labels,
    components: issue.fields.components.map((c) => c.name),
    status: existing?.status ?? 'active',
  };
  await store.set(commentId, decision);
  return decision;
};
