import { sourceVisible } from './visible.js';

const safeVisible = (decision, projectId, jira) =>
  sourceVisible(decision, projectId, jira).catch(() => false);

// What the issue panel shows: the decisions taken on the issue and the decisions it may go against.
export const panelData = async ({ issueId, projectId }, { decisions, conflicts, dismissals, jira }) => {
  const [own, open] = await Promise.all([decisions.listForIssue(issueId), conflicts.listForIssue(issueId)]);
  const [visibleOwn, against] = await Promise.all([
    Promise.all(own.map(async (d) => ((await safeVisible(d, projectId, jira)) ? d : null))),
    Promise.all(
      open.map(async (row) => {
        if (await dismissals.get(issueId, row.decisionId)) return null;
        const decision = await decisions.get(row.decisionId);
        if (decision?.status !== 'active') return null;
        return (await safeVisible(decision, projectId, jira)) ? decision : null;
      }),
    ),
  ]);
  return {
    decisions: visibleOwn.filter(Boolean),
    conflicts: against.filter(Boolean).slice(0, 3),
  };
};
