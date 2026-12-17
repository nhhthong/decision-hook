# 9: Forge LLM: list models and chat with a tool definition

**Type:** spike
**Parent:** e0-risk-spike
**Requirements:** R10.4
**Blocked by:** #5
**Status:** in-progress
**New infrastructure:** Forge LLM (llm module main-llm)
**Files:** spike/, SPIKE.md
**Proof:** SPIKE.md holds the model list and chat latency, or the exact payment error
**Step:** build
**Tracker:** https://github.com/nhhthong/decision-hook/issues/9
**Base:** a5925c7
**Baseline:**

**What to build:** Call list() and chat() with a tool definition forcing {conflict: boolean, reason: string}. If it fails for lack of a payment method, record the error and stop. Never enter payment details.

- [ ] Available models recorded
- [ ] Latency and errors of chat() recorded

## Test plan (added by /dev:implement-ticket)
Tier: check
Proof: the "Run LLM check" button on the Confluence page shows the model list, latency and tool arguments, or the exact error.

## Result
