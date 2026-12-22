import { mcpCheckAgainstDecisions, mcpGetDecisionsFor, mcpRecordDecision } from '../domain/mcp.js';
import { decisionStore } from '../store/decisions.js';
import { suggestionStore } from '../store/suggestions.js';
import { callerId } from './caller.js';
import { jira } from './jira.js';
const toList = (value) =>
  typeof value === 'string'
    ? value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : value;

export const onMcpGetDecisionsFor = (payload, context) =>
  mcpGetDecisionsFor(
    {
      projectKey: payload?.projectKey,
      accountId: callerId(context),
    },
    { decisions: decisionStore, jira },
  );

export const onMcpCheckAgainstDecisions = (payload, context) =>
  mcpCheckAgainstDecisions(
    {
      projectKey: payload?.projectKey,
      accountId: callerId(context),
      summary: payload?.summary,
      description: payload?.description,
      labels: toList(payload?.labels),
      components: toList(payload?.components),
    },
    { decisions: decisionStore, jira },
  );

export const onMcpRecordDecision = (payload, context) =>
  mcpRecordDecision(
    {
      projectKey: payload?.projectKey,
      issueKey: payload?.issueKey,
      accountId: callerId(context),
      text: payload?.text,
      reason: payload?.reason,
    },
    { jira, decisions: decisionStore, suggestions: suggestionStore },
  );
