import { createHash, randomUUID } from 'node:crypto';
import { decisionSummary } from './list.js';
import { saveDecision } from './save.js';

export const MAX_TEXT = 500;
export const MAX_REASON = 2000;
export const ISSUE_KEY = /^[A-Z][A-Z0-9_]*-\d+$/i;

// The length and type limits of a decision's text and reason, as a message; null when they hold.
export const limitError = (text, reason) => {
  if (text.trim().length > MAX_TEXT) return `Decision text must be at most ${MAX_TEXT} characters.`;
  if (reason != null && typeof reason !== 'string') return 'Reason must be a string.';
  if (typeof reason === 'string' && reason.trim().length > MAX_REASON) return `Reason must be at most ${MAX_REASON} characters.`;
  return null;
};

export const keyFor = (issueId, seed, prefix = 'form') =>
  `${prefix}:${issueId}:${createHash('sha256').update(seed).digest('hex').slice(0, 16)}`;

// Validates input, checks D-21 / D-6, and builds a decision object without writing it.
export const prepareDecision = async (
  { issueId, accountId, text, reason, keySeed, keyPrefix = 'form' },
  { jira, user, store },
) => {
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
  const baseId = keyFor(issueId, keySeed ?? trimmed, keyPrefix);
  const existing = await store.get(baseId);
  const superseded = existing?.status === 'superseded' || existing?.status === 'retired';
  const commentId = superseded ? keyFor(issueId, randomUUID(), keyPrefix) : baseId;
  const prev = superseded ? null : existing;
  const now = new Date().toISOString();
  return {
    commentId,
    issueId: issue.id,
    issueKey: issue.key,
    projectId: issue.fields.project.id,
    text: trimmed,
    ...(trimmedReason && { reason: trimmedReason }),
    authorId: prev?.authorId ?? accountId,
    createdAt: prev?.createdAt ?? now,
    updatedAt: now,
    labels: issue.fields.labels ?? [],
    components: (issue.fields.components ?? []).map((c) => c.name),
    status: prev?.status ?? 'active',
  };
};

// Stores a decision submitted from the issue panel form.
export const recordDecision = async (input, deps) => {
  const decision = await prepareDecision(input, deps);
  if (!decision) return null;
  await saveDecision(deps.store, decision);
  return decision;
};

// Stores a decision on an issue the caller already read and checked the comment permission of (Rovo, MCP).
export const recordChecked = (issue, input, store) =>
  recordDecision(
    { issueId: issue.id, ...input },
    { jira: { getIssue: async () => issue }, user: { canComment: async () => true }, store },
  );

// Stores a decision requested from Rovo chat by issue key, running under asUser() (D-20).
export const recordDecisionByKey = async ({ issueKey, accountId, text, reason }, { jira, user, store, recheck }) => {
  if (typeof issueKey !== 'string' || !ISSUE_KEY.test(issueKey.trim())) {
    return { error: 'Ask for the Jira issue key, such as DESIGN-1.' };
  }
  if (typeof accountId !== 'string' || !accountId.trim()) {
    return { error: 'Caller accountId is required.' };
  }
  if (typeof text !== 'string' || !text.trim()) {
    return { error: 'Ask for the decision text to record.' };
  }
  const limit = limitError(text, reason);
  if (limit) return { error: limit };

  const issue = await jira.getIssue(issueKey.trim().toUpperCase());
  // D-6: nothing is recorded on a secured or unreadable issue.
  if (!issue || issue.fields?.security) {
    return { error: 'Issue not found, unreadable, or has a security level.' };
  }
  // D-21: only a person who may comment on the issue may record a decision.
  if (!(await user.canComment(issue.id))) {
    return { error: 'You do not have permission to comment on this issue.' };
  }

  const saved = await recordChecked(issue, { accountId, text, reason, keyPrefix: 'rovo' }, store);
  if (!saved) {
    return { error: 'Unable to record decision.' };
  }
  await recheck?.(saved);
  return { ...decisionSummary(saved), status: saved.status };
};
