// Every value of a custom entity index query, page by page.
export const all = async (query) => {
  const values = [];
  let cursor;
  do {
    const page = cursor ? query().cursor(cursor) : query();
    const { results, nextCursor } = await page.limit(100).getMany();
    values.push(...results.map((r) => r.value));
    cursor = nextCursor;
  } while (cursor);
  return values;
};
