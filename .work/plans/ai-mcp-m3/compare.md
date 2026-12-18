# Comparison: ai-mcp-m3

## Rubric
- **Coverage**: every requirement (`R4.1`, `R4.3`, `R5.1`–`R5.6`) has a ticket whose `Proof` shows it done.
- **Grounding**: fewest assumptions with no source in `brief.md`.
- **Risk first**: MCP `rovo:mcp` + `asApp()` caller permission gate and endpoint connection sit in the earliest MCP tickets.
- **Slices**: each ticket is verifiable alone and fits one session.
- **Reuse**: builds on `list.js`, `candidates.js`, `record.js`, `visible.js`, `jira.js`, and `spike/src/mcp.js`.
- **Identity separation**: respects `D-20` (Rovo uses `asUser()`, MCP uses `asApp()` + caller permission check).

## Result
Backward planner did not produce `.work/plans/ai-mcp-m3/backward.md`; planned from `forward.md` and reordered to put the riskiest unknown (`rovo:mcp` + `asApp()` caller permission gate) first:
- `T-1`: `rovo:mcp` server + caller permission gate + `get_decisions_for` (`R5.1`, `R5.6`)
- `T-2`: `check_against_decisions` MCP tool (`R5.2`, `R5.6`, blocked by `T-1`)
- `T-3`: `record_decision` MCP tool (`R5.3`, `R5.6`, blocked by `T-1`)
- `T-4`: Complete Rovo why-answers with `supersededBy` (`R4.1`)
- `T-5`: Record a decision from Rovo chat (`R4.3`)
- `T-6`: Write `skill.md` and Claude Code connection guide (`R5.4`, blocked by `T-1`, `T-2`, `T-3`)
- `T-7`: Verify four-step MCP flow and fallback on dev site (`R5.5`, blocked by `T-1`, `T-2`, `T-3`, `T-6`)
