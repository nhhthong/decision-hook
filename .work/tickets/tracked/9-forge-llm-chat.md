# 9: Forge LLM: list models and chat with a tool definition

**Type:** spike
**Parent:** e0-risk-spike
**Requirements:** R10.4
**Blocked by:** #5
**Status:** done
**New infrastructure:** Forge LLM (llm module main-llm)
**Files:** spike/, SPIKE.md
**Proof:** SPIKE.md holds the model list and chat latency, or the exact payment error
**Step:** close
**Tracker:** https://github.com/nhhthong/decision-hook/issues/9
**Base:** a5925c7
**Baseline:**

**What to build:** Call list() and chat() with a tool definition forcing {conflict: boolean, reason: string}. If it fails for lack of a payment method, record the error and stop. Never enter payment details.

- [x] Available models recorded
- [x] Latency and errors of chat() recorded

## Test plan (added by /dev:implement-ticket)
Tier: check
Proof: the "Run LLM check" button on the Confluence page shows the model list, latency and tool arguments, or the exact error.

## Result
Goal: know whether Forge LLM can be called from the app, with which models and how fast. It can.
Changed: `llm` module, `spike/src/llm.js`, a button on the Confluence page, SPIKE.md section 5.
Proof: one click on the dev site returned the model list, `chatMs` 1137, `finish` tool_use, `conflict` true, no error. Verdict: VERIFIED.
ASK: run one billed Forge LLM call on the dev site? -> user agreed.
Follow-up: F7 should name its model (`claude-haiku-5-5` is listed, not tried) and parse `arguments` as JSON.
Applied: dev:test-plan. skip: review: tier check.
