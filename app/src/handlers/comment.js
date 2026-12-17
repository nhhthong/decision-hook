import { captureComment, markCommentDeleted } from '../domain/capture.js';
import { decisionStore } from '../store/decisions.js';
import { jira } from './jira.js';
import { retrying } from './retry.js';

export const onComment = retrying((event) => captureComment(event, { jira, store: decisionStore }));
export const onCommentDeleted = retrying((event) => markCommentDeleted(event, { store: decisionStore }));
