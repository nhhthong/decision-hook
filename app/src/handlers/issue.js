import { checkIssue } from '../domain/check.js';
import { conflictStore } from '../store/conflicts.js';
import { decisionStore } from '../store/decisions.js';
import { dismissalStore } from '../store/dismissals.js';
import { jira } from './jira.js';
import { judge } from './llm.js';
import { retrying } from './retry.js';

export const onIssue = retrying((event) =>
  checkIssue(event, { jira, decisions: decisionStore, conflicts: conflictStore, dismissals: dismissalStore, rerank: judge }),
);
