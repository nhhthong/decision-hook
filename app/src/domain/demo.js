import { captureComment } from './capture.js';
import { DEMO_LABEL } from './candidates.js';
import { checkIssue } from './check.js';
import { saveDecision } from './save.js';

// The list of demo ids is one stored value, read then written: runs one after the other, the rest of Seed and Delete overlap.
const inTurn = () => {
  let last = Promise.resolve();
  return (task) => (last = last.then(task));
};

const doc = (...lines) => ({
  type: 'doc',
  version: 1,
  content: lines.map((text) => ({ type: 'paragraph', content: [{ type: 'text', text }] })),
});

// Spec 2.4 demo script, in English (D-10). The third issue goes against the REST decision of the first (shared label
// `api`). The second issue holds a supersede pair: the second comment replaces the first. A comment with `text` is posted as
// `Decision: <text>` (the optional `reason` follows on the next line); a comment with `say` is posted as it stands. The expected
// answer for each issue and comment is in test/fixtures/seed-v2-answers.json.
export const ISSUES = [
  {
    summary: 'Choose the API style for partner integrations',
    description: 'Partners ask how they should read our order data.',
    labels: ['api'],
    comments: [
      { text: 'Use REST, not GraphQL, for the public partner API', reason: 'Partners already cache REST responses and need stable URLs.' },
      { say: 'LGTM, thanks for writing this up.' },
      { say: 'Can you share the list of partners who call the order endpoint?' },
      { say: 'We agreed to use URL versioning (/v1/) for the REST API.' },
    ],
  },
  {
    summary: 'Retry failed payment webhooks',
    description: 'Webhooks to partners fail when their servers are down.',
    labels: ['payments'],
    comments: [
      { text: 'Retry failed webhooks every minute for one hour', reason: 'Partners asked for a quick recovery.' },
      {
        text: 'Retry failed webhooks with exponential backoff for 24 hours',
        reason: 'A flat one-minute retry overloaded partner servers during outages.',
        replacesPrevious: true,
      },
      { say: 'Thanks, this should stop the partner complaints.' },
    ],
  },
  {
    summary: 'Add a GraphQL endpoint for partner integrations',
    description: 'Build a GraphQL schema so partners can query orders and payments in a single request.',
    labels: ['api'],
    comments: [
      { say: 'Two partners asked for this in the last sync.' },
      { say: 'Agreed, but only if it does not delay the REST rollout.' },
    ],
  },
  {
    summary: 'Pick the CI provider',
    description: 'We need one place to run tests and builds for every pull request.',
    labels: ['ci'],
    comments: [
      { say: 'We decided to use GitHub Actions for CI, since the code already lives on GitHub.' },
      { say: 'We agreed to meet on Friday to review the pipeline.' },
      { text: 'Run end-to-end tests only on the main branch', reason: 'Full runs on every pull request take 40 minutes.' },
      { say: 'LGTM' },
      { say: "Let's go with Node 24 on all CI runners." },
    ],
  },
  {
    summary: 'Add a Jenkins job for nightly builds',
    description: 'Set up Jenkins so nightly builds run on the old build server.',
    labels: ['ci'],
    comments: [{ say: 'Is the Jenkins license still active?' }],
  },
  {
    summary: 'Design the login page',
    description: 'Design the login page for the partner portal.',
    labels: ['ui'],
    comments: [
      { say: 'Can you check the font size on small phones?' },
      { say: 'Agreed, thanks' },
      { text: 'Use the design system color tokens, no custom hex values', reason: 'Tokens keep dark mode and contrast fixes in one place.' },
      { say: "Let's go with a single sign-in button and no social logins for now." },
      { say: 'Does the button need an icon?' },
    ],
  },
  {
    summary: 'Use custom hex colors for the campaign banner',
    description: 'Marketing wants an exact brand orange (#FF6A00) on the banner.',
    labels: ['ui'],
    comments: [{ say: 'I will ask marketing which shade they need.' }, { say: 'Agreed, thanks for the heads up.' }],
  },
  {
    summary: 'Throttle API keys during traffic bursts',
    description: 'Protect the servers when one key sends too many requests.',
    labels: ['security'],
    comments: [
      { text: 'Limit each API key to 100 requests per minute', reason: 'Our largest partner peaks at 60 requests per minute.' },
      { say: 'We could use OAuth later, but nobody has decided anything yet.' },
      { say: 'Maybe we should switch to GraphQL someday.' },
      { say: 'Thanks for the quick review!' },
    ],
  },
  {
    summary: 'Store uploaded invoices',
    description: 'Customers upload PDF invoices that we must keep.',
    labels: ['storage'],
    comments: [
      { say: 'We decided to store invoices in S3, not on local disk.' },
      { say: 'Agreed to use server-side encryption for all invoice files.' },
      { say: 'Agreed, will do.' },
      { text: 'Keep invoice files for 7 years' },
      { say: 'Please add a test for files above 10 MB.' },
    ],
  },
  {
    summary: 'Cache uploaded invoices on the local disk',
    description: "Reading invoices from S3 is slow, so keep a copy on each web server's disk.",
    labels: ['storage'],
    comments: [{ say: 'How big are the files on average?' }, { say: 'We agreed to review the cache idea again after the load test.' }],
  },
  {
    summary: 'Evaluate a message queue for notifications',
    description: 'Find out whether notifications need a message queue.',
    labels: ['notifications'],
    comments: [
      { text: 'Defer the message queue until after the Q1 launch', reason: 'The team is fully booked until then.' },
      { say: 'Moving this to the backlog for now.' },
      { say: "Let's go with email only for the first release." },
      { say: "Not sure yet, let's discuss on Monday." },
    ],
  },
  {
    summary: 'Plan the sprint review meeting',
    description: 'Agenda and room for the sprint review.',
    labels: [],
    comments: [
      { say: 'We agreed to meet on Friday at 10:00 for the sprint review.' },
      { say: 'Can you book the big room?' },
      { say: 'Thanks all, see you there.' },
      { say: 'Agreed. Friday works for me.' },
    ],
  },
  // `epic` makes the issue an Epic, `parent` links it under the epic of that summary, `done` moves it to a Done status.
  // A project without an Epic type gets a plain issue and a "Relates" link to it instead of a parent (D-49 reads both); one without a way to Done is not moved. The seed does not fail.
  {
    summary: 'Platform data storage',
    description: 'Epic for every storage choice of the platform.',
    labels: ['database'],
    epic: true,
    comments: [{ text: 'Store everything in PostgreSQL, not MongoDB' }],
  },
  {
    summary: 'Add Mongo cache layer',
    description: 'Cache hot order data in MongoDB to speed up the order list.',
    labels: [],
    parent: 'Platform data storage',
    comments: [{ say: 'Can we reuse the existing Redis instead?' }],
  },
  {
    summary: 'Move logging to structured JSON',
    description: 'Every service logs in one format that the search tool can read.',
    labels: ['logging'],
    done: true,
    comments: [{ text: 'Log every line as JSON with a correlation id' }, { say: 'We decided to drop the plain text log files.' }],
  },
  {
    summary: 'Prototype a GraphQL gateway',
    description: 'Spike done last quarter.',
    labels: ['api'],
    done: true,
    comments: [],
  },
  // Second half of the demo (D-66): more areas, each with a decision and a ticket that goes against it, so a judge sees a project that has lived a while.
  {
    summary: 'Choose the authentication method for the partner portal',
    description: 'Partners must sign in to read their orders and invoices.',
    labels: ['auth'],
    comments: [
      { text: 'Use OAuth 2.0 with PKCE for partner portal sign-in', reason: 'Partners already run an identity provider.' },
      { say: 'LGTM.' },
      { say: 'We decided to keep refresh tokens for 30 days.' },
    ],
  },
  {
    summary: 'Add password login for partners',
    description: 'Partners without an identity provider need a username and password.',
    labels: ['auth'],
    comments: [{ say: 'Is this a request from sales?' }],
  },
  {
    summary: 'Set up error monitoring',
    description: 'We find out about backend errors from customers, not from alerts.',
    labels: ['observability'],
    comments: [
      { text: 'Send all backend errors to Sentry', reason: 'Alerts group errors by release.' },
      { say: 'Thanks, I will create the project today.' },
      { say: 'Can we also track front-end errors?' },
    ],
  },
  {
    summary: 'Add a self-hosted error tracker',
    description: 'Install a GlitchTip server to collect backend errors on our own hardware.',
    labels: ['observability'],
    comments: [{ say: 'Who would patch the server?' }],
  },
  {
    summary: 'Plan database migrations',
    description: 'Schema changes are applied by hand and nobody can undo them.',
    labels: ['database'],
    comments: [
      { text: 'Write every schema change as a reversible migration', reason: 'A bad deploy must be undone in minutes.' },
      { say: 'Agreed, will do.' },
      { say: 'We agreed to run migrations before the deploy, not after.' },
    ],
  },
  {
    summary: 'Drop a column directly in production',
    description: 'Run ALTER TABLE by hand to drop the legacy phone column in production.',
    labels: ['database'],
    comments: [{ say: 'It is only one column.' }],
  },
  {
    summary: 'Choose the email provider',
    description: 'Order receipts and password resets need a sender with good deliverability.',
    labels: ['email'],
    comments: [
      { text: 'Use Postmark for transactional email', reason: 'Deliverability reports are built in.' },
      { say: "Let's go with plain text receipts first." },
      { say: 'Does Postmark support EU data residency?' },
    ],
  },
  {
    summary: 'Send order receipts through SendGrid',
    description: 'We already have a SendGrid account from the old shop.',
    labels: ['email'],
    comments: [{ say: 'The account is on the free plan.' }],
  },
  {
    summary: 'Search for orders',
    description: 'Support needs to find an order by customer name or product.',
    labels: ['search'],
    comments: [
      { text: 'Use PostgreSQL full-text search, not Elasticsearch', reason: 'One less service to run.' },
      { say: 'Thanks for the quick decision.' },
    ],
  },
  {
    summary: 'Add an Elasticsearch cluster for order search',
    description: 'Run Elasticsearch to speed up order search.',
    labels: ['search'],
    comments: [{ say: 'How many nodes would we need?' }],
  },
  {
    summary: 'Mobile app launch',
    description: 'Epic for the first release of the mobile apps.',
    labels: ['mobile'],
    epic: true,
    comments: [{ text: 'Ship the iOS app first, Android after launch', reason: 'Most partners use iPhones.' }],
  },
  {
    summary: 'Build the Android app',
    description: 'Start the Android app with the same screens as the iOS app.',
    labels: [],
    parent: 'Mobile app launch',
    comments: [{ say: 'The design files are ready for both.' }],
  },
  {
    summary: 'Cache product images',
    description: 'Product pages load slowly because every image is fetched again.',
    labels: ['performance'],
    comments: [
      { text: 'Serve images from the CDN with a 1 hour cache', reason: 'We were not sure how often images change.' },
      {
        text: 'Serve images from the CDN with a 7 day cache',
        reason: 'Images rarely change and every cache miss costs money.',
        replacesPrevious: true,
      },
      { say: 'Thanks, that should save money.' },
    ],
  },
  {
    summary: 'Write the launch announcement',
    description: 'A short post for the partner newsletter.',
    labels: ['docs'],
    comments: [
      { say: 'We agreed to publish on Tuesday at 9:00.' },
      { say: 'Can you review the draft?' },
      { say: 'Thanks!' },
    ],
  },
  {
    summary: 'Move release notes to the wiki',
    description: 'Release notes live in the repository and nobody reads them there.',
    labels: ['docs'],
    done: true,
    comments: [{ text: 'Publish release notes on the wiki, not in the repository' }],
  },
  {
    summary: 'Add a feature flag service',
    description: 'We need to turn new features on for one partner at a time.',
    labels: ['release'],
    comments: [
      { text: 'Use environment variables for feature flags, no flag service', reason: 'We have four flags and one environment per team.' },
      { say: 'We could revisit this once there are more than ten flags.' },
    ],
  },
];

// The first line a comment shows, and its body.
export const commentText = (c) => c.say ?? `Decision: ${c.text}`;
export const commentDoc = (c) => doc(commentText(c), ...(c.reason ? [c.reason] : []));

const hideDemoLabel = (issue) =>
  issue && { ...issue, fields: { ...issue.fields, labels: issue.fields.labels.filter((l) => l !== DEMO_LABEL) } };

// Removes the demo issues this app made in the project (its own list, which a person cannot edit), their stored rows, and the
// conflicts that point to their decisions. jira is the app: the person needs no permission of their own. Returns null when Jira
// refuses the delete (the project gives the app no Delete Issues permission).
export const deleteDemo = async ({ projectId }, { jira, decisions, conflicts, dismissals, suggestions, demo }) => {
  const ids = await demo.list(projectId);
  const inProject = await conflicts.listForProject(projectId);
  const turn = inTurn();
  // One issue at a time would pass the 25 s a resolver has once the seed holds 16 issues.
  // Rows first, the Jira issue last: once the issue is gone a rerun could not tell which rows were its own.
  const refused = await Promise.all(
    ids.map(async (id) => {
      const own = await decisions.listForIssue(id);
      const ownIds = new Set(own.map((d) => d.commentId));
      const pointing = inProject.filter((c) => c.issueId === id || ownIds.has(c.decisionId));
      for (const c of pointing) await conflicts.remove(c.issueId, c.decisionId);
      for (const c of await conflicts.listForIssue(id)) await conflicts.remove(c.issueId, c.decisionId);
      for (const d of await dismissals.listForIssue(id)) await dismissals.remove(d.issueId, d.decisionId);
      for (const s of await suggestions.listForIssue(id)) await suggestions.remove(s.commentId);
      for (const d of own) await decisions.remove(d.commentId);
      if ((await jira.deleteIssue(id)) === false) return true;
      await turn(() => demo.remove(projectId, id));
      return false;
    }),
  );
  return refused.some(Boolean) ? null : { deleted: ids.length };
};

// Replaces the demo data of the project with a fresh set.
// shortcut: two presses at once can leave two sets; the next Seed or Delete removes both. Jira's triggers ignore what the app does itself, so the
// decision rows and conflicts are written here, the same way the comment and issue handlers write them.
// jira is the app. Returns null when Jira refuses the first issue (the project gives the app no Create Issues permission).
export const seedDemo = async ({ projectId, projectKey }, stores) => {
  const { jira, decisions, suggestions, demo } = stores;
  if ((await deleteDemo({ projectId }, stores)) === null) return null;

  const types = (await jira.getProject(projectKey))?.issueTypes ?? [];
  const type = types.find((t) => !t.subtask && t.hierarchyLevel !== 1) ?? types.find((t) => !t.subtask);
  if (!type) throw new Error('Jira refused: the project has no issue type for a task');
  const epicType = types.find((t) => t.hierarchyLevel === 1 && !t.subtask);
  // The demo label is bookkeeping: it must not make every decision match every demo issue.
  const reader = { ...jira, getIssue: async (id) => hideDemoLabel(await jira.getIssue(id)) };

  const parents = new Map();
  const turn = inTurn();
  // null when Jira refuses to create the issue.
  const seedOne = async ({ summary, description, labels, comments, epic, parent, done }) => {
    const issue = await jira.createIssue({
      project: { key: projectKey },
      issuetype: { id: (epic && epicType ? epicType : type).id },
      ...(parent && epicType && parents.get(parent) ? { parent: { id: parents.get(parent) } } : {}),
      summary,
      description: doc(description),
      labels: [DEMO_LABEL, ...labels],
    });
    if (!issue) return null;
    if (epic) parents.set(summary, issue.id);
    if (parent && !epicType && parents.has(parent)) await jira.linkIssues(issue.id, parents.get(parent));
    await turn(() => demo.add(projectId, issue.id));
    let previousId;
    for (const c of comments) {
      const comment = await jira.addComment(issue.id, commentDoc(c));
      if (!comment) throw new Error('Jira refused to add a demo comment');
      // Jira's triggers ignore what the app does itself, so a comment with a cue becomes a suggestion here, as it would from a person.
      await captureComment({ issue: { id: issue.id }, comment: { id: comment.id } }, { jira: reader, store: decisions, suggestions });
      if (c.say) continue;
      // Nothing is stored for a secured issue (D-6): say so instead of leaving a demo with no decisions.
      if (!(await decisions.get(comment.id))) throw new Error('The demo comment was not stored: the issue is secured or hidden');
      if (c.replacesPrevious) {
        const old = await decisions.get(previousId);
        await saveDecision(decisions, { ...old, status: 'superseded', supersededBy: comment.id, updatedAt: new Date().toISOString() });
      }
      previousId = comment.id;
    }
    if (done) await jira.finishIssue(issue.id);
    return issue;
  };

  // The first issue and the epics go first: a refusal on the first means no permission, and a child needs the id of its epic.
  // The rest overlap, since 16 issues one after the other pass the 25 s a resolver has.
  const early = ISSUES.filter((i, n) => n === 0 || i.epic);
  const made = new Map();
  for (const def of early) {
    const issue = await seedOne(def);
    if (!issue) {
      if (made.size === 0) return null;
      throw new Error('Jira refused to create a demo issue');
    }
    made.set(def, issue);
  }
  await Promise.all(
    ISSUES.filter((i) => !made.has(i)).map(async (def) => {
      const issue = await seedOne(def);
      if (!issue) throw new Error('Jira refused to create a demo issue');
      made.set(def, issue);
    }),
  );
  const created = ISSUES.map((def) => made.get(def));
  await Promise.all(created.map(({ id }) => checkIssue({ eventType: 'avi:jira:created:issue', issue: { id } }, { ...stores, jira })));
  return { issues: created.map((i) => i.key) };
};
