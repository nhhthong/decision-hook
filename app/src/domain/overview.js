import { BATCH, collectProjectDecisions, formatDecisions } from './list.js';
import { openDecision } from './panel.js';
import { replacement, visiblePending } from './suggest.js';
import { sourceVisible } from './visible.js';

const MAX_CONFLICTS = 60;
// D-66: the page shows up to this many decisions, reading at most MAX_READS sources.
const PAGE = { limit: 60, maxReads: 120 };

// The open conflicts of a project that this person may see: the issue and the decision both.
const openConflicts = async (projectId, { decisions, conflicts, dismissals, jira }) => {
  const newest = (await conflicts.listForProject(projectId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  // Store reads only, so dismissed and stale rows never use up the Jira reads below.
  const open = (
    await Promise.all(
      newest.map(async (row) => {
        const decision = await openDecision(row, { dismissals, decisions });
        return decision && { row, decision };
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
  // shortcut: the newest sixty open conflicts, three Jira reads each, twenty conflicts at a time; older ones wait until these are dismissed.
  const found = [];
  for (let start = 0; start < Math.min(open.length, MAX_CONFLICTS); start += BATCH) {
    found.push(...(await Promise.all(open.slice(start, Math.min(start + BATCH, MAX_CONFLICTS)).map(check))).filter(Boolean));
  }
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
  const [{ items, incomplete }, conflicts, waiting] = await Promise.all([
    collectProjectDecisions(projectId, stores, PAGE),
    openConflicts(projectId, stores),
    stores.suggestions.listForProject(projectId),
  ]);
  // shortcut: the newest sixty pending suggestions, two Jira reads each.
  const pending = waiting.filter((s) => s.status === 'pending').sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, MAX_CONFLICTS);
  // R1.3: `items` holds only decisions this person may see, so only those can be named.
  const active = items.filter((d) => d.status === 'active');
  const suggestions = await Promise.all(
    (await visiblePending(pending, projectId, stores)).map(async (s) => ({
      id: s.commentId,
      issue: s.issueKey,
      text: s.text,
      reason: s.reason ?? '',
      date: s.createdAt.slice(0, 10),
      replaces: await replacement(s.text, active, projectId, stores.jira, { exceptId: s.commentId }).catch(() => null),
    })),
  );
  const all = formatDecisions(items);
  return {
    decisions: all.filter((d) => d.status === 'active'),
    history: all.filter((d) => d.status !== 'active'),
    conflicts: conflicts.items,
    suggestions,
    incomplete: incomplete || conflicts.incomplete,
  };
};
