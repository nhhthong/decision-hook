import { chat } from '@forge/llm';
import { extractDecision } from '../domain/extract.js';
import { rerank } from '../domain/rerank.js';
import { sourceVisible } from '../domain/visible.js';
import { llmBudget } from '../store/llmBudget.js';
import { jira } from './jira.js';

// The trigger has 25 s; the model gets 10 of them.
const LLM_TIMEOUT_MS = 10_000;

// The two model steps, wired to the platform: they share the hourly budget of the site (D-49).
export const judge = (issue, candidates) =>
  rerank(issue, candidates, {
    budget: llmBudget,
    visible: (decision) => sourceVisible(decision, issue.projectId, jira),
    chat,
    timeoutMs: LLM_TIMEOUT_MS,
  });

export const extract = (text) => extractDecision(text, { chat, budget: llmBudget, timeoutMs: LLM_TIMEOUT_MS });
