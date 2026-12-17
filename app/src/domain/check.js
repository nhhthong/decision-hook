import { plainText } from './decision.js';
import { findCandidates } from './candidates.js';

// A move is checked too: D-3 keeps a decision inside its project.
const CHECKED_FIELDS = ['summary', 'description', 'labels', 'components', 'project'];

const inputs = ({ fields: f }) => JSON.stringify([f.project.id, f.security, f.summary, f.description, f.labels, f.components]);

// Keeps the open conflicts of an issue in step with what the issue says now.
export const checkIssue = async ({ selfGenerated, eventType, issue: { id }, changelog }, { jira, decisions, conflicts }) => {
  if (selfGenerated) return;
  // D-7: every new issue, after that only changes to these fields.
  if (eventType === 'avi:jira:updated:issue' && !changelog.items.some((i) => CHECKED_FIELDS.includes(i.fieldId ?? i.field))) return;
  const issue = await jira.getIssueText(id);
  if (!issue || issue.fields.security) return;

  const { project, summary, description, labels, components } = issue.fields;
  const rows = await conflicts.listForIssue(issue.id);
  const dismissed = new Set(rows.filter((r) => r.status !== 'open').map((r) => r.decisionId));
  const found = findCandidates(
    {
      id: issue.id,
      labels,
      components: components.map((c) => c.name),
      text: `${summary}\n${description ? plainText(description, ['mention']) : ''}`,
    },
    (await decisions.listForProject(project.id)).filter((d) => !dismissed.has(d.commentId)),
  );

  // An edit made while this run was reading has its own event, and that run writes.
  const latest = await jira.getIssueText(id);
  if (!latest || inputs(latest) !== inputs(issue)) return;

  // shortcut: two runs for one issue can overlap and leave a stale row; the next edit removes it.
  const wanted = new Set(found.map((d) => d.commentId));
  for (const row of rows) {
    if (row.status === 'open' && !wanted.has(row.decisionId)) await conflicts.remove(issue.id, row.decisionId);
  }
  for (const { commentId } of found) {
    if (rows.some((r) => r.decisionId === commentId)) continue;
    await conflicts.set({
      issueId: issue.id,
      issueKey: issue.key,
      projectId: project.id,
      decisionId: commentId,
      status: 'open',
      createdAt: new Date().toISOString(),
    });
  }
};
