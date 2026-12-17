import Resolver from '@forge/resolver';
import { dismissConflict } from '../domain/dismiss.js';
import { panelData } from '../domain/panel.js';
import { recordDecision } from '../domain/record.js';
import { jira, jiraAsUser } from '../handlers/jira.js';
import { conflictStore } from '../store/conflicts.js';
import { decisionStore } from '../store/decisions.js';
import { dismissalStore } from '../store/dismissals.js';

const resolver = new Resolver();
const stores = { decisions: decisionStore, conflicts: conflictStore, dismissals: dismissalStore, jira };

// The issue comes from the app context, so a viewer only reads and dismisses on the issue they are on.
const panel = ({ extension }) => panelData({ issueId: extension.issue.id, projectId: extension.project.id }, stores);

resolver.define('list', ({ context }) => panel(context));

resolver.define('dismiss', async ({ payload, context }) => {
  const { issue, project } = context.extension;
  await dismissConflict(
    { issueId: issue.id, projectId: project.id, decisionId: payload?.decisionId, accountId: context.accountId },
    stores,
  );
});

resolver.define('record', ({ payload, context }) =>
  recordDecision(
    {
      issueId: context.extension.issue.id,
      accountId: context.accountId,
      text: payload?.text,
      reason: payload?.reason,
    },
    { jira, user: jiraAsUser, store: decisionStore },
  ),
);

export const handler = resolver.getDefinitions();
