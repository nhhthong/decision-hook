import { kvs } from '@forge/kvs';
import { all } from './all.js';

const conflicts = () => kvs.entity('conflict');
const key = (issueId, decisionId) => `${issueId}-${decisionId}`;

export const conflictStore = {
  set: (row) => conflicts().set(key(row.issueId, row.decisionId), row),
  remove: (issueId, decisionId) => conflicts().delete(key(issueId, decisionId)),
  listForIssue: async (issueId) => {
    // shortcut: first 100 rows of one issue; a check keeps at most three, plus strays from overlapping runs.
    const { results } = await conflicts().query().index('by-issue', { partition: [issueId] }).limit(100).getMany();
    return results.map((r) => r.value);
  },
  listForProject: (projectId) => all(() => conflicts().query().index('by-project', { partition: [projectId] })),
};
