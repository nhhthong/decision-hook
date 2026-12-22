// The one way a decision is written. The key is the comment id, so a second save replaces the first;
// a copy older than the stored one (a slower run) is dropped. Returns whether it wrote.
// shortcut: get and set are not atomic; use a conditional transaction if overlaps still show up.
export const saveDecision = async (store, decision) => {
  const existing = await store.get(decision.commentId);
  if (Date.parse(existing?.updatedAt) > Date.parse(decision.updatedAt)) return false;
  await store.set(decision.commentId, decision);
  return true;
};
