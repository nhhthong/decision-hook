import { kvs } from '@forge/kvs';
import { all, firstPage } from './all.js';

const decisions = () => kvs.entity('decision');

export const decisionStore = {
  get: (commentId) => decisions().get(commentId),
  set: (commentId, decision) => decisions().set(commentId, decision),
  remove: (commentId) => decisions().delete(commentId),
  // shortcut: first 100 decisions of one issue, page with the cursor when an issue can hold more.
  listForIssue: (issueId) => firstPage(decisions().query().index('by-issue', { partition: [issueId] })),
  listForProject: (projectId) => all(() => decisions().query().index('by-project', { partition: [projectId] })),
};
