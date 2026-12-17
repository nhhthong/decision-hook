// Spike for #10: one curated Teamwork Graph query, run as the user.
import api from '@forge/api';

// echo needs no data, so it separates "cannot call" from "nothing readable".
const query = `
query decisionHook_linkedPRs($workItemAri: ID!) {
  echo(myString: "ok")
  jiraWorkItemLinkedExternalPullRequests(id: $workItemAri, first: 25) {
    edges { node { ... on ExternalPullRequest { id title } } }
  }
}`;

export const graphCheck = async ({ context }) => {
  const started = Date.now();
  try {
    const workItemAri = `ari:cloud:jira:${context.cloudId}:issue/${context.extension.issue.id}`;
    const response = await api.asUser().requestTeamworkGraph(query, { workItemAri });
    const result = { status: response.status, body: await response.json(), ms: Date.now() - started };
    console.log(JSON.stringify({ status: result.status, ms: result.ms, errors: result.body.errors }));
    return result;
  } catch (error) {
    console.log(error.message);
    return { error: error.message, ms: Date.now() - started };
  }
};
