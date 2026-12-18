import { kvs } from '@forge/kvs';

// The ids of the demo issues this app made in a project. Delete removes only these: a label can be put on any issue by a person.
const key = (projectId) => `demo:issues:${projectId}`;

export const demoStore = {
  list: async (projectId) => (await kvs.get(key(projectId))) ?? [],
  add: async (projectId, id) => kvs.set(key(projectId), [...(await demoStore.list(projectId)), id]),
  remove: async (projectId, id) => kvs.set(key(projectId), (await demoStore.list(projectId)).filter((x) => x !== id)),
};
