// The account of the person calling a Rovo action or an MCP tool; the platform sends it in one of two places.
export const callerId = (context) => context?.accountId ?? context?.principal?.accountId;
