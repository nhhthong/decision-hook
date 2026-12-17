# T-2: MCP tool on production and Claude Code connection

**Type:** spike
**Parent:** e0-risk-spike
**Requirements:** R10.2
**Blocked by:** T-1
**Status:** ready
**New infrastructure:** rovo:mcp module, production environment
**Files:** spike/, SPIKE.md
**Proof:** Claude Code calls the echo tool and receives the correct result; SPIKE.md records the output
**Step:**
**Tracker:** #6
**Base:**
**Baseline:**

**What to build:** One rovo:mcp echo tool running as the app, deployed to production, called from Claude Code. Ask before the production deploy; the user enables the tool in Connected apps and accepts OAuth.

- [ ] Records which endpoint path works: /forge/<appId> or /forge/v1/{appId}
- [ ] Records whether the invocation carries the caller accountId
- [ ] Records whether it still works with Rovo turned off

## Test plan (added by /dev:implement-ticket)

## Result
