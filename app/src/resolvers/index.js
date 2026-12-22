import Resolver from '@forge/resolver';
import { deleteDemo, seedDemo } from '../domain/demo.js';
import { dismissConflict } from '../domain/dismiss.js';
import { projectOverview } from '../domain/overview.js';
import { panelData } from '../domain/panel.js';
import { recordDecision } from '../domain/record.js';
import { retireDecision } from '../domain/retire.js';
import { supersedeDecision } from '../domain/supersede.js';
import { changeRerank } from '../domain/switch.js';
import { jira, jiraAsUser } from '../handlers/jira.js';
import { conflictStore } from '../store/conflicts.js';
import { decisionStore } from '../store/decisions.js';
import { demoStore } from '../store/demo.js';
import { dismissalStore } from '../store/dismissals.js';
import { settingsStore } from '../store/settings.js';

const resolver = new Resolver();
const stores = { decisions: decisionStore, conflicts: conflictStore, dismissals: dismissalStore, jira };

// The issue comes from the app context, so a viewer only reads and dismisses on the issue they are on.
const panel = ({ extension }) => panelData({ issueId: extension.issue.id, projectId: extension.project.id }, stores);

resolver.define('list', ({ context }) => panel(context));

// The project page: the project comes from the app context, and Jira is read as the person (D-20).
resolver.define('overview', ({ context }) =>
  projectOverview({ projectId: context.extension.project.id }, { ...stores, jira: jiraAsUser }),
);

// R7.1: the LLM re-score switch of this site.
resolver.define('getRerank', () => settingsStore.rerankOn());
resolver.define('setRerank', ({ payload, context }) =>
  changeRerank({ on: payload?.on, projectKey: context.extension.project.key }, { jira: jiraAsUser, settings: settingsStore }),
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
    { jira, user: jiraAsUser, decisions: decisionStore },
  ),
);

resolver.define('retire', ({ payload, context }) =>
  retireDecision(
    { decisionId: payload?.decisionId, projectId: context.extension.project.id, accountId: context.accountId },
    { decisions: decisionStore, user: jiraAsUser },
  ),
);

export const handler = resolver.getDefinitions();
