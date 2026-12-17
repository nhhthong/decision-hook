import { kvs } from '@forge/kvs';

const decisions = () => kvs.entity('decision');

export const decisionStore = {
  get: (commentId) => decisions().get(commentId),
  set: (commentId, decision) => decisions().set(commentId, decision),
  listForIssue: async (issueId) => {
    // shortcut: first 100 decisions of one issue, page with the cursor when an issue can hold more.
    const { results } = await decisions().query().index('by-issue', { partition: [issueId] }).limit(100).getMany();
    return results.map((r) => r.value);
  },
  listForProject: async (projectId) => {
    const all = [];
    let cursor;
    do {
      let query = decisions().query().index('by-project', { partition: [projectId] }).limit(100);
      if (cursor) query = query.cursor(cursor);
      const { results, nextCursor } = await query.getMany();
      all.push(...results.map((r) => r.value));
      cursor = nextCursor;
    } while (cursor);
    return all;
  },
};
