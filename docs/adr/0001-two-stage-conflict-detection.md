# Two-stage conflict detection

Rules pick candidates (shared component, shared label, or at least two shared keywords) and Forge LLM judges the top three; a "no" hides the candidate, and with the LLM switched off or failing the candidate is shown as a "possible conflict". Rules alone can tell that two texts are related but not that they contradict each other, and Rovo is not used because detection runs in the backend (Jira events, MCP), from which we found no way to call it.

## Considered Options

- Rules only: no cost or payment method, but many false alarms.
- LLM over every active decision: cost and run time grow with the number of decisions.
