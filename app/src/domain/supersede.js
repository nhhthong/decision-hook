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
