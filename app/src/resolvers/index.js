import Resolver from '@forge/resolver';
import { deleteDemo, seedDemo } from '../domain/demo.js';
import { dismissConflict } from '../domain/dismiss.js';
import { projectOverview } from '../domain/overview.js';
import { panelData } from '../domain/panel.js';
import { retireDecision } from '../domain/retire.js';
import { approveSuggestion, rejectSuggestion } from '../domain/suggest.js';
import { replaceDecision, supersedeDecision } from '../domain/supersede.js';
import { jira, jiraAsUser } from '../handlers/jira.js';
import { requestRecheck } from '../handlers/recheck.js';
import { conflictStore } from '../store/conflicts.js';
import { decisionStore } from '../store/decisions.js';
import { demoStore } from '../store/demo.js';
import { dismissalStore } from '../store/dismissals.js';
import { suggestionStore } from '../store/suggestions.js';

const resolver = new Resolver();
const stores = { decisions: decisionStore, conflicts: conflictStore, dismissals: dismissalStore, suggestions: suggestionStore, jira };

// The issue comes from the app context, so a viewer only reads and dismisses on the issue they are on.
const panel = ({ extension }) => panelData({ issueId: extension.issue.id, projectId: extension.project.id }, stores);

resolver.define('list', ({ context }) => panel(context));

// The project page: the project comes from the app context, and Jira is read as the person (D-20).
resolver.define('overview', ({ context }) =>
  projectOverview({ projectId: context.extension.project.id }, { ...stores, jira: jiraAsUser }),
);

// Demo data (R6.1): Jira is written as the app, so any person who can open the page can seed and delete. Delete takes only the issues
// the app made (its own list), never one that merely carries the label.
const demoInput = ({ extension }) => ({ projectId: extension.project.id, projectKey: extension.project.key });
const demoStores = { ...stores, demo: demoStore };
resolver.define('seedDemo', ({ context }) => seedDemo(demoInput(context), demoStores));
resolver.define('deleteDemo', ({ context }) => deleteDemo(demoInput(context), demoStores));

resolver.define('dismiss', async ({ payload, context }) => {
  const { issue, project } = context.extension;
  await dismissConflict(
    { issueId: issue.id, projectId: project.id, decisionId: payload?.decisionId, accountId: context.accountId },
    stores,
  );
});

resolver.define('supersede', ({ payload, context }) =>
  supersedeDecision(
    {
      issueId: context.extension.issue.id,
      projectId: context.extension.project.id,
      accountId: context.accountId,
      oldDecisionId: payload?.oldDecisionId,
      text: payload?.text,
      reason: payload?.reason,
    },
    { jira, user: jiraAsUser, decisions: decisionStore, recheck: requestRecheck },
  ),
);

resolver.define('retire', ({ payload, context }) =>
  retireDecision(
    { decisionId: payload?.decisionId, projectId: context.extension.project.id, accountId: context.accountId },
    { decisions: decisionStore, user: jiraAsUser },
  ),
);

// D-49: a person who may comment on the issue of a suggestion approves it into a decision, or rejects it.
const suggestionInput = ({ payload, context }) => ({
  suggestionId: payload?.suggestionId,
  projectId: context.extension.project.id,
  accountId: context.accountId,
});
resolver.define('approveSuggestion', (request) =>
  approveSuggestion(suggestionInput(request), { suggestions: suggestionStore, decisions: decisionStore, jira, user: jiraAsUser, recheck: requestRecheck }),
);
resolver.define('rejectSuggestion', (request) => rejectSuggestion(suggestionInput(request), { suggestions: suggestionStore, user: jiraAsUser }));

// R1.3, D-9: the person answers yes to "Replaces X?".
resolver.define('replaceDecision', ({ payload, context }) =>
  replaceDecision(
    { oldDecisionId: payload?.oldDecisionId, newDecisionId: payload?.newDecisionId, projectId: context.extension.project.id, accountId: context.accountId },
    { decisions: decisionStore, user: jiraAsUser },
  ),
);

export const handler = resolver.getDefinitions();
