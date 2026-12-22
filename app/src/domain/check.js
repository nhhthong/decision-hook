import { createHash } from 'node:crypto';
import { plainText } from './decision.js';
import { findCandidates } from './candidates.js';
import { unverified } from './rerank.js';
import { commentVisible } from './visible.js';

// A move is checked too: D-3 keeps a decision inside its project.
const CHECKED_FIELDS = ['summary', 'description', 'labels', 'components', 'project', 'status', 'parent', 'Parent', 'Link'];

// D-49: the parent epic and the issues linked directly (one level). A link can point either way.
const relatedIds = ({ fields: f }) => new Set([f.parent?.id, ...(f.issuelinks ?? []).map((l) => (l.outwardIssue ?? l.inwardIssue)?.id)].filter(Boolean));

const inputs = (issue) => {
  const f = issue.fields;
  return JSON.stringify([f.project.id, f.security, f.summary, f.description, f.labels, f.components, f.status?.statusCategory?.key, [...relatedIds(issue)]]);
};

const isDone = (issue) => issue.fields.status?.statusCategory?.key === 'done';

// Writes the conflicts the check found. A row the model has not checked is written again once it has.
const storeFound = async (conflicts, issue, rows, found, verified) => {
  for (const { commentId } of found) {
    if (rows.some((r) => r.decisionId === commentId && Boolean(r.unverified) === !verified)) continue;
    await conflicts.set({
      issueId: issue.id,
      issueKey: issue.key,
      projectId: issue.fields.project.id,
      decisionId: commentId,
      createdAt: new Date().toISOString(),
      ...(!verified && { unverified: true }),
    });
  }
};

// Keeps the open conflicts of an issue in step with what the issue says now.
// `rerank` is the LLM step (R7.1, D-49) and returns the conflicts to keep and whether the model checked them; the demo seed leaves it out
// and keeps the best rule matches, not verified.
export const checkIssue = async ({ selfGenerated, eventType, issue: { id }, changelog }, { jira, decisions, conflicts, dismissals, rerank = async (issue, candidates) => unverified(candidates) }) => {
  if (selfGenerated) return;
  // D-7 and D-49: every new issue, after that only changes to these fields. An update event with no changelog (seen on dev right after a create) names no changed field.
  if (eventType === 'avi:jira:updated:issue' && !changelog?.items?.some((i) => CHECKED_FIELDS.includes(i.fieldId ?? i.field))) return;
  const issue = await jira.getIssueText(id);
  if (!issue || issue.fields.security) return;

  // D-49: a Done ticket is not checked; moving to Done clears its warnings, reopening checks it again.
  if (isDone(issue)) {
    for (const row of await conflicts.listForIssue(issue.id)) await conflicts.remove(issue.id, row.decisionId);
    return;
  }

  const { project, summary, description, labels, components } = issue.fields;
  const rows = await conflicts.listForIssue(issue.id);
  const dismissed = new Set((await dismissals.listForIssue(issue.id)).map((r) => r.decisionId));
  const text = `${summary}\n${description ? plainText(description, ['mention']) : ''}`;
  const candidates = findCandidates(
    { id: issue.id, labels, components: components.map((c) => c.name), text, related: relatedIds(issue) },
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
  await storeFound(conflicts, issue, rows, found, verified);
};

// R2.1: a new comment on a ticket that is not Done is checked, but only when it is about a decision: at least two keywords in common
// (labels and components of the ticket say nothing about what the comment proposes), so chatter costs no model call.
// A comment never removes a conflict: the check of the ticket does. The hash of the text and the candidates skips a model call for a
// comment that was checked before (an edit of a comment that changed nothing, a delivery again after a failure).
export const checkComment = async (
  { selfGenerated, issue: { id: issueId }, comment: { id: commentId } },
  { jira, decisions, conflicts, dismissals, checked, rerank = async (issue, candidates) => unverified(candidates) },
) => {
  if (selfGenerated) return;
  const comment = await jira.getComment(issueId, commentId);
  // D-6: a restricted comment or internal note never reaches the model.
  if (!commentVisible(comment)) return;
  const issue = await jira.getIssueText(issueId);
  if (!issue || issue.fields.security || isDone(issue)) return;

  const { project, summary } = issue.fields;
  const text = plainText(comment.body, ['mention']).trim();
  const dismissed = new Set((await dismissals.listForIssue(issue.id)).map((r) => r.decisionId));
  const candidates = findCandidates(
    { id: issue.id, labels: [], components: [], text },
    (await decisions.listForProject(project.id)).filter((d) => !dismissed.has(d.commentId)),
  );
  if (candidates.length === 0) return;

  const hash = createHash('sha256').update(`${text}\n${candidates.map((d) => d.commentId).sort()}`).digest('hex').slice(0, 24);
  const key = `${issue.id}:${hash}`;
  if (await checked.has(key)) return;
  const { found, verified } = await rerank({ text: `${summary}\n\nComment:\n${text}`, projectId: project.id }, candidates);
  await storeFound(conflicts, issue, await conflicts.listForIssue(issue.id), found, verified);
  // Only a model answer is remembered: a fallback is tried again by the next delivery.
  if (verified) await checked.add(key);
};
