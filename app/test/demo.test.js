import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ISSUES, commentText, deleteDemo, seedDemo } from '../src/domain/demo.js';

const answers = JSON.parse(readFileSync(new URL('./fixtures/seed-v2-answers.json', import.meta.url), 'utf8'));
const DECISIONS = ISSUES.flatMap((i) => i.comments).filter((c) => c.text).length;
const COMMENTS = ISSUES.flatMap((i) => i.comments).length;
const input = { projectId: 'p1', projectKey: 'DESIGN', accountId: 'u1' };

// A small Jira and entity store in memory. `real` holds issues the app did not make.
const world = ({ allowed = true, canDelete = true, real = [], refuse = null, secured = false, epics = true, canFinish = true } = {}) => {
  const issues = new Map(real.map((i) => [i.id, i]));
  const comments = new Map();
  const log = { deleted: [], created: 0, refuse };
  let next = 100;
  const rows = { decisions: new Map(), conflicts: new Map(), dismissals: new Map(), suggestions: new Map(), demo: new Map() };
  const jira = {
    getProject: async () => ({
      issueTypes: [{ id: '5', subtask: true, hierarchyLevel: -1 }, { id: '10', subtask: false, hierarchyLevel: 0 }, ...(epics ? [{ id: '11', subtask: false, hierarchyLevel: 1 }] : [])],
    }),
    createIssue: async ({ project, summary, description, labels, issuetype, parent }) => {
      if (!allowed) return null;
      if (log.refuse && log.created >= log.refuse) return null;
      log.created += 1;
      const id = String(next++);
      issues.set(id, {
        id,
        key: `${project.key}-${id}`,
        fields: { project: { id: 'p1' }, summary, description, labels, components: [], security: secured ? { id: '1' } : null, issuetype, parent },
      });
      return { id, key: `${project.key}-${id}` };
    },
    addComment: async (issueId, body) => {
      const id = String(next++);
      comments.set(id, { id, body, author: { accountId: 'u1' }, created: '2026-12-18T10:00:00.000+0700', updated: '2026-12-18T10:00:00.000+0700' });
      return { id };
    },
    linkIssues: async (inwardId, outwardId) => {
      const child = issues.get(inwardId);
      child.fields.issuelinks = [...(child.fields.issuelinks ?? []), { outwardIssue: { id: outwardId } }];
      return true;
    },
    getComment: async (issueId, commentId) => comments.get(commentId) ?? null,
    getIssue: async (id) => issues.get(id) ?? null,
    getIssueText: async (id) => issues.get(id) ?? null,
    finishIssue: async (id) => {
      if (!canFinish) return false;
      issues.get(id).fields.status = { statusCategory: { key: 'done' } };
      return true;
    },
    deleteIssue: async (id) => {
      if (!canDelete) return false;
      log.deleted.push(id);
      issues.delete(id);
      return true;
    },
  };
  const keyOf = (r) => `${r.issueId}-${r.decisionId}`;
  const decisions = {
    get: async (id) => rows.decisions.get(id),
    set: async (id, d) => void rows.decisions.set(id, d),
    remove: async (id) => void rows.decisions.delete(id),
    listForIssue: async (issueId) => [...rows.decisions.values()].filter((d) => d.issueId === issueId),
    listForProject: async (projectId) => [...rows.decisions.values()].filter((d) => d.projectId === projectId),
  };
  const conflicts = {
    set: async (r) => void rows.conflicts.set(keyOf(r), r),
    remove: async (issueId, decisionId) => void rows.conflicts.delete(`${issueId}-${decisionId}`),
    listForIssue: async (issueId) => [...rows.conflicts.values()].filter((r) => r.issueId === issueId),
    listForProject: async (projectId) => [...rows.conflicts.values()].filter((r) => r.projectId === projectId),
  };
  const dismissals = {
    remove: async (issueId, decisionId) => void rows.dismissals.delete(`${issueId}-${decisionId}`),
    listForIssue: async (issueId) => [...rows.dismissals.values()].filter((r) => r.issueId === issueId),
  };
  const suggestions = {
    get: async (commentId) => rows.suggestions.get(commentId),
    add: async (row) => !rows.suggestions.has(row.commentId) && !!rows.suggestions.set(row.commentId, row),
    remove: async (commentId) => void rows.suggestions.delete(commentId),
    listForIssue: async (issueId) => [...rows.suggestions.values()].filter((r) => r.issueId === issueId),
  };
  const demo = {
    list: async (projectId) => rows.demo.get(projectId) ?? [],
    add: async (projectId, id) => void rows.demo.set(projectId, [...(rows.demo.get(projectId) ?? []), id]),
    remove: async (projectId, id) => void rows.demo.set(projectId, (rows.demo.get(projectId) ?? []).filter((x) => x !== id)),
  };
  return { deps: { jira, decisions, conflicts, dismissals, suggestions, demo }, issues, rows, log, comments };
};

const demoIssues = (w) => [...w.issues.values()].filter((i) => i.fields.labels.includes('dh-demo'));
const issueKeyOf = (w, summaryStart) => demoIssues(w).find((i) => i.fields.summary.startsWith(summaryStart)).key;

test('seed creates labelled issues and comments, and stores the decisions with a supersede pair', async () => {
  const w = world();
  const result = await seedDemo(input, w.deps);
  assert.equal(result.issues.length, ISSUES.length);
  assert.equal(demoIssues(w).length, ISSUES.length);
  assert.equal(w.comments.size, COMMENTS);
  assert.ok(demoIssues(w).every((i) => i.fields.project.id === 'p1'));

  const stored = [...w.rows.decisions.values()];
  const byText = (start) => stored.find((d) => d.text.startsWith(start));
  assert.equal(stored.length, DECISIONS);
  const flat = byText('Retry failed webhooks every minute');
  const backoff = byText('Retry failed webhooks with exponential backoff');
  assert.equal(flat.status, 'superseded');
  assert.equal(flat.supersededBy, backoff.commentId);
  assert.equal(backoff.status, 'active');
  const rest = byText('Use REST, not GraphQL');
  assert.equal(rest.status, 'active');
  assert.ok(rest.reason);
  assert.equal(rest.projectId, 'p1');
  // The demo label would make every demo issue match every decision.
  assert.ok(stored.every((d) => !d.labels.includes('dh-demo')));
  assert.deepEqual(rest.labels, ['api']);
});

test('seed leaves an open conflict on the issue that goes against an active decision, and none against a superseded one', async () => {
  const w = world();
  await seedDemo(input, w.deps);
  const rest = [...w.rows.decisions.values()].find((d) => d.text.startsWith('Use REST'));
  const flat = [...w.rows.decisions.values()].find((d) => d.text.startsWith('Retry failed webhooks every minute'));
  const rows = [...w.rows.conflicts.values()];
  const graphql = rows.find((r) => r.issueKey === issueKeyOf(w, 'Add a GraphQL endpoint'));
  assert.equal(graphql.decisionId, rest.commentId);
  assert.equal(graphql.projectId, 'p1');
  assert.ok(rows.every((r) => r.decisionId !== flat.commentId));
});

test('seed twice leaves one set, and delete then seed works', async () => {
  const w = world();
  await seedDemo(input, w.deps);
  await seedDemo(input, w.deps);
  const conflicts = w.rows.conflicts.size;
  assert.equal(demoIssues(w).length, ISSUES.length);
  assert.equal(w.rows.decisions.size, DECISIONS);
  assert.ok(conflicts > 0);
  assert.equal(w.log.deleted.length, ISSUES.length);

  await deleteDemo(input, w.deps);
  assert.equal(demoIssues(w).length, 0);
  assert.equal(w.rows.decisions.size, 0);
  assert.equal(w.rows.conflicts.size, 0);
  await seedDemo(input, w.deps);
  assert.equal(demoIssues(w).length, ISSUES.length);
  assert.equal(w.rows.decisions.size, DECISIONS);
  assert.equal(w.rows.conflicts.size, conflicts);
});

test('every seeded comment has an expected answer and every answer a seeded comment', () => {
  assert.deepEqual(answers.issues.map((i) => i.summary), ISSUES.map((i) => i.summary));
  for (const issue of ISSUES) {
    const expected = answers.issues.find((i) => i.summary === issue.summary);
    assert.deepEqual(expected.comments.map((c) => c.text), issue.comments.map(commentText));
  }
  const labels = ['decision', 'not-decision', 'chat'];
  const all = answers.issues.flatMap((i) => i.comments);
  assert.ok(all.every((c) => labels.includes(c.label) && (c.label === 'decision') === Boolean(c.decision)));
  // Each expected conflict names a decision of the answers.
  const decisions = all.map((c) => c.decision);
  assert.ok(answers.issues.flatMap((i) => i.conflictsWith).every((d) => decisions.includes(d)));
});

test('seed makes an epic with a child under it and moves the Done tickets, which are then not checked', async () => {
  const w = world();
  await seedDemo(input, w.deps);
  const named = (start) => demoIssues(w).find((i) => i.fields.summary.startsWith(start));
  const epic = named('Platform data storage');
  assert.equal(epic.fields.issuetype.id, '11');
  assert.equal(named('Add Mongo cache layer').fields.parent.id, epic.id);
  assert.equal(named('Add Mongo cache layer').fields.issuetype.id, '10');
  assert.equal(named('Add Mongo cache layer').fields.issuelinks, undefined);
  for (const start of ['Move logging', 'Prototype a GraphQL gateway']) assert.equal(named(start).fields.status.statusCategory.key, 'done');
  // The GraphQL spike goes against the REST decision, and a Done ticket gets no warning.
  assert.ok([...w.rows.conflicts.values()].every((r) => r.issueKey !== named('Prototype a GraphQL gateway').key));
});

test('a project with no Epic type or no way to Done still gets the whole seed', async () => {
  const w = world({ epics: false, canFinish: false });
  const result = await seedDemo(input, w.deps);
  assert.equal(result.issues.length, ISSUES.length);
  assert.ok(demoIssues(w).every((i) => i.fields.parent === undefined && i.fields.issuetype.id === '10'));
  // The child of the epic is linked to it instead, and the check sees the epic decision through that link (#115).
  const named = (summary) => demoIssues(w).find((i) => i.fields.summary === summary);
  const epic = named('Platform data storage');
  const child = named('Add Mongo cache layer');
  assert.deepEqual(child.fields.issuelinks, [{ outwardIssue: { id: epic.id } }]);
  assert.ok([...w.rows.conflicts.values()].some((r) => r.issueKey === child.key));
});

test('a slow list of demo ids keeps every issue while the seed and the delete overlap', async () => {
  const w = world();
  const slow = () => new Promise((resolve) => setTimeout(resolve, 2));
  const { list } = w.deps.demo;
  // A read then a write with time in between, as the real store: two writers at once would lose an id.
  w.deps.demo.add = async (projectId, id) => {
    const before = await list(projectId);
    await slow();
    w.rows.demo.set(projectId, [...before, id]);
  };
  w.deps.demo.remove = async (projectId, id) => {
    const before = await list(projectId);
    await slow();
    w.rows.demo.set(projectId, before.filter((x) => x !== id));
  };
  await seedDemo(input, w.deps);
  assert.equal((await list('p1')).length, ISSUES.length);
  await deleteDemo(input, w.deps);
  assert.deepEqual(await list('p1'), []);
  assert.equal(demoIssues(w).length, 0);
});

test('delete on an empty project does nothing', async () => {
  const w = world();
  assert.deepEqual(await deleteDemo(input, w.deps), { deleted: 0 });
  assert.deepEqual(w.log.deleted, []);
});

test('delete removes the rows of the demo issues and the conflicts that point to their decisions', async () => {
  const w = world();
  await seedDemo(input, w.deps);
  const [demo] = demoIssues(w);
  const rest = [...w.rows.decisions.values()].find((d) => d.text.startsWith('Use REST'));
  w.rows.dismissals.set(`${demo.id}-x`, { issueId: demo.id, decisionId: 'x' });
  // A real issue holds a conflict with a demo decision.
  w.rows.conflicts.set(`1-${rest.commentId}`, { issueId: '1', issueKey: 'DESIGN-1', projectId: 'p1', decisionId: rest.commentId });
  await deleteDemo(input, w.deps);
  assert.equal(w.rows.decisions.size, 0);
  assert.equal(w.rows.conflicts.size, 0);
  assert.equal(w.rows.dismissals.size, 0);
});

test('delete takes only the issues the app made, even when others carry the label', async () => {
  const real = ['1', '2', '8'].map((n) => ({
    id: n,
    key: `DESIGN-${n}`,
    fields: { project: { id: 'p1' }, summary: `real ${n}`, labels: n === '2' ? ['api'] : [], components: [], security: null },
  }));
  // A person put the demo label on a real issue of the project and on one of another project.
  const spoofed = { id: '3', key: 'DESIGN-3', fields: { project: { id: 'p1' }, summary: 'real 3', labels: ['dh-demo'], components: [], security: null } };
  const otherProject = { id: '9', key: 'OTHER-1', fields: { project: { id: 'p2' }, summary: 'x', labels: ['dh-demo'], components: [] } };
  const w = world({ real: [...real, spoofed, otherProject] });
  const keep = { commentId: 'k1', issueId: '1', issueKey: 'DESIGN-1', projectId: 'p1', text: 'Keep', status: 'active', labels: [], components: [] };
  w.rows.decisions.set('k1', keep);
  w.rows.conflicts.set('2-k1', { issueId: '2', issueKey: 'DESIGN-2', projectId: 'p1', decisionId: 'k1' });
  w.rows.dismissals.set('8-k1', { issueId: '8', decisionId: 'k1' });

  await seedDemo(input, w.deps);
  await deleteDemo(input, w.deps);

  assert.deepEqual([...w.issues.keys()].sort(), ['1', '2', '3', '8', '9']);
  assert.ok(w.log.deleted.every((id) => Number(id) >= 100));
  assert.deepEqual([...w.rows.decisions.keys()], ['k1']);
  assert.deepEqual([...w.rows.conflicts.keys()], ['2-k1']);
  assert.deepEqual([...w.rows.dismissals.keys()], ['8-k1']);
  assert.deepEqual(w.rows.demo.get('p1'), []);
});

test('seed returns null when Jira refuses the app the first issue, and keeps nothing', async () => {
  const w = world({ allowed: false });
  assert.equal(await seedDemo(input, w.deps), null);
  assert.equal(w.log.created, 0);
  assert.deepEqual(w.log.deleted, []);
  assert.equal(w.rows.decisions.size, 0);
  assert.deepEqual(w.rows.demo.get('p1') ?? [], []);
});

test('seed stops when Jira refuses an issue, and the next seed starts clean', async () => {
  const w = world({ refuse: 2 });
  await assert.rejects(seedDemo(input, w.deps), /Jira refused/);
  assert.equal(demoIssues(w).length, 2);
  assert.equal(w.rows.conflicts.size, 0);

  w.log.refuse = null;
  assert.equal((await seedDemo(input, w.deps)).issues.length, ISSUES.length);
  assert.equal(demoIssues(w).length, ISSUES.length);
  assert.equal(w.rows.decisions.size, DECISIONS);
});

test('seed fails loudly when the project secures its issues, so no decision can be stored', async () => {
  const w = world({ secured: true });
  await assert.rejects(seedDemo(input, w.deps), /not stored/);
});

test('delete and seed return null when Jira refuses the app a delete, and the issues stay listed', async () => {
  const w = world();
  await seedDemo(input, w.deps);
  const before = demoIssues(w).length;
  w.deps.jira.deleteIssue = async () => false;
  assert.equal(await deleteDemo(input, w.deps), null);
  assert.equal(await seedDemo(input, w.deps), null);
  assert.equal(demoIssues(w).length, before);
  assert.equal(w.rows.demo.get('p1').length, before);
});

test('seed lists each issue it made, so delete can reach one made before a failure', async () => {
  const w = world({ refuse: 2 });
  await assert.rejects(seedDemo(input, w.deps), /Jira refused/);
  assert.equal(w.rows.demo.get('p1').length, 2);
});

test('seed on an empty project does not need the app to delete anything', async () => {
  const w = world({ canDelete: false });
  assert.equal((await seedDemo(input, w.deps)).issues.length, ISSUES.length);
});

// Delete says "run it again to finish", so a rerun after a failure must leave no stored row behind.
const failOnce = (target, name) => {
  let thrown = false;
  const original = target[name];
  target[name] = async (...args) => {
    if (!thrown) {
      thrown = true;
      throw new Error(`${name} failed`);
    }
    return original(...args);
  };
};

test('delete rerun after a storage failure leaves no decision or conflict row', async () => {
  const w = world();
  await seedDemo(input, w.deps);
  failOnce(w.deps.decisions, 'remove');
  await assert.rejects(deleteDemo(input, w.deps), /remove failed/);
  await deleteDemo(input, w.deps);
  assert.equal(demoIssues(w).length, 0);
  assert.equal(w.rows.decisions.size, 0);
  assert.equal(w.rows.conflicts.size, 0);
});

test('delete rerun after Jira refuses a later issue leaves no conflict row of an earlier one', async () => {
  const w = world();
  await seedDemo(input, w.deps);
  let calls = 0;
  const original = w.deps.jira.deleteIssue;
  w.deps.jira.deleteIssue = async (id) => {
    if (++calls === 2) throw new Error('Jira answered 500');
    return original(id);
  };
  await assert.rejects(deleteDemo(input, w.deps), /Jira answered 500/);
  w.deps.jira.deleteIssue = original;
  await deleteDemo(input, w.deps);
  assert.equal(demoIssues(w).length, 0);
  assert.equal(w.rows.decisions.size, 0);
  assert.equal(w.rows.conflicts.size, 0);
});
