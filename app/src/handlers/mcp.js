import { mcpGetDecisionsFor } from '../domain/mcp.js';
import { decisionStore } from '../store/decisions.js';
import { jira } from './jira.js';

export const onMcpGetDecisionsFor = (payload, context) =>
  mcpGetDecisionsFor(
    {
      projectKey: payload?.projectKey,
      accountId: context?.accountId ?? context?.principal?.accountId,
    },
    { decisions: decisionStore, jira },
  );
