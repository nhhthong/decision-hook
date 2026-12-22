import { kvs } from '@forge/kvs';

// Comment checks the model has answered, by hash. The answer cannot change until a decision or the text does, so a day is enough.
export const checkedStore = {
  has: async (key) => Boolean(await kvs.get(`checked:${key}`)),
  add: (key) => kvs.set(`checked:${key}`, true, { ttl: { value: 1, unit: 'DAYS' } }),
};
