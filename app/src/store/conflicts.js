import { kvs } from '@forge/kvs';
import { all, firstPage } from './all.js';

const conflicts = () => kvs.entity('conflict');
const key = (issueId, decisionId) => `${issueId}-${decisionId}`;

export const conflictStore = {
  set: (row) => conflicts().set(key(row.issueId, row.decisionId), row),
  remove: (issueId, decisionId) => conflicts().delete(key(issueId, decisionId)),
  // shortcut: first 100 rows of one issue; a check keeps at most three, plus strays from overlapping runs.
  listForIssue: (issueId) => firstPage(conflicts().query().index('by-issue', { partition: [issueId] })),
  listForProject: (projectId) => all(() => conflicts().query().index('by-project', { partition: [projectId] })),
};
