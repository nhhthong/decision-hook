# MCP tools run as the app, limited to one project

The MCP tools run with `asApp()` because `asUser()` from a third-party client can fail when the user has no consent entry for the app. App identity skips Jira's permission checks, so every tool requires a project key and checks that the caller can browse that project before reading or writing decisions.

## Consequences

The spike must show that an MCP invocation carries the caller's `accountId`. If it does not, stop and ask: the choice is then between exposing project decisions to any connected user and relying on `asUser()`.
