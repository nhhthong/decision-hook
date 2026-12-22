# 113: Remove Record decision; MCP record_decision suggests

**Type:** feature
**Parent:** decision-flow-v2
**Requirements:** R1.2, R5.3
**Blocked by:** #111
**Status:** done
**Tracker:** https://github.com/nhhthong/decision-hook/issues/113
**New infrastructure:** none (one new optional attribute `reason` on the `suggestion` entity)
**Files:** app/src/frontend/index.jsx, app/src/resolvers/index.js, app/src/domain/mcp.js, app/src/domain/suggest.js, app/src/domain/record.js, app/src/domain/visible.js, app/src/handlers/mcp.js, app/manifest.yml, skill.md, app/test/mcp.test.js
**Proof:** cd app && npm test; on dev, Claude Code calls record_decision and gets status pending, and the suggestion shows on the panel
**Step:** close
**Base:** c8bd352
**Baseline:** green: 182 pass

**What to build:** The panel no longer has a Record decision button, and decisions written by a coding agent wait for a person's approval.

- [x] The Record decision button and its resolver are removed; Supersede keeps its own form
- [x] Existing form: decisions stay and are still checked
- [x] record_decision creates a pending suggestion, returns status pending, and does not duplicate an identical pending one
- [x] The Rovo record action still records directly
- [x] The tool description tells agents the decision is pending review

## Test plan (added by /dev:implement-ticket)

Tier: full. `cd app && npm test` (test/mcp.test.js record_decision cases, test/suggest.test.js agent approve), `npm run lint`. On dev: call the MCP tool (or its function) and see the pending suggestion on the panel.

## Result

Goal: no Record decision button; a coding agent only proposes.
Changed: RecordForm and the `record` resolver removed; `record_decision` makes a pending suggestion (`mcp:<issueId>:<hash>` key, `reason` attribute added to `suggestion`), repeats add nothing, a rejected one returns rejected, a decision already recorded returns as active; Approve needs no comment for these; tool description, skill.md, README, PRIVACY and the MCP guide say pending.
Proof: `cd app && npm test` 203 pass, lint clean. Dev (app 4.11.0): `record-decision` through Claude Code returned `status: pending`; the same call again added no second row; the panel of DESIGN-93 showed one suggestion with its reason and no Record decision button; Approve made an active decision. VERIFIED. The tool description that Claude Code shows still came from the client cache of the old text: not re-read.
Decision: D-59. Applied: dev:test-plan, dev:test-tdd, dev:review-code (inline).
