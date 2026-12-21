import { chat } from '@forge/llm';
import { checkIssue } from '../domain/check.js';
import { rerank } from '../domain/rerank.js';
import { conflictStore } from '../store/conflicts.js';
import { decisionStore } from '../store/decisions.js';
import { dismissalStore } from '../store/dismissals.js';
import { sourceVisible } from '../domain/visible.js';
import { settingsStore } from '../store/settings.js';
import { jira } from './jira.js';
import { retrying } from './retry.js';

// The trigger has 25 s; the LLM gets 10 of them.
const LLM_TIMEOUT_MS = 10_000;
const rerankIfOn = (issue, candidates) =>
  rerank(issue, candidates, {
    enabled: settingsStore.rerankOn,
    visible: (decision) => sourceVisible(decision, issue.projectId, jira),
    chat,
    timeoutMs: LLM_TIMEOUT_MS,
  });

export const onIssue = retrying((event) =>
  checkIssue(event, { jira, decisions: decisionStore, conflicts: conflictStore, dismissals: dismissalStore, rerank: rerankIfOn }),
);
