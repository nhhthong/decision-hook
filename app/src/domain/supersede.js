import { prepareDecision } from './record.js';
import { saveDecision } from './save.js';

// D-9: only a person in the UI replaces an active decision with a newer one; the old one stays in history.
export const supersedeDecision = async (
  { issueId, projectId, accountId, oldDecisionId, text, reason },
  { jira, user, decisions, recheck },
) => {
  if (typeof oldDecisionId !== 'string' || !oldDecisionId) return null;
  const old = await decisions.get(oldDecisionId);
  if (!old || old.projectId !== projectId || old.status !== 'active') return null;
  if (typeof text !== 'string' || text.trim() === old.text) return null;

  const created = await prepareDecision(
    { issueId, accountId, text, reason, keySeed: `${oldDecisionId}:${text.trim()}` },
    { jira, user, store: decisions },
  );
  if (!created) return null;

  const replaced = {
    ...old,
    status: 'superseded',
    supersededBy: created.commentId,
    updatedAt: created.updatedAt,
  };
  // A newer stored copy drops this write: nothing was superseded, so the new decision must not be created.
  if (!(await saveDecision(decisions, replaced))) return null;
  try {
    await saveDecision(decisions, created);
  } catch (error) {
    await decisions.set(old.commentId, old);
    throw error;
  }
  await recheck?.(created);
  return { replaced, created };
};

// R1.3, D-9: a person answers yes to "Replaces X?": the active decision X is marked superseded by the newer one.
// The right to comment is needed on both issues, as for a supersede with a form (D-21).
export const replaceDecision = async ({ oldDecisionId, newDecisionId, projectId, accountId }, { decisions, user }) => {
  if (!accountId || typeof oldDecisionId !== 'string' || typeof newDecisionId !== 'string' || oldDecisionId === newDecisionId) return null;
  const [old, current] = await Promise.all([decisions.get(oldDecisionId), decisions.get(newDecisionId)]);
  if (!old || !current || old.projectId !== projectId || current.projectId !== projectId) return null;
  if (old.status !== 'active' || current.status !== 'active') return null;
  if (!(await user.canComment(current.issueId)) || !(await user.canComment(old.issueId))) return null;
  const replaced = { ...old, status: 'superseded', supersededBy: current.commentId, updatedAt: new Date().toISOString() };
  return (await saveDecision(decisions, replaced)) ? replaced : null;
};
