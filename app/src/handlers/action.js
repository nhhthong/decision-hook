import { listDecisions } from '../domain/list.js';
import { recordDecisionByKey } from '../domain/record.js';
import { decisionStore } from '../store/decisions.js';
import { callerId } from './caller.js';
import { jiraAsUser } from './jira.js';
import { requestRecheck } from './recheck.js';

// The Rovo action "list-decisions". Inside an issue view the platform also sends the project in context.
export const onListDecisions = (payload) =>
  listDecisions(
    { projectKey: payload?.projectKey || payload?.context?.jira?.projectKey },
    { decisions: decisionStore, jira: jiraAsUser },
  );

// The Rovo action "record-issue-decision". Runs under asUser() (D-20).
export const onRecordDecision = (payload, context) =>
  recordDecisionByKey(
    {
      issueKey: payload?.issueKey || payload?.context?.jira?.issueKey,
      accountId: callerId(context),
      text: payload?.decision ?? payload?.text,
      reason: payload?.reason,
    },
    { jira: jiraAsUser, user: jiraAsUser, store: decisionStore, recheck: requestRecheck },
  );
