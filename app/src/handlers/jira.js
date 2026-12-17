import api, { route } from '@forge/api';

// null when the app may not see it (restricted comment, secured issue) or it is gone.
const read = async (path) => {
  const response = await api.asApp().requestJira(path);
  if (response.status === 403 || response.status === 404) {
    console.warn(`Jira answered ${response.status}: nothing read`);
    return null;
  }
  if (!response.ok) throw new Error(`Jira answered ${response.status}`);
  return response.json();
};

export const jira = {
  getComment: (issueId, commentId) => read(route`/rest/api/3/issue/${issueId}/comment/${commentId}`),
  getIssue: (issueId) => read(route`/rest/api/3/issue/${issueId}?fields=project,labels,components,security`),
  getIssueText: (issueId) =>
    read(route`/rest/api/3/issue/${issueId}?fields=project,labels,components,security,summary,description`),
};
