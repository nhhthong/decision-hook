import { kvs } from '@forge/kvs';
import { all } from './all.js';

const dismissals = () => kvs.entity('dismissal');
const key = (issueId, decisionId) => `${issueId}-${decisionId}`;
const countKey = (decisionId) => `dismissals:count:${decisionId}`;

export const dismissalStore = {
  // By key, which is current right after a write; an index query may lag.
  get: (issueId, decisionId) => dismissals().get(key(issueId, decisionId)),
  // Keeps the first person and time when two clicks meet. True when this click made the row.
  add: async (record) => {
    const id = key(record.issueId, record.decisionId);
    try {
      await dismissals().set(id, record, { keyPolicy: 'FAIL_IF_EXISTS' });
      return true;
    } catch (error) {
      if (!(await dismissals().get(id))) throw error;
      return false;
    }
  },
  // D-50: how many tickets dismissed this decision. A counter, not an index: the row above is unique per ticket and decision.
  count: async (decisionId) => (await kvs.get(countKey(decisionId))) ?? 0,
  // shortcut: read then set is not atomic; two first-time clicks on one decision at once can count once.
  countUp: async (decisionId) => kvs.set(countKey(decisionId), (await dismissalStore.count(decisionId)) + 1),
  remove: (issueId, decisionId) => dismissals().delete(key(issueId, decisionId)),
  listForIssue: (issueId) => all(() => dismissals().query().index('by-issue', { partition: [issueId] })),
};
