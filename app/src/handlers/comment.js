import api, { route } from '@forge/api';
import { InvocationError, InvocationErrorCode } from '@forge/events';
import { captureComment } from '../domain/capture.js';
import { decisionStore } from '../store/decisions.js';

// null when the app may not see it (restricted comment, secured issue) or it is gone.
const read = async (path) => {
  const response = await api.asApp().requestJira(path);
  if (response.status === 403 || response.status === 404) {
    console.warn(`Jira answered ${response.status}: nothing captured`);
    return null;
  }
  if (!response.ok) throw new Error(`Jira answered ${response.status}`);
  return response.json();
};

const jira = {
  getComment: (issueId, commentId) => read(route`/rest/api/3/issue/${issueId}/comment/${commentId}`),
  getIssue: (issueId) => read(route`/rest/api/3/issue/${issueId}?fields=project,labels,components,security`),
};

export const onComment = async (event) => {
  try {
    await captureComment(event, { jira, store: decisionStore });
  } catch (error) {
    // Forge delivers the event again only when the handler returns InvocationError (four times at most).
    console.error(error);
    return new InvocationError({ retryAfter: 60, retryReason: InvocationErrorCode.FUNCTION_RETRY_REQUEST });
  }
};
