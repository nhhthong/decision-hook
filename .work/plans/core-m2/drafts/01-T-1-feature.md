# T-1: Capture a decision from a Decision: comment and list it on the issue panel

**Type:** feature
**Parent:** core-m2
**Requirements:** R11.1, R1.1, R1.3
**Blocked by:** None (can start immediately)
**Status:** ready
**New infrastructure:** Forge app decision-hook in app/, custom entity, comment trigger, node test runner
**Files:** app/, .gitignore
**Proof:** `node --test` in app/ exits 0; a `Decision:` comment on a dev-site issue shows on its issue panel
**Step:**
**Tracker:** #22
**Base:**
**Baseline:**

**What to build:** A person comments `Decision: ...` on an issue and sees the recorded decision on that issue.

- [ ] The app is registered, deployed to development and installed on the dev site
- [ ] The first line after `Decision:` is the decision, the rest is the reason (D-4)
- [ ] The panel lists decision, reason, decider, date, source issue, labels, components and status active
- [ ] Editing the comment updates the same decision; deleting it, or removing the prefix, keeps it (D-5)
- [ ] Nothing is stored from a restricted comment or an issue with a security level (D-6)
- [ ] A decision belongs to one project (D-3)

## Test plan (added by /dev:implement-ticket)

## Result
