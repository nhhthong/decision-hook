import { sourceVisible } from './visible.js';

// What the issue panel shows: the decisions taken on the issue and the decisions it may go against.
export const panelData = async ({ issueId, projectId }, { decisions, conflicts, dismissals, jira }) => {
  const open = await conflicts.listForIssue(issueId);
  const against = await Promise.all(
    open.map(async (row) => {
      if (await dismissals.get(issueId, row.decisionId)) return null;
      const decision = await decisions.get(row.decisionId);
      if (decision?.status !== 'active') return null;
      return (await sourceVisible(decision, projectId, jira)) ? decision : null;
    }),
  );
  return {
    decisions: await decisions.listForIssue(issueId),
    conflicts: against.filter(Boolean).slice(0, 3),
  };
};
