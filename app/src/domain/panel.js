// What the issue panel shows: the decisions taken on the issue and the decisions it may go against.
export const panelData = async ({ issueId, projectId }, { decisions, conflicts, dismissals, jira }) => {
  const open = await conflicts.listForIssue(issueId);
  const against = await Promise.all(
    open.map(async (row) => {
      if (await dismissals.get(issueId, row.decisionId)) return null;
      const decision = await decisions.get(row.decisionId);
      if (decision?.status !== 'active') return null;
      // D-3, D-6: the source issue may have been secured or moved since the capture.
      const source = await jira.getIssue(decision.issueId);
      return source && !source.fields.security && source.fields.project.id === projectId ? decision : null;
    }),
  );
  return {
    decisions: await decisions.listForIssue(issueId),
    conflicts: against.filter(Boolean).slice(0, 3),
  };
};
