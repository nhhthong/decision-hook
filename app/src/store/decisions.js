import { kvs } from '@forge/kvs';
import { all } from './all.js';

const decisions = () => kvs.entity('decision');

export const decisionStore = {
  get: (commentId) => decisions().get(commentId),
  set: (commentId, decision) => decisions().set(commentId, decision),
  remove: (commentId) => decisions().delete(commentId),
  listForIssue: async (issueId) => {
    // shortcut: first 100 decisions of one issue, page with the cursor when an issue can hold more.
    const { results } = await decisions().query().index('by-issue', { partition: [issueId] }).limit(100).getMany();
    return results.map((r) => r.value);
  },
  listForProject: (projectId) => all(() => decisions().query().index('by-project', { partition: [projectId] })),
};
