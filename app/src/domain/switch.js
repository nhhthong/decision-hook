// R7.1: the LLM switch costs money and sends decision text to a model, so only a project administrator changes it.
// Returns the new state, or null when the person may not change it.
export const changeRerank = async ({ on, projectKey }, { jira, settings }) => {
  if (!(await jira.canAdminister(projectKey))) return null;
  await settings.setRerank(on === true);
  return settings.rerankOn();
};
