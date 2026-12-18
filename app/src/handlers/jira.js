import api, { route } from '@forge/api';

// null when the caller may not see it (restricted comment, secured issue) or it is gone.
const client = (as) => {
  const read = async (path, init) => {
    const response = await as().requestJira(path, init);
    if (response.status === 403 || response.status === 404) {
      console.warn(`Jira answered ${response.status}: nothing read`);
      return null;
    }
    if (!response.ok) throw new Error(`Jira answered ${response.status}`);
    return response.status === 204 ? null : response.json();
  };
  const send = (path, method, body) =>
    read(path, { method, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
  return {
    getProject: (key) => read(route`/rest/api/3/project/${key}`),
    createIssue: (fields) => send(route`/rest/api/3/issue`, 'POST', { fields }),
    addComment: (issueId, body) => send(route`/rest/api/3/issue/${issueId}/comment`, 'POST', { body }),
    // shortcut: the first 100 labelled issues; a demo set is three.
    findByLabel: async (projectKey, label) => {
      const jql = `project = "${projectKey}" AND labels = "${label}"`;
      return (await read(route`/rest/api/3/search/jql?jql=${jql}&fields=project,labels&maxResults=100`))?.issues ?? [];
    },
    // 404 is an issue already gone; any other refusal (403) is an error, not a skipped delete.
    deleteIssue: async (issueId) => {
      const response = await as().requestJira(route`/rest/api/3/issue/${issueId}`, { method: 'DELETE' });
      if (!response.ok && response.status !== 404) throw new Error(`Jira answered ${response.status}`);
    },
    getComment: (issueId, commentId) => read(route`/rest/api/3/issue/${issueId}/comment/${commentId}`),
    getIssue: (issueId) => read(route`/rest/api/3/issue/${issueId}?fields=project,labels,components,security`),
    getIssueText: (issueId) =>
      read(route`/rest/api/3/issue/${issueId}?fields=project,labels,components,security,summary,description`),
    canComment: async (issueId) =>
      Boolean((await read(route`/rest/api/3/mypermissions?issueId=${issueId}&permissions=ADD_COMMENTS`))?.permissions?.ADD_COMMENTS?.havePermission),
    canCreateAndComment: async (projectKey) => {
      const { CREATE_ISSUES, ADD_COMMENTS } = (await read(route`/rest/api/3/mypermissions?projectKey=${projectKey}&permissions=CREATE_ISSUES,ADD_COMMENTS`))?.permissions ?? {};
      return Boolean(CREATE_ISSUES?.havePermission && ADD_COMMENTS?.havePermission);
    },
    canDeleteIssues: async (projectKey) =>
      Boolean((await read(route`/rest/api/3/mypermissions?projectKey=${projectKey}&permissions=DELETE_ISSUES`))?.permissions?.DELETE_ISSUES?.havePermission),
    canAdminister: async (projectKey) =>
      Boolean((await read(route`/rest/api/3/mypermissions?projectKey=${projectKey}&permissions=ADMINISTER_PROJECTS`))?.permissions?.ADMINISTER_PROJECTS?.havePermission),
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
