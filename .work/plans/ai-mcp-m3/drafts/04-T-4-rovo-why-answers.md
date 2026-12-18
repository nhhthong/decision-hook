# T-4: Complete Rovo why-answers with superseded link

**Type:** feature
**Parent:** ai-mcp-m3
**Requirements:** R4.1
**Blocked by:** None (can start immediately)
**Status:** ready
**New infrastructure:** none
**Files:** app/src/domain/list.js, app/manifest.yml, app/test/list.test.js
**Proof:** `cd app && npm test && npm run lint` passes; asking Decision Hook in Rovo chat why a decision was made returns its reason, date, source issue, and replacement when superseded

**What to build:** A Jira user asks the Decision Hook Rovo agent why a decision was made and gets the reason, date, source issue, and what superseded it when replaced.

- [ ] `listDecisions` includes `supersededBy` (text/key when available) for superseded decisions
- [ ] Rovo agent prompt instructs answering "why" using `reason`, `date`, `issue`, and `supersededBy`
- [ ] Unit tests verify `supersededBy` is surfaced without leaking hidden decisions

## Test plan (added by /dev:implement-ticket)

## Result
