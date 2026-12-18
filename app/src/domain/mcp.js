import { PROJECT_KEY, collectProjectDecisions } from './list.js';

// MCP tool get_decisions_for: runs asApp() after verifying the caller can browse the project.
export const mcpGetDecisionsFor = async ({ projectKey, accountId }, { decisions, jira }) => {
  if (typeof accountId !== 'string' || !accountId.trim()) {
    return { error: 'Caller accountId is required.' };
  }
  if (typeof projectKey !== 'string' || !PROJECT_KEY.test(projectKey)) {
    return { error: 'Provide a valid Jira project key.' };
  }
  const key = projectKey.toUpperCase();
  if (!(await jira.canBrowseProject(accountId, key))) {
    return { error: 'There is no project with that key that the caller can browse.' };
  }
  const project = await jira.getProject(key);
  if (!project) {
    return { error: 'There is no project with that key that the caller can browse.' };
  }

  const { items, incomplete } = await collectProjectDecisions(project.id, { decisions, jira });
  return {
    project: project.key,
    decisions: items.map((d) => ({
      decision: d.text,
      reason: d.reason ?? '',
      status: d.status,
      issue: d.issueKey,
      date: d.createdAt.slice(0, 10),
      ...(d.supersededBy ? { supersededBy: d.supersededBy } : {}),
    })),
    incomplete,
  };
};
