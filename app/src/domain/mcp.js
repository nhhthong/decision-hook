import { findCandidates } from './candidates.js';
import { PROJECT_KEY, collectProjectDecisions } from './list.js';
import { MAX_REASON, MAX_TEXT, prepareDecision } from './record.js';
import { sourceVisible } from './visible.js';

const ISSUE_KEY = /^[A-Z][A-Z0-9_]*-\d+$/i;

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

const validateRecordInput = ({ issueKey, text, reason }) => {
  if (typeof issueKey !== 'string' || !ISSUE_KEY.test(issueKey)) {
    return { error: 'Provide a valid Jira issue key.' };
  }
  if (typeof text !== 'string' || !text.trim()) {
    return { error: 'Provide a non-empty decision text.' };
  }
  if (text.trim().length > MAX_TEXT) {
    return { error: `Decision text must be at most ${MAX_TEXT} characters.` };
  }
  if (reason != null && typeof reason !== 'string') {
    return { error: 'Reason must be a string.' };
  }
  if (typeof reason === 'string' && reason.trim().length > MAX_REASON) {
    return { error: `Reason must be at most ${MAX_REASON} characters.` };
  }
  return { issueKey: issueKey.toUpperCase() };
};

// MCP tool record_decision: records an active mcp:-scoped decision after verifying browse + comment permissions.
// D-9: MCP agents can only record new active decisions and never supersede existing decisions.
export const mcpRecordDecision = async (
  { projectKey, issueKey, accountId, text, reason },
  { jira, store },
) => {
  const input = validateRecordInput({ issueKey, text, reason });
  if (input.error) return { error: input.error };

  const { project, error } = await resolveBrowsableProject({ projectKey, accountId }, jira);
  if (error) return { error };

  const issue = await jira.getIssue(input.issueKey);
  if (!issue || issue.fields?.security || issue.fields?.project?.id !== project.id) {
    return { error: 'There is no accessible issue with that key in this project.' };
  }
  if (!(await jira.canCommentUser(accountId, issue.key))) {
    return { error: 'Caller does not have permission to comment on this issue.' };
  }

  const prepared = await prepareDecision(
    { issueId: issue.id, accountId, text, reason, keyPrefix: 'mcp' },
    {
      jira: { getIssue: async () => issue },
      user: { canComment: async () => true },
      store,
    },
  );
  if (!prepared) {
    return { error: 'Unable to record decision.' };
  }
  const saved = prepared.status === 'active' ? prepared : { ...prepared, status: 'active' };
  await store.set(saved.commentId, saved);

  return {
    decision: {
      decision: saved.text,
      reason: saved.reason ?? '',
      status: saved.status,
      issue: saved.issueKey,
      date: saved.createdAt.slice(0, 10),
    },
  };
};
