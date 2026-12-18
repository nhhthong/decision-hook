import { kvs } from '@forge/kvs';
import { all } from './all.js';

const dismissals = () => kvs.entity('dismissal');
const key = (issueId, decisionId) => `${issueId}-${decisionId}`;

export const dismissalStore = {
  // By key, which is current right after a write; an index query may lag.
  get: (issueId, decisionId) => dismissals().get(key(issueId, decisionId)),
  // Keeps the first person and time when two clicks meet.
  add: async (record) => {
    const id = key(record.issueId, record.decisionId);
    try {
      await dismissals().set(id, record, { keyPolicy: 'FAIL_IF_EXISTS' });
    } catch (error) {
      if (!(await dismissals().get(id))) throw error;
    }
  },
  remove: (issueId, decisionId) => dismissals().delete(key(issueId, decisionId)),
  listForIssue: (issueId) => all(() => dismissals().query().index('by-issue', { partition: [issueId] })),
};
