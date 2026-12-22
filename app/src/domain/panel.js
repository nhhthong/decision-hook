import { visibleOrHidden } from './visible.js';
import { visiblePending } from './suggest.js';

// The decision a conflict row still stands for: not dismissed, still active. Store reads only.
export const openDecision = async (row, { dismissals, decisions }) => {
  if (await dismissals.get(row.issueId, row.decisionId)) return null;
  const decision = await decisions.get(row.decisionId);
  return decision?.status === 'active' ? decision : null;
};

// D-50: a decision dismissed as Not a conflict on this many tickets is asked about: still valid?
export const STILL_VALID_AFTER = 3;

// What the issue panel shows: the decisions taken on the issue and the decisions it may go against.
export const panelData = async ({ issueId, projectId }, { decisions, conflicts, dismissals, suggestions, jira }) => {
  const [own, open, waiting] = await Promise.all([decisions.listForIssue(issueId), conflicts.listForIssue(issueId), suggestions.listForIssue(issueId)]);
  const [visibleOwn, against] = await Promise.all([
    Promise.all(own.map(async (d) => ((await visibleOrHidden(d, projectId, jira)) ? d : null))),
    Promise.all(
      open.map(async (row) => {
        const decision = await openDecision({ ...row, issueId }, { dismissals, decisions });
        if (!decision || !(await visibleOrHidden(decision, projectId, jira))) return null;
        // D-49: the model could not check this one; the person sees it as a guess from the rules.
        return row.unverified ? { ...decision, unverified: true } : decision;
      }),
    ),
  ]);
  const flag = async (d) =>
    d.status === 'active' && (await dismissals.count(d.commentId).catch(() => 0)) >= STILL_VALID_AFTER ? { ...d, stillValid: true } : d;
  const [shownOwn, shownAgainst] = await Promise.all([
    Promise.all(visibleOwn.filter(Boolean).map(flag)),
    Promise.all(against.filter(Boolean).slice(0, 3).map(flag)),
  ]);
  return { decisions: shownOwn, conflicts: shownAgainst, suggestions: await visiblePending(waiting, projectId, { jira, suggestions }) };
};
