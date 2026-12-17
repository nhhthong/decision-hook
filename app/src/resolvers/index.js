import Resolver from '@forge/resolver';
import { panelData } from '../domain/panel.js';
import { jira } from '../handlers/jira.js';
import { conflictStore } from '../store/conflicts.js';
import { decisionStore } from '../store/decisions.js';

const resolver = new Resolver();

// The issue comes from the app context, so a viewer only reads the issue they are on.
resolver.define('list', ({ context }) =>
  panelData(
    { issueId: context.extension.issue.id, projectId: context.extension.project.id },
    { decisions: decisionStore, conflicts: conflictStore, jira },
  ),
);

export const handler = resolver.getDefinitions();
