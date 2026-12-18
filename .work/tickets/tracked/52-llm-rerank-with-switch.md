# 52: Optional LLM re-score of conflict candidates, with a switch and rules fallback

**Type:** feature
**Parent:** ui-optional-m4
**Requirements:** R7.1, R7.2
**Blocked by:** #50
**Status:** in-review
**Tracker:** https://github.com/nhhthong/decision-hook/issues/52
**New infrastructure:** `llm` module (`main-llm`, model `claude`) and package `@forge/llm`
**Files:** app/manifest.yml, app/package.json, app/src/domain/rerank.js, app/src/domain/check.js, app/src/handlers/issue.js, app/src/store/settings.js, app/src/resolvers/index.js, app/src/frontend/project.jsx, app/test/rerank.test.js, app/test/check.test.js
**Proof:** `cd app && npm test` passes: switch off makes no LLM call and gives today's result; an LLM that throws, times out, returns bad JSON or unknown ids gives exactly the rules result; on the dev site with the switch on and no payment method the panel still shows the rules conflicts and the log shows the LLM failure
**Step:** deliver
**Base:** cd652bd
**Baseline:** green (cd app && npm test: 111 pass; npm run lint clean)

**What to build:** A switch on the project page (default off). When on, the three rule candidates of an issue check are scored by the Forge LLM; the model may drop a candidate it judges not conflicting and never adds one. Off, or any failure, gives the rules result.

- [x] Only the three rule candidates are sent; the viewer never sees model text, only the kept decisions
- [x] One call per issue check with a hard timeout
- [x] The switch is per site and default off
- [ ] After the user adds a payment method (O-8) the same edit logs a successful call and the kept order follows the model
- [x] `@forge/llm` works from the trigger function, not only a resolver (checked on dev: N-38)

## Test plan (added by /dev:implement-ticket)

Tier: full (decision text goes to an LLM; changes which conflicts are stored)
Seams: `rerank(issue, candidates, { enabled, chat, timeoutMs })` in app/src/domain/rerank.js; `checkIssue(event, deps)` with the new dep `rerank` in app/src/domain/check.js; `settingsStore.rerankOn/setRerank` (thin kvs wrapper, no test: a two-line `kvs.get/set`; live check). The frontend switch and resolver are thin and proven by lint plus the live check.
Baseline: `cd app && npm test && npm run lint` at cd652bd -> green, 111 pass

| What | Kind | Proof | Expected value comes from |
|---|---|---|---|
| Switch off: zero `chat` calls, candidates returned unchanged | unit | rerank.test: "switch off makes no call" | ticket criterion, R7.1 |
| No candidates: zero calls | unit | rerank.test: "no candidates, no call" | ticket (only candidates are sent) |
| Model keeps all three, new order: result follows model order | unit | rerank.test: "kept order follows the model" | ticket criterion 4 |
| Model drops one: result has only the others | unit | rerank.test: "drops a candidate" | R7.1 |
| Model adds an unknown id -> rules result | unit | rerank.test: "unknown id" | ticket design (never adds) |
| Model returns a duplicated or missing id -> rules result | unit | rerank.test: "incomplete or duplicate" | ticket design (shape wrong -> rules) |
| Bad JSON / no tool call / wrong shape -> rules result | unit | rerank.test: "bad answer" | ticket Proof line |
| `chat` throws (402 no payment method) -> rules result, failure logged | unit | rerank.test: "throw" | ticket Proof line |
| `chat` never answers -> rules result after the timeout | unit | rerank.test: "timeout" (timeoutMs 20) | ticket Proof line |
| Switch read throws -> rules result | unit | rerank.test: "switch read fails" | ticket (any failure) |
| `arguments` as JSON string and as object both parse | unit | rerank.test: "arguments" | spike #9 (string), docs (object) |
| Only the three candidates and the issue text are sent; request names the tool | unit | rerank.test: "request content" | ticket criterion 1 |
| checkIssue with switch off stores today's rows | integration | check.test: all 9 existing tests with the identity `rerank` fake | existing tests (today's behaviour) |
| checkIssue stores only the kept decisions, in model order | integration | check.test: "re-score drops one" | R7.1 |
| checkIssue stores the rules rows when rerank returns them (fallback) | integration | check.test: "rules result when rerank gives it back" (covered by the existing tests above) | existing tests |
| Manifest and package valid | static | `forge lint` (approve MAJOR_VERSION_RULE) + `npm run lint` | R7.2 |

Not applicable:
- security/permission: no new scope, no new Jira endpoint; the viewer never gets model text (only decision ids are kept). Caller search: `findCandidates` callers are check.js:20 and mcp.js:74; only check.js changes, MCP stays rules-only (ticket scope is the issue check).
- concurrency: the existing "run that read an older text" guard (check.js) is kept, the LLM call sits before it so it covers the call.
- performance: no spec number for LLM latency.
- live (NOT run, needs approved deploy and O-8 payment method): switch persists; trigger can call `@forge/llm` (docs show web triggers do, none say trigger functions do not); no payment method -> panel shows rules conflicts and log shows the failure; model `claude-haiku-5-5` untried.

## Result

Goal: an optional Forge LLM step re-scores the three rule candidates of an issue check, behind a per-site switch (default off); off or any failure gives the rules result.

Changed: `rerank()` (app/src/domain/rerank.js) sends the issue text and the candidates in one `chat` call (model `claude-haiku-5-5`, tool `score_candidates`, 10 s hard timeout via Promise.race); keeps only rows with `conflict: true`, ordered by score (stable); an unknown, repeated or missing id, bad JSON, no tool call, a throw, a timeout or an unreadable switch returns the candidates array itself. `checkIssue` takes an optional `rerank` dep (default identity, so the demo seed stays rules-only) and calls it before the "latest text" guard. `settingsStore` (kvs key `settings:rerank`) holds the switch; resolvers `getRerank` / `setRerank`; a Toggle on the project page. Manifest: `llm` module `main-llm`, model `claude`. Package `@forge/llm ^1.1.2`.

Proof: `cd app && npm test && npm run lint` -> `ℹ tests 128`, `ℹ pass 128`, `ℹ fail 0`, eslint no output. `forge lint` -> only `MAJOR_VERSION_RULE` approval (expected). Verdict: VERIFIED for the code proof. NOT VERIFIED live (no deploy run): trigger calls `@forge/llm`; no payment method -> panel shows rules conflicts and log shows the failure; with a payment method the kept order follows the model; `claude-haiku-5-5` (listed ACTIVE, never tried in spike #9); `arguments` is a JSON string (spike) or an object (docs): both parsed.

Docs finding: Forge LLM limits say the default function timeout applies to inference; web triggers are documented as callers of `@forge/llm`; no page says product-event triggers cannot call it. Not proven on dev.

Review (dev:review-code, tier full), run by me inline, no sub-agents: Standards, Spec, Impact, Adversary, no Act-on findings. Adversary probes run with a script: late rejection after the timeout (no unhandled rejection), null score, null row, non-array `decisions`, empty `choices`, extra fields: all give the rules result or the intended keep. Safe because: `findCandidates` callers are check.js and mcp.js:74, only check.js changed; demo.js:110 calls `checkIssue` without `rerank`, so the default identity keeps its 6 tests green.
Consider: any project viewer can flip the site-wide switch (it costs money and sends decision text to the LLM); decision text of a restricted comment (D-6) is sent to the LLM, though the viewer never sees model text.

ASK: model choice -> `claude-haiku-5-5` (ACTIVE to 2027-10, $0.50/M in); the spike's haiku-4-5 may retire from 2026-10-15. Rejected: calling `list()` each run (extra call).
ASK: what a partial model answer means -> every candidate needs exactly one row, else rules result. Rejected: treating a left-out candidate as dropped or kept.
ASK: where the call sits in checkIssue -> before the latest-text guard, so an edit made during the call is still caught.

Applied: dev:test-plan, dev:test-tdd, dev:review-code (inline, no sub-agents), Forge docs search (llm module, API, limits, Toggle).
skip: dev:explore-why: no unfamiliar code.
