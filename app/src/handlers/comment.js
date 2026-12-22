import { captureComment, markCommentDeleted } from '../domain/capture.js';
import { checkComment } from '../domain/check.js';
import { checkedStore } from '../store/checked.js';
import { conflictStore } from '../store/conflicts.js';
import { decisionStore } from '../store/decisions.js';
import { dismissalStore } from '../store/dismissals.js';
import { suggestionStore } from '../store/suggestions.js';
import { jira } from './jira.js';
import { requestRecheck } from './recheck.js';
import { extract, judge } from './llm.js';
import { retrying } from './retry.js';

export const onComment = retrying((event) => captureComment(event, { jira, store: decisionStore, suggestions: suggestionStore, extract, recheck: requestRecheck }));
// A second trigger on the same event, so a failure of one step does not repeat the other and each has its own 25 s.
export const onCommentCheck = retrying((event) =>
  checkComment(event, { jira, decisions: decisionStore, conflicts: conflictStore, dismissals: dismissalStore, checked: checkedStore, rerank: judge }),
);
export const onCommentDeleted = retrying((event) => markCommentDeleted(event, { store: decisionStore }));
