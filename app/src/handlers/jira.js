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
  // The caller's own permission (asApp: the app's; asUser: the person's).
  const mine = async (path, permission) => Boolean((await read(path))?.permissions?.[permission]?.havePermission);
  // Another account's permission: the search lists the account only when it holds it.
  const theirs = async (accountId, path) => {
    const users = await read(path);
    return Boolean(Array.isArray(users) && users.some((u) => u.accountId === accountId));
  };
  const send = (path, method, body) =>
    read(path, { method, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
  return {
    getProject: (key) => read(route`/rest/api/3/project/${key}`),
    createIssue: (fields) => send(route`/rest/api/3/issue`, 'POST', { fields }),
    // A plain "Relates" link between two issues; false when Jira refuses it (201 has no body, so read() cannot tell).
    linkIssues: async (inwardId, outwardId) =>
      (
        await as().requestJira(route`/rest/api/3/issueLink`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: { name: 'Relates' }, inwardIssue: { id: inwardId }, outwardIssue: { id: outwardId } }),
        })
      ).ok,
    // false when the workflow offers no way to a Done status or Jira refuses it; the issue stays where it is.
    finishIssue: async (issueId) => {
      const found = await read(route`/rest/api/3/issue/${issueId}/transitions`);
      const done = found?.transitions?.find((t) => t.to?.statusCategory?.key === 'done');
      if (!done) return false;
      // 204 with no body on success, which read() turns into null: ask for the status itself.
      const moved = await as().requestJira(route`/rest/api/3/issue/${issueId}/transitions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transition: { id: done.id } }),
      });
      return moved.ok;
    },
    addComment: (issueId, body) => send(route`/rest/api/3/issue/${issueId}/comment`, 'POST', { body }),
    // 404 is an issue already gone; false is a refusal (403), anything else that fails is an error.
    deleteIssue: async (issueId) => {
      const response = await as().requestJira(route`/rest/api/3/issue/${issueId}`, { method: 'DELETE' });
      if (response.status === 403) return false;
      if (!response.ok && response.status !== 404) throw new Error(`Jira answered ${response.status}`);
      return true;
    },
    // JQL through the enhanced search; the first 50 issues only.
    searchIssues: async (jql) =>
      (await send(route`/rest/api/3/search/jql`, 'POST', { jql, maxResults: 50, fields: ['project', 'labels', 'components', 'security', 'summary', 'description', 'status'] }))?.issues ?? [],
    getComment: (issueId, commentId) => read(route`/rest/api/3/issue/${issueId}/comment/${commentId}`),
    getIssue: (issueId) => read(route`/rest/api/3/issue/${issueId}?fields=project,labels,components,security`),
    getIssueText: (issueId) =>
      read(route`/rest/api/3/issue/${issueId}?fields=project,labels,components,security,summary,description,status,parent,issuelinks`),
    canComment: (issueId) => mine(route`/rest/api/3/mypermissions?issueId=${issueId}&permissions=ADD_COMMENTS`, 'ADD_COMMENTS'),
    canAdminister: (projectKey) =>
      mine(route`/rest/api/3/mypermissions?projectKey=${projectKey}&permissions=ADMINISTER_PROJECTS`, 'ADMINISTER_PROJECTS'),
    canBrowseProject: (accountId, projectKey) =>
      theirs(accountId, route`/rest/api/3/user/permission/search?accountId=${accountId}&permissions=BROWSE_PROJECTS&projectKey=${projectKey}`),
    canCommentUser: (accountId, issueKey) =>
      theirs(accountId, route`/rest/api/3/user/permission/search?accountId=${accountId}&permissions=ADD_COMMENTS&issueKey=${issueKey}`),
  };
};

export const jira = client(() => api.asApp());
// The permissions of the person who asked, for anything answered to them.
export const jiraAsUser = client(() => api.asUser());
