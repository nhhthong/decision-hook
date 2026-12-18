import api, { route } from '@forge/api';

// null when the caller may not see it (restricted comment, secured issue) or it is gone.
const client = (as) => {
  const read = async (path) => {
    const response = await as().requestJira(path);
    if (response.status === 403 || response.status === 404) {
      console.warn(`Jira answered ${response.status}: nothing read`);
      return null;
    }
    if (!response.ok) throw new Error(`Jira answered ${response.status}`);
    return response.json();
  };
  return {
    getProject: (key) => read(route`/rest/api/3/project/${key}`),
    getComment: (issueId, commentId) => read(route`/rest/api/3/issue/${issueId}/comment/${commentId}`),
    getIssue: (issueId) => read(route`/rest/api/3/issue/${issueId}?fields=project,labels,components,security`),
    getIssueText: (issueId) =>
      read(route`/rest/api/3/issue/${issueId}?fields=project,labels,components,security,summary,description`),
    canComment: async (issueId) =>
      Boolean((await read(route`/rest/api/3/mypermissions?issueId=${issueId}&permissions=ADD_COMMENTS`))?.permissions?.ADD_COMMENTS?.havePermission),
    canBrowseProject: async (accountId, projectKey) => {
      const users = await read(
        route`/rest/api/3/user/permission/search?accountId=${accountId}&permissions=BROWSE_PROJECTS&projectKey=${projectKey}`,
      );
      return Boolean(Array.isArray(users) && users.some((u) => u.accountId === accountId));
    },
    canCommentUser: async (accountId, issueKey) => {
      const users = await read(
        route`/rest/api/3/user/permission/search?accountId=${accountId}&permissions=ADD_COMMENTS&issueKey=${issueKey}`,
      );
      return Boolean(Array.isArray(users) && users.some((u) => u.accountId === accountId));
    },
  };
};

export const jira = client(() => api.asApp());
// The permissions of the person who asked, for anything answered to them.
export const jiraAsUser = client(() => api.asUser());
