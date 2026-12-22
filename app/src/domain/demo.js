import { captureComment } from './capture.js';
import { checkIssue } from './check.js';
import { saveDecision } from './save.js';

export const DEMO_LABEL = 'dh-demo';

const doc = (...lines) => ({
  type: 'doc',
  version: 1,
  content: lines.map((text) => ({ type: 'paragraph', content: [{ type: 'text', text }] })),
});

// Spec 2.4 demo script, in English (D-10). The third issue goes against the REST decision of the first (shared label
// `api`). The second issue holds a supersede pair: the second comment replaces the first.
const ISSUES = [
  {
    summary: 'Choose the API style for partner integrations',
    description: 'Partners ask how they should read our order data.',
    labels: ['api'],
    comments: [
      { text: 'Use REST, not GraphQL, for the public partner API', reason: 'Partners already cache REST responses and need stable URLs.' },
    ],
  },
  {
    summary: 'Retry failed payment webhooks',
    description: 'Webhooks to partners fail when their servers are down.',
    labels: ['payments'],
    comments: [
      { text: 'Retry failed webhooks every minute for one hour', reason: 'Partners asked for a quick recovery.' },
      {
        text: 'Retry failed webhooks with exponential backoff for 24 hours',
        reason: 'A flat one-minute retry overloaded partner servers during outages.',
        replacesPrevious: true,
      },
    ],
  },
  {
    summary: 'Add a GraphQL endpoint for partner integrations',
    description: 'Build a GraphQL schema so partners can query orders and payments in a single request.',
    labels: ['api'],
    comments: [],
  },
];

const hideDemoLabel = (issue) =>
  issue && { ...issue, fields: { ...issue.fields, labels: issue.fields.labels.filter((l) => l !== DEMO_LABEL) } };

// Removes the demo issues this app made in the project (its own list, which a person cannot edit), their stored rows, and the
// conflicts that point to their decisions. jira is the app: the person needs no permission of their own. Returns null when Jira
// refuses the delete (the project gives the app no Delete Issues permission).
export const deleteDemo = async ({ projectId }, { jira, decisions, conflicts, dismissals, demo }) => {
  const ids = await demo.list(projectId);
  // Rows first, the Jira issue last: once the issue is gone a rerun could not tell which rows were its own.
  for (const id of ids) {
    const own = await decisions.listForIssue(id);
    const ownIds = new Set(own.map((d) => d.commentId));
    const pointing = (await conflicts.listForProject(projectId)).filter((c) => c.issueId === id || ownIds.has(c.decisionId));
    for (const c of pointing) await conflicts.remove(c.issueId, c.decisionId);
    for (const c of await conflicts.listForIssue(id)) await conflicts.remove(c.issueId, c.decisionId);
    for (const d of await dismissals.listForIssue(id)) await dismissals.remove(d.issueId, d.decisionId);
    for (const d of own) await decisions.remove(d.commentId);
    if ((await jira.deleteIssue(id)) === false) return null;
    await demo.remove(projectId, id);
  }
  return { deleted: ids.length };
};

// Replaces the demo data of the project with a fresh set.
// shortcut: two presses at once can leave two sets; the next Seed or Delete removes both. Jira's triggers ignore what the app does itself, so the
// decision rows and conflicts are written here, the same way the comment and issue handlers write them.
// jira is the app. Returns null when Jira refuses the first issue (the project gives the app no Create Issues permission).
export const seedDemo = async ({ projectId, projectKey }, stores) => {
  const { jira, decisions, demo } = stores;
  if ((await deleteDemo({ projectId }, stores)) === null) return null;

  const type = (await jira.getProject(projectKey))?.issueTypes.find((t) => !t.subtask);
  if (!type) throw new Error('Jira refused: the project has no issue type for a task');
  // The demo label is bookkeeping: it must not make every decision match every demo issue.
  const reader = { ...jira, getIssue: async (id) => hideDemoLabel(await jira.getIssue(id)) };

  const created = [];
  for (const { summary, description, labels, comments } of ISSUES) {
    const issue = await jira.createIssue({
      project: { key: projectKey },
      issuetype: { id: type.id },
      summary,
      description: doc(description),
      labels: [DEMO_LABEL, ...labels],
    });
    if (!issue) {
      if (created.length === 0) return null;
      throw new Error('Jira refused to create a demo issue');
    }
    created.push(issue);
    await demo.add(projectId, issue.id);
    let previousId;
    for (const { text, reason, replacesPrevious } of comments) {
      const comment = await jira.addComment(issue.id, doc(`Decision: ${text}`, reason));
      if (!comment) throw new Error('Jira refused to add a demo comment');
      await captureComment({ issue: { id: issue.id }, comment: { id: comment.id } }, { jira: reader, store: decisions });
      // Nothing is stored for a secured issue (D-6): say so instead of leaving a demo with no decisions.
      if (!(await decisions.get(comment.id))) throw new Error('The demo comment was not stored: the issue is secured or hidden');
      if (replacesPrevious) {
        const old = await decisions.get(previousId);
        await saveDecision(decisions, { ...old, status: 'superseded', supersededBy: comment.id, updatedAt: new Date().toISOString() });
      }
      previousId = comment.id;
    }
  }
  for (const { id } of created) await checkIssue({ eventType: 'avi:jira:created:issue', issue: { id } }, { ...stores, jira });
  return { issues: created.map((i) => i.key) };
};
