# T-7: Remove Record decision; MCP record_decision suggests

**Tracker:** #113
**Type:** feature
**Parent:** decision-flow-v2
**Requirements:** R1.2, R5.3
**Blocked by:** T-5
**Status:** ready
**New infrastructure:** none
**Files:** app/src/frontend/index.jsx, app/src/resolvers/index.js, app/src/domain/mcp.js, app/manifest.yml, skill.md, app/test/mcp.test.js
**Proof:** cd app && npm test; on dev, Claude Code calls record_decision and gets status pending, and the suggestion shows on the panel
**Step:**
**Base:**
**Baseline:**

**What to build:** The panel no longer has a Record decision button, and decisions written by a coding agent wait for a person's approval.

- [ ] The Record decision button and its resolver are removed; Supersede keeps its own form
- [ ] Existing form: decisions stay and are still checked
- [ ] record_decision creates a pending suggestion, returns status pending, and does not duplicate an identical pending one
- [ ] The Rovo record action still records directly
- [ ] The tool description tells agents the decision is pending review

## Test plan (added by /dev:implement-ticket)

## Result
