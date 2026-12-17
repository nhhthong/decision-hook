// Spike for #6: names only, so no account id reaches logs or the MCP client.
export const echo = async (payload, context) => {
  const result = {
    message: payload.message,
    payloadKeys: Object.keys(payload ?? {}),
    payloadContextKeys: Object.keys(payload?.context ?? {}),
    contextKeys: Object.keys(context ?? {}),
    hasAccountId: Boolean(context?.accountId ?? context?.principal?.accountId),
  };
  console.log(JSON.stringify({ ...result, message: undefined }));
  return result;
};
