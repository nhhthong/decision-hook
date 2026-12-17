import { listDecisions } from '../domain/list.js';
import { decisionStore } from '../store/decisions.js';
import { jiraAsUser } from './jira.js';

// The Rovo action "list-decisions". Inside an issue view the platform also sends the project in context.
export const onListDecisions = (payload) =>
  listDecisions(
    { projectKey: payload?.projectKey || payload?.context?.jira?.projectKey },
    { decisions: decisionStore, jira: jiraAsUser },
  );
