import { findCandidates } from './candidates.js';
import { PROJECT_KEY, collectProjectDecisions } from './list.js';
import { sourceVisible } from './visible.js';

const resolveBrowsableProject = async ({ projectKey, accountId }, jira) => {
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
  return { project };
};

const isStringArray = (value) => Array.isArray(value) && value.every((item) => typeof item === 'string');

const validateCheckInput = ({ summary, description, labels, components }) => {
  if (typeof summary !== 'string' || !summary.trim()) {
    return { error: 'Provide a non-empty summary of the planned work.' };
  }
  if (description !== undefined && typeof description !== 'string') {
    return { error: 'Description must be a string.' };
  }
  if (labels !== undefined && !isStringArray(labels)) {
    return { error: 'Labels must be an array of strings.' };
  }
  if (components !== undefined && !isStringArray(components)) {
    return { error: 'Components must be an array of strings.' };
  }
  return {
    text: description ? `${summary}\n${description}` : summary,
    labels: labels ?? [],
    components: components ?? [],
  };
};

// MCP tool get_decisions_for: runs asApp() after verifying the caller can browse the project.
export const mcpGetDecisionsFor = async ({ projectKey, accountId }, { decisions, jira }) => {
  const { project, error } = await resolveBrowsableProject({ projectKey, accountId }, jira);
  if (error) return { error };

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

// MCP tool check_against_decisions: runs asApp() after verifying the caller can browse the project.
export const mcpCheckAgainstDecisions = async (
  { projectKey, accountId, summary, description, labels, components },
  { decisions, jira },
) => {
  const input = validateCheckInput({ summary, description, labels, components });
  if (input.error) return { error: input.error };

  const { project, error } = await resolveBrowsableProject({ projectKey, accountId }, jira);
  if (error) return { error };

  const allDecisions = await decisions.listForProject(project.id);
  const candidates = findCandidates(
    { id: '', text: input.text, labels: input.labels, components: input.components },
    allDecisions,
  );
  const visible = await Promise.all(
    candidates.map((d) => sourceVisible(d, project.id, jira).catch(() => false)),
  );
  const visibleMatches = candidates.filter((_, i) => visible[i]);

  return {
    project: project.key,
    matches: visibleMatches.map((d) => ({
      decision: d.text,
      reason: d.reason ?? '',
      issue: d.issueKey,
      date: d.createdAt.slice(0, 10),
    })),
  };
};
