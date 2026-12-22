# E2E on the dev site

Run a real check on the development site with Claude in Chrome and the Forge CLI. Deploy with `forge deploy -e development --non-interactive` from `app/`; a deploy that adds an index needs about 5 minutes before the panel answers (N-14, N-28).

## Setup

- Use the one Chrome tab the session opened. The project page is `/jira/core/projects/<KEY>/apps/<app id>/<module id>`; an issue is `/browse/<KEY>-<n>`.
- Call Jira REST with `fetch` inside `javascript_tool`, and send the header `X-Atlassian-Token: no-check` on every write.
- Read logs with `forge logs -e development --since 3m`. The lines that matter: `LLM re-score kept n of m candidates`, `LLM extract: decision`, `LLM re-check kept n of m tickets`, `LLM budget of this hour is used up`.

## Traps

- The issue panel starts collapsed under Apps and collapses again after each navigation. Click the "Decision Hook DEV" row, scroll first.
- Demo issue keys change at every seed. Find a ticket by summary with `/rest/api/3/search/jql?jql=<jql>&fields=summary`.
- Seed and Delete leave issues without the `dh-demo` label (test tickets). Remove those by hand, and only after the user says yes.
- The Seed button reads "Seeding..." while it runs. Wait until it has shown "Seeding..." and then "Seed demo data" again; a poll that starts before the label changes ends at once. The result line reads "Created n demo issues".
- `javascript_tool` stops a call after about 45 s. Start a long loop with `window.__run = (async () => {...})()` and poll `window.__run` results in a later call.
- Output keys that contain words such as `auth` come back as `[BLOCKED: Sensitive key]`. Rename the key before returning it.
- `computer wait` takes at most 10 s.
- A blind click at fixed coordinates opens the wrong control when the layout shifts. Click by button text through `find` or a DOM query.

## Waits measured on 2026-12-22

| Step | Time |
|---|---|
| New ticket to conflict warning | about 11 s |
| Comment to suggested decision | about 10 s |
| Approve to re-check of open tickets | about 12 s |
| Seed of 32 issues (resolver limit 25 s) | 19 to 25 s |
| New index after deploy to ACTIVE | about 5 minutes |
