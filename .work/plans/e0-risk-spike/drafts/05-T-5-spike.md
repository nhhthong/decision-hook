# T-5: Forge LLM: list models and chat with a tool definition

**Type:** spike
**Parent:** e0-risk-spike
**Requirements:** R10.4
**Blocked by:** T-1
**Status:** ready
**New infrastructure:** Forge LLM (llm module main-llm)
**Files:** spike/, SPIKE.md
**Proof:** SPIKE.md holds the model list and chat latency, or the exact payment error
**Step:**
**Tracker:** #9
**Base:**
**Baseline:**

**What to build:** Call list() and chat() with a tool definition forcing {conflict: boolean, reason: string}. If it fails for lack of a payment method, record the error and stop. Never enter payment details.

- [ ] Available models recorded
- [ ] Latency and errors of chat() recorded

## Test plan (added by /dev:implement-ticket)

## Result
