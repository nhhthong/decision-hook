# Spike findings

## 1. Hello-world (#5)

Status: deployed and installed; panel rendering not yet seen; `app.rovo` not yet deployed.

| Step | Command | Result | Time |
|---|---|---|---|
| Create | `forge create -t jira-issue-panel-ui-kit -d spike -s <developer-space-id> -y decision-hook-spike` | app registered, three environments | 203 s |
| Deploy | `forge deploy -e development --non-interactive` | version 2.0.0 deployed | 43 s |
| Install | `forge install --demo-site -p jira -e development --confirm-scopes --non-interactive` | installed on the dev site, Up-to-date | 54 s |

Findings:

- `forge create` requires a Developer Space; only the account owner can create one.
- CLI 14.2.0 rejects the template's own `nodejs26.x` runtime and `app.rovo` ("app should NOT have additional property 'rovo'"); `--no-verify` does not skip it. Deployed with `nodejs24.x` and without `app.rovo`.
- CLI 16.2.0 needs Node `^22.23.4 || ^24.22.1 || >=26.12.1` and keeps the login in a file, so it does not see a 14.2.0 login: `forge login` has to be run again.
