import { visibleOrHidden } from './visible.js';

// The decision a conflict row still stands for: not dismissed, still active. Store reads only.
export const openDecision = async (row, { dismissals, decisions }) => {
  if (await dismissals.get(row.issueId, row.decisionId)) return null;
  const decision = await decisions.get(row.decisionId);
  return decision?.status === 'active' ? decision : null;
};

// What the issue panel shows: the decisions taken on the issue and the decisions it may go against.
export const panelData = async ({ issueId, projectId }, { decisions, conflicts, dismissals, jira }) => {
  const [own, open] = await Promise.all([decisions.listForIssue(issueId), conflicts.listForIssue(issueId)]);
  const [visibleOwn, against] = await Promise.all([
    Promise.all(own.map(async (d) => ((await visibleOrHidden(d, projectId, jira)) ? d : null))),
    Promise.all(
      open.map(async (row) => {
        const decision = await openDecision({ ...row, issueId }, { dismissals, decisions });
        return decision && (await visibleOrHidden(decision, projectId, jira)) ? decision : null;
      }),
    ),
  ]);
  return {
    decisions: visibleOwn.filter(Boolean),
    conflicts: against.filter(Boolean).slice(0, 3),
  };
};
