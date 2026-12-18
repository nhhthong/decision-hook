import { collectProjectDecisions, formatDecisions } from './list.js';
import { sourceVisible } from './visible.js';

const MAX_CONFLICTS = 30;

// The open conflicts of a project that this person may see: the issue and the decision both.
const openConflicts = async (projectId, { decisions, conflicts, dismissals, jira }) => {
  const newest = (await conflicts.listForProject(projectId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  // Store reads only, so dismissed and stale rows never use up the Jira reads below.
  const open = (
    await Promise.all(
      newest.map(async (row) => {
        if (await dismissals.get(row.issueId, row.decisionId)) return null;
        const decision = await decisions.get(row.decisionId);
        return decision?.status === 'active' ? { row, decision } : null;
      }),
    )
  ).filter(Boolean);
  let failed = false;
  const check = async ({ row, decision }) => {
    try {
      // A conflict has no comment of its own: the issue it was found on only has to be visible.
      const visible = await Promise.all([
        sourceVisible({ issueId: row.issueId }, projectId, jira),
        sourceVisible(decision, projectId, jira),
      ]);
      return visible.every(Boolean) ? { row, decision } : null;
    } catch (error) {
      console.warn(`Conflict not checked: ${error.message}`);
      failed = true;
      return null;
    }
  };
  // shortcut: the newest thirty open conflicts, three Jira reads each; older ones wait until these are dismissed.
  const found = (await Promise.all(open.slice(0, MAX_CONFLICTS).map(check))).filter(Boolean);
  return {
    items: found.map(({ row, decision }) => ({
      issue: row.issueKey,
      decision: decision.text,
      reason: decision.reason ?? '',
      decisionIssue: decision.issueKey,
      date: decision.createdAt.slice(0, 10),
    })),
    incomplete: failed || open.length > MAX_CONFLICTS,
  };
};

// What the project page shows. jira reads as the person asking (D-20): a source they cannot see is left out (D-6).
export const projectOverview = async ({ projectId }, stores) => {
  const [{ items, incomplete }, conflicts] = await Promise.all([
    collectProjectDecisions(projectId, stores),
    openConflicts(projectId, stores),
  ]);
  const all = formatDecisions(items);
  return {
    decisions: all.filter((d) => d.status !== 'superseded'),
    history: all.filter((d) => d.status === 'superseded'),
    conflicts: conflicts.items,
    incomplete: incomplete || conflicts.incomplete,
  };
};
