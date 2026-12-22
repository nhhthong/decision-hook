// D-50: only a person in the UI withdraws an active decision without a replacement; it stays in history and leaves conflict checks.
export const retireDecision = async ({ decisionId, projectId, accountId }, { decisions, user }) => {
  if (!accountId || typeof decisionId !== 'string') return null;
  const decision = await decisions.get(decisionId);
  if (!decision || decision.projectId !== projectId) return null;
  // D-21: the right to comment on the decision's issue, as for recording and superseding.
  if (!(await user.canComment(decision.issueId))) return null;
  if (decision.status === 'retired') return decision;
  if (decision.status !== 'active') return null;

  const retired = { ...decision, status: 'retired', updatedAt: new Date().toISOString() };
  await decisions.set(decisionId, retired);
  return retired;
};
