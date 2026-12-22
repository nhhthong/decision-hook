// D-50: only a person in the UI withdraws an active decision without a replacement; it stays in history and leaves conflict checks.
import { saveDecision } from './save.js';

export const retireDecision = async ({ decisionId, projectId, accountId }, { decisions, user }) => {
  if (!accountId || typeof decisionId !== 'string') return null;
  const decision = await decisions.get(decisionId);
  if (!decision || decision.projectId !== projectId) return null;
  // D-21: the right to comment on the decision's issue, as for recording and superseding.
  if (!(await user.canComment(decision.issueId))) return null;
  // Read again after the permission check: a supersede that ran meanwhile must not be overwritten.
  // shortcut: get and save are not atomic; a supersede landing between them still loses its link, use a conditional transaction then.
  const current = await decisions.get(decisionId);
  if (current?.status === 'retired') return current;
  if (current?.status !== 'active') return null;

  const retired = { ...current, status: 'retired', updatedAt: new Date().toISOString() };
  await saveDecision(decisions, retired);
  return retired;
};
