# Decision Hook: privacy policy

Decision Hook is an Atlassian Forge app for Jira. It is built for the Atlassian Codegeist 2026 hackathon and published by the VNJ developer account. This page says what the app stores, what it sends, and who can see it.

## Where your data stays

The app runs on Atlassian's Forge platform (Runs on Atlassian). It declares no external network access in its manifest (`app/manifest.yml` has no `permissions.external`). It does not send data to any server run by the developer or by a third party. The developer has no database of customer data.

## What the app stores

Data is kept in Forge hosted storage, separately for each installation (each Jira site).

| Record | Fields kept |
|---|---|
| Decision | text, reason, status, labels, components, issue id and key, project id, comment id, id of the person who wrote it, created and updated times, the decision that replaced it |
| Suggestion | text and reason of a suggested decision, status (pending, approved, rejected), issue id and key, project id, comment id, created time |
| Conflict | issue id and key, project id, decision id, status, created time |
| Dismissal | issue id, decision id, id of the person who clicked "Not a conflict", time |
| LLM counter | how many model calls the site made in the current hour; expires after 2 hours |
| Check marker | a hash of a comment that was checked, so it is not checked twice; expires after 1 day |

A decision is created when someone writes a comment that starts with `Decision:`, approves a suggestion in the issue panel (a comment that says a decision was made, or one proposed by an MCP client), records one through the Rovo agent, or supersedes one. A suggestion never counts until a person approves it. The app reads issue fields, comments and user ids through the Jira API with the scopes `read:jira-work`, `write:jira-work` and `read:jira-user`. It writes to Jira only for the demo data: the Seed demo data button creates demo issues and demo `Decision:` comments, and Delete demo data deletes those issues.

## What the app sends to an AI model

The app always uses a Claude model hosted by Atlassian through the Forge LLM module. There is no switch to turn this off in the app. Nothing goes to any other model or server. Four kinds of text go to the model:

- **Ticket text:** when an issue that is not Done is created or edited, its summary, description, labels and components, with up to 20 candidate decisions (those that share a label, a component or keywords, plus decisions of the parent epic and of directly linked issues). The model drops the candidates that do not conflict.
- **Comments:** a comment that says a decision was made ("we decided", "let's go with" and similar cues) goes to the model, which extracts the decision text and the reason. A comment on a ticket that is not Done also goes to the model when it shares at least two keywords with an active decision, to see whether it goes against that decision. Other comments are handled by rules and are not sent. A comment whose visibility is restricted is never read.
- **Decisions of other tickets:** when a decision is saved, the app searches open tickets of the same project that share its labels, components or keywords. It sends the decision and up to 10 tickets per call (summary, description, labels) to the model to see which ticket goes against it. Tickets with a security level are left out before anything is sent.
- **Decisions:** the decision text and reason travel with every call above.

Only decisions that the person viewing can see are sent: a decision is left out when its source comment is restricted, or when its issue is secured or moved. The site may make 100 model calls per hour; the app counts them. When a call fails, times out, gets a 429 or the hour's budget is used up, the app keeps the rule-based result (at most 3 candidates, marked "Not checked by the AI"), and a bulk check of open tickets stores nothing for that batch. A site admin can disable access to Atlassian-hosted AI models for the app in Atlassian Administration.

## Who can see decisions

- The panel, the project page and the Rovo agent show a decision only to a person who can see its source. A decision whose comment is restricted, or whose issue is secured or moved, is hidden from everyone who lacks access.
- The MCP tools `get-decisions-for` and `check-against-decisions` check that the caller can browse the project, then apply the same rule. A tool result goes to the MCP client the caller connected (for example Claude Code or Rovo). That client's own privacy terms apply to it. The MCP switch (**Expose tools to MCP-compatible apps**) is off until a site admin turns it on.

## Logs

Forge keeps function logs. The app writes diagnostic lines such as counts ("kept 2 of 3 candidates") and error messages. It does not write decision or issue text to the logs on purpose. A site admin can turn off the vendor's log access or download the logs in Atlassian Administration, under Connected apps.

## Removing your data

- **Demo data:** the Delete demo data button on the project page removes the issues and decisions that Seed demo data created.
- **Uninstall:** uninstalling the app stops all processing on that site. How long Atlassian keeps app storage after an uninstall is set by the Forge platform, not by this app; see Atlassian's Forge documentation.
- If the source comment of a decision is deleted in Jira, the app keeps the decision but marks it as coming from a deleted comment.

## Contact and changes

Questions or requests about data: open an issue at <https://github.com/nhhthong/decision-hook/issues>. This page is `PRIVACY.md` in the repository, and its history shows every change. Atlassian's own privacy policy does not cover this app; Atlassian's policy is at <https://www.atlassian.com/legal/privacy-policy>.
