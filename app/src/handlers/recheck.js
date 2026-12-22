import { Queue } from '@forge/events';
import { recheckDecision } from '../domain/recheck.js';
import { conflictStore } from '../store/conflicts.js';
import { decisionStore } from '../store/decisions.js';
import { dismissalStore } from '../store/dismissals.js';
import { jira } from './jira.js';
import { judgeTickets } from './llm.js';
import { retrying } from './retry.js';

const queue = new Queue({ key: 'recheck' });

// Called after a decision is saved. A queue that fails must not fail the save, so the error is only logged.
// One job at a time: every job spends model calls from the hourly budget of the site.
export const requestRecheck = async (decision) => {
  try {
    await queue.push({ body: { decisionId: decision.commentId, projectId: decision.projectId }, concurrency: { key: 'recheck', limit: 1 } });
  } catch (error) {
    console.warn(`Re-check not queued: ${error.message}`);
  }
};

export const onRecheck = retrying((event) =>
  recheckDecision(event.body, { jira, decisions: decisionStore, conflicts: conflictStore, dismissals: dismissalStore, judge: judgeTickets }),
);
