import { plainText } from './decision.js';
import { findCandidates } from './candidates.js';
import { unverified } from './rerank.js';

// A move is checked too: D-3 keeps a decision inside its project.
const CHECKED_FIELDS = ['summary', 'description', 'labels', 'components', 'project', 'status'];

const inputs = ({ fields: f }) => JSON.stringify([f.project.id, f.security, f.summary, f.description, f.labels, f.components, f.status?.statusCategory?.key]);

// Keeps the open conflicts of an issue in step with what the issue says now.
// `rerank` is the LLM step (R7.1, D-49) and returns the conflicts to keep and whether the model checked them; the demo seed leaves it out
// and keeps the best rule matches, not verified.
export const checkIssue = async ({ selfGenerated, eventType, issue: { id }, changelog }, { jira, decisions, conflicts, dismissals, rerank = async (issue, candidates) => unverified(candidates) }) => {
  if (selfGenerated) return;
  // D-7 and D-49: every new issue, after that only changes to these fields.
  if (eventType === 'avi:jira:updated:issue' && !changelog.items.some((i) => CHECKED_FIELDS.includes(i.fieldId ?? i.field))) return;
  const issue = await jira.getIssueText(id);
  if (!issue || issue.fields.security) return;

  // D-49: a Done ticket is not checked; moving to Done clears its warnings, reopening checks it again.
  if (issue.fields.status?.statusCategory?.key === 'done') {
    for (const row of await conflicts.listForIssue(issue.id)) await conflicts.remove(issue.id, row.decisionId);
    return;
  }

  const { project, summary, description, labels, components } = issue.fields;
  const rows = await conflicts.listForIssue(issue.id);
  const dismissed = new Set((await dismissals.listForIssue(issue.id)).map((r) => r.decisionId));
  const text = `${summary}\n${description ? plainText(description, ['mention']) : ''}`;
  const candidates = findCandidates(
    { id: issue.id, labels, components: components.map((c) => c.name), text },
    (await decisions.listForProject(project.id)).filter((d) => !dismissed.has(d.commentId)),
  );
  // R7.1: before the check of the latest text below, so an edit made during the call is still caught.
  const { found, verified } = await rerank({ text, projectId: project.id }, candidates);

  // An edit made while this run was reading has its own event, and that run writes.
  const latest = await jira.getIssueText(id);
  if (!latest || inputs(latest) !== inputs(issue)) return;

  // shortcut: two runs for one issue can overlap and leave a stale row; the next edit removes it.
  const wanted = new Set(found.map((d) => d.commentId));
  for (const row of rows) {
    if (!wanted.has(row.decisionId)) await conflicts.remove(issue.id, row.decisionId);
  }
  for (const { commentId } of found) {
    // A row the model has not checked is written again once it has.
    if (rows.some((r) => r.decisionId === commentId && Boolean(r.unverified) === !verified)) continue;
    await conflicts.set({
      issueId: issue.id,
      issueKey: issue.key,
      projectId: project.id,
      decisionId: commentId,
      createdAt: new Date().toISOString(),
      ...(!verified && { unverified: true }),
    });
  }
};
