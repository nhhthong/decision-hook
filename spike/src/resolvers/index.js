import { kvs } from '@forge/kvs';
import Resolver from '@forge/resolver';
import { llmCheck } from '../llm';
import { graphCheck } from '../graph';

const resolver = new Resolver();
const records = () => kvs.entity('dh-record');

// Spike for #8: the Jira panel writes one record, the Confluence page reads it.
resolver.define('save', async ({ context }) => {
  const record = { issueKey: context.extension.issue.key, savedAt: new Date().toISOString() };
  await records().set('latest', record);
  return record;
});

resolver.define('read', async () => (await records().get('latest')) ?? null);

resolver.define('llm', llmCheck);
resolver.define('graph', graphCheck);

export const handler = resolver.getDefinitions();
