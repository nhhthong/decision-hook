import { kvs } from '@forge/kvs';

// D-49: the app pays for every model call, so a site may make this many in one hour (UTC). App storage belongs to one installation.
export const LLM_CALLS_PER_HOUR = 300;

const key = (now) => `llm:calls:${now.toISOString().slice(0, 13)}`;

export const llmBudget = {
  // True when the call may go ahead. A call that fails or is retried has been paid for, so it counts too.
  // shortcut: read then set is not atomic; overlapping checks can spend a few calls over the limit, use a conditional write if that costs real money.
  take: async (now = new Date()) => {
    const used = (await kvs.get(key(now))) ?? 0;
    if (used >= LLM_CALLS_PER_HOUR) return false;
    await kvs.set(key(now), used + 1, { ttl: { value: 2, unit: 'HOURS' } });
    return true;
  },
};
