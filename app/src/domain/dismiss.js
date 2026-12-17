// A person's "Not a conflict". The record lives apart from the conflict rows, so no later check removes it (D-8).
export const dismissConflict = async ({ issueId, projectId, decisionId, accountId }, { decisions, conflicts, dismissals }) => {
  // A dismissal needs a person, and decisionId comes from the browser: only a decision of this project (D-3).
  if (!accountId || typeof decisionId !== 'string') return;
  // Not "is it shown now": the row may be gone because the issue changed while the panel was open.
  if ((await decisions.get(decisionId))?.projectId !== projectId) return;
  await dismissals.add({ issueId, decisionId, dismissedBy: accountId, dismissedAt: new Date().toISOString() });
  await conflicts.remove(issueId, decisionId);
};
