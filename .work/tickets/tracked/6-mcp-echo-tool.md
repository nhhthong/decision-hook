# 6: MCP tool on production and Claude Code connection

**Type:** spike
**Parent:** e0-risk-spike
**Requirements:** R10.2
**Blocked by:** #5
**Status:** in-progress
**New infrastructure:** rovo:mcp module, production environment
**Files:** spike/, SPIKE.md
**Proof:** Claude Code calls the echo tool and receives the correct result; SPIKE.md records the output
**Step:** build
**Tracker:** https://github.com/nhhthong/decision-hook/issues/6
**Base:** e03258e
**Baseline:**

**What to build:** One rovo:mcp echo tool running as the app, deployed to production, called from Claude Code. Ask before the production deploy; the user enables the tool in Connected apps and accepts OAuth.

- [ ] Records which endpoint path works: /forge/<appId> or /forge/v1/{appId}
- [ ] Records whether the invocation carries the caller accountId
- [ ] Records whether it still works with Rovo turned off

## Test plan (added by /dev:implement-ticket)
Tier: check (throwaway spike code). Proof: Claude Code calls the echo tool and receives the message back.

## Result
Development: Claude Code called dhook-echo and got the message back; hasAccountId true; endpoint /forge/<appId> (D-12, D-13). Open: production, Rovo turned off.
ASK: development or production first -> development, then production once it works (user, 2026-12-17; asks again before production).
