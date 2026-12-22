import React, { useCallback, useEffect, useState } from 'react';
import ForgeReconciler, { Button, Heading, Inline, Lozenge, SectionMessage, Stack, Text } from '@forge/react';
import { invoke } from '@forge/bridge';
import { EmptyState, ErrorState, Loading } from './states.jsx';

const Decision = ({ decision }) => (
  <Stack space="space.050">
    <Heading size="small">{decision.decision}</Heading>
    <Lozenge appearance={decision.status === 'active' ? 'success' : 'neutral'}>{decision.status}</Lozenge>
    {decision.supersededBy && <Text>Superseded by: {decision.supersededBy}</Text>}
    {decision.reason && <Text>{decision.reason}</Text>}
    <Text>
      Decided on {decision.date} in {decision.issue}
    </Text>
  </Stack>
);

const Section = ({ title, empty, children }) => (
  <Stack space="space.100">
    <Heading size="medium">{title}</Heading>
    {children.length > 0 ? children : <EmptyState>{empty}</EmptyState>}
  </Stack>
);

// R6.1: demo data for the demo script, made and removed by the app itself.
const DemoButtons = ({ onDone }) => {
  const [busy, setBusy] = useState(null);
  const [message, setMessage] = useState(null);
  const run = (name, label, done, denied) => async () => {
    setBusy(name);
    setMessage(null);
    try {
      const result = await invoke(name);
      setMessage(result ? { appearance: 'success', text: done(result) } : { appearance: 'warning', text: denied });
    } catch (error) {
      setMessage({ appearance: 'error', text: `${label} failed. Run it again to finish.` });
    }
    setBusy(null);
    onDone();
  };
  return (
    <Stack space="space.100" alignInline="start">
      <Inline space="space.100">
        <Button isDisabled={busy !== null} onClick={run('seedDemo', 'Seed', (r) => `Created ${r.issues.length} demo issues: ${r.issues.join(', ')}.`, 'The app is not allowed to create issues and comments in this project.')}>
          {busy === 'seedDemo' ? 'Seeding...' : 'Seed demo data'}
        </Button>
        <Button isDisabled={busy !== null} appearance="danger" onClick={run('deleteDemo', 'Delete', (r) => `Deleted ${r.deleted} demo issues.`, 'The app is not allowed to delete issues in this project.')}>
          {busy === 'deleteDemo' ? 'Deleting...' : 'Delete demo data'}
        </Button>
      </Inline>
      {message && (
        <SectionMessage appearance={message.appearance}>
          <Text>{message.text}</Text>
        </SectionMessage>
      )}
    </Stack>
  );
};

// D-49: the person needs the right to comment on the issue of the suggestion; the answer is empty when they do not have it.
const Suggestions = ({ suggestions, onChanged }) => {
  const [failed, setFailed] = useState(false);
  const decide = (name, id, replacesId) => {
    setFailed(false);
    invoke(name, { suggestionId: id }).then(
      async (result) => {
        if (!result) return setFailed(true);
        // "Approve and replace" (R1.3): the old decision is marked superseded by the new one.
        if (replacesId && !(await invoke('replaceDecision', { oldDecisionId: replacesId, newDecisionId: result.commentId }).catch(() => null))) setFailed(true);
        return onChanged();
      },
      () => setFailed(true),
    );
  };
  return (
    <Stack space="space.100">
      {failed && (
        <SectionMessage appearance="error">
          <Text>Nothing was changed. You may need permission to comment on that issue, or the comment may have changed.</Text>
        </SectionMessage>
      )}
      <Section title="Suggested decisions" empty="No comment is waiting to become a decision.">
        {suggestions.map((s) => (
          <Stack key={s.id} space="space.050" alignInline="start">
            <Text>{s.text}</Text>
            {s.reason && <Text>{s.reason}</Text>}
            <Text>
              Suggested on {s.date} for {s.issue}
            </Text>
            {s.replaces && <Text>Replaces "{s.replaces.text}"?</Text>}
            <Inline space="space.100">
              <Button appearance="primary" onClick={() => decide('approveSuggestion', s.id)}>
                Approve
              </Button>
              {s.replaces && <Button onClick={() => decide('approveSuggestion', s.id, s.replaces.commentId)}>Approve and replace</Button>}
              <Button onClick={() => decide('rejectSuggestion', s.id)}>Reject</Button>
            </Inline>
          </Stack>
        ))}
      </Section>
    </Stack>
  );
};

const App = () => {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  // A failed reload keeps what is already shown.
  const load = useCallback(() => {
    setFailed(false);
    invoke('overview').then(setData, () => setFailed(true));
  }, []);
  useEffect(load, [load]);

  if (!data) {
    if (!failed) return <Loading label="Loading decisions" />;
    return (
      <ErrorState title="Decision Hook could not load this project" onRetry={load}>
        Something went wrong while reading the decisions.
      </ErrorState>
    );
  }

  const { decisions, conflicts, history, suggestions, incomplete } = data;
  return (
    <Stack space="space.300">
      {failed && (
        <ErrorState title="Decision Hook could not refresh this page" onRetry={load}>
          The list below may be out of date.
        </ErrorState>
      )}
      {incomplete && (
        <SectionMessage appearance="warning" title="Not every decision was searched">
          <Text>Some decisions could not be checked, or the project has more than are shown.</Text>
        </SectionMessage>
      )}
      <DemoButtons onDone={load} />
      <Section title="Decisions" empty="No decisions yet. Record one on an issue, or start a comment with &quot;Decision:&quot;.">
        {decisions.map((d, i) => (
          <Decision key={`${i}-${d.issue}`} decision={d} />
        ))}
      </Section>
      <Suggestions suggestions={suggestions} onChanged={load} />
      <Section title="Open conflicts" empty="No open conflicts.">
        {conflicts.map((c, i) => (
          <Stack key={`${i}-${c.issue}`} space="space.050">
            <Text>
              {c.issue} may go against: {c.decision}
            </Text>
            {c.reason && <Text>{c.reason}</Text>}
            <Text>
              Decided on {c.date} in {c.decisionIssue}
            </Text>
          </Stack>
        ))}
      </Section>
      <Section title="Supersede history" empty="No decision has been superseded or retired.">
        {history.map((d, i) => (
          <Decision key={`${i}-${d.issue}`} decision={d} />
        ))}
      </Section>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
