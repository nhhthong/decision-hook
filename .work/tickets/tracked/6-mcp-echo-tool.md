# 6: MCP tool on production and Claude Code connection

**Type:** spike
**Parent:** e0-risk-spike
**Requirements:** R10.2
**Blocked by:** #5
**Status:** done
**New infrastructure:** rovo:mcp module, production environment
**Files:** spike/, SPIKE.md
**Proof:** Claude Code calls the echo tool and receives the correct result; SPIKE.md records the output
**Step:** close
**Tracker:** https://github.com/nhhthong/decision-hook/issues/6
**Base:** e03258e
**Baseline:**

**What to build:** One rovo:mcp echo tool running as the app, deployed to production, called from Claude Code. Ask before the production deploy; the user enables the tool in Connected apps and accepts OAuth.

- [x] Records which endpoint path works: /forge/<appId> or /forge/v1/{appId}
- [x] Records whether the invocation carries the caller accountId
- [ ] Records whether it still works with Rovo turned off

## Test plan (added by /dev:implement-ticket)
Tier: check (throwaway spike code). Proof: Claude Code calls the echo tool and receives the message back.

## Result
Development: Claude Code called dhook-echo and got the message back; hasAccountId true; endpoint /forge/<appId> (D-12, D-13). Production: Claude Code called dhook-echo and got the message back; hasAccountId true. Verdict: VERIFIED for both environments.
ASK: deploy to production and defer the Rovo-off check -> yes (user, 2026-12-17; D-14). That criterion stays unticked, O-6 stays open.
Applied: none. skip: review: tier check.
ASK: development or production first -> development, then production once it works (user, 2026-12-17; asks again before production).
