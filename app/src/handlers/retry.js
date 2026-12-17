import { InvocationError, InvocationErrorCode } from '@forge/events';

// Forge delivers an event again only when the handler returns InvocationError (four times at most).
export const retrying = (run) => async (event) => {
  try {
    await run(event);
  } catch (error) {
    console.error(error);
    return new InvocationError({ retryAfter: 60, retryReason: InvocationErrorCode.FUNCTION_RETRY_REQUEST });
  }
};
