import { kvs } from '@forge/kvs';
import { all, firstPage } from './all.js';

const suggestions = () => kvs.entity('suggestion');

// One row per comment (key = comment id): a person's decision on it (approved: the row is gone, rejected: it stays) is kept.
export const suggestionStore = {
  get: (commentId) => suggestions().get(commentId),
  // Keeps the first row when two events for one comment meet, and a rejected one. True when this call made the row.
  add: async (row) => {
    try {
      await suggestions().set(row.commentId, row, { keyPolicy: 'FAIL_IF_EXISTS' });
      return true;
    } catch (error) {
      if (!(await suggestions().get(row.commentId))) throw error;
      return false;
    }
  },
  set: (row) => suggestions().set(row.commentId, row),
  remove: (commentId) => suggestions().delete(commentId),
  // shortcut: first 100 rows of one issue, pending and rejected together.
  listForIssue: (issueId) => firstPage(suggestions().query().index('by-issue', { partition: [issueId] })),
  listForProject: (projectId) => all(() => suggestions().query().index('by-project', { partition: [projectId] })),
};
