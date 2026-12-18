import { kvs } from '@forge/kvs';

// App storage belongs to one installation, so a setting here is per site.
const RERANK = 'settings:rerank';

export const settingsStore = {
  // Off until someone turns it on.
  rerankOn: async () => (await kvs.get(RERANK)) === true,
  setRerank: (on) => kvs.set(RERANK, on === true),
};
