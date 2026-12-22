import { sourceVisible } from './visible.js';

export const PROJECT_KEY = /^\w{1,100}$/;
const LIMIT = 20;
const MAX_READS = 60;
// Jira reads that run together.
export const BATCH = 20;

// `limit` and `maxReads` are for the project page, which can show more than an MCP client or Rovo gets back (D-66).
export const collectProjectDecisions = async (projectId, { decisions, jira }, { limit = LIMIT, maxReads = MAX_READS } = {}) => {
  const newest = (await decisions.listForProject(projectId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const found = [];
  let failed = false;
  // One source that cannot be checked is left out; it must not cost the whole answer.
  const check = (d) =>
    sourceVisible(d, projectId, jira).catch((error) => {
      console.warn(`Source not checked: ${error.message}`);
      failed = true;
      return false;
    });
  // shortcut: one Jira read per decision, newest first, at most sixty; search by topic when a project has more.
  for (let start = 0; start < Math.min(newest.length, maxReads) && found.length <= limit; start += BATCH) {
    const batch = newest.slice(start, start + BATCH);
    const visible = await Promise.all(batch.map(check));
    found.push(...batch.filter((_, i) => visible[i]));
  }
  return {
    items: found.slice(0, limit),
    // A flag, not a count: a count would tell how many decisions are hidden from this person.
    incomplete: failed || found.length > limit || newest.length > maxReads,
  };
};

// A decision as Rovo, MCP and the project page show it.
export const decisionSummary = (d) => ({
  decision: d.text,
  reason: d.reason ?? '',
  issue: d.issueKey,
  date: d.createdAt.slice(0, 10),
});

export const formatDecisions = (items) => {
  const byId = new Map(items.map((x) => [x.commentId, x]));
  return items.map((d) => {
    const replacement = d.supersededBy ? byId.get(d.supersededBy) : null;
    return {
      ...decisionSummary(d),
      status: d.status,
      ...(d.supersededBy && {
        supersededBy: replacement ? `${replacement.text} (${replacement.issueKey})` : 'another decision',
      }),
    };
  });
};

// The answer of the Rovo action and the MCP tool get_decisions_for.
export const projectDecisions = async (project, deps) => {
  const { items, incomplete } = await collectProjectDecisions(project.id, deps);
  return { project: project.key, decisions: formatDecisions(items), incomplete };
};

// The Rovo action. projectKey comes from the model, so jira here reads as the person asking.
export const listDecisions = async ({ projectKey }, { decisions, jira }) => {
  if (typeof projectKey !== 'string' || !PROJECT_KEY.test(projectKey)) return 'Ask for the key of a Jira project.';
  // Jira keys are upper case; people do not always type them so.
  const project = await jira.getProject(projectKey.toUpperCase());
  if (!project) return 'There is no project with that key that this person can browse.';

  return projectDecisions(project, { decisions, jira });
};
