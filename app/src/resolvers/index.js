import Resolver from '@forge/resolver';
import { decisionStore } from '../store/decisions.js';

const resolver = new Resolver();

// The issue comes from the app context, so a viewer only reads the issue they are on.
resolver.define('list', ({ context }) => decisionStore.listForIssue(context.extension.issue.id));

export const handler = resolver.getDefinitions();
