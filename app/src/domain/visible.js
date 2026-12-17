// D-3, D-6: the source issue may have been secured, moved or hidden since the capture.
export const sourceVisible = async (decision, projectId, jira) => {
  const source = await jira.getIssue(decision.issueId);
  return Boolean(source && !source.fields.security && source.fields.project.id === projectId);
};
