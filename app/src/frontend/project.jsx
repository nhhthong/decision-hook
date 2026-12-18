import React, { useCallback, useEffect, useState } from 'react';
import ForgeReconciler, { Button, Heading, Inline, Lozenge, SectionMessage, Stack, Text, Toggle } from '@forge/react';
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

// R6.1: demo data for the demo script, made and removed through the person's own Jira rights.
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
        <Button isDisabled={busy !== null} onClick={run('seedDemo', 'Seed', (r) => `Created ${r.issues.length} demo issues: ${r.issues.join(', ')}.`, 'You need permission to create issues and comment in this project, and to delete issues when demo data already exists.')}>
          {busy === 'seedDemo' ? 'Seeding...' : 'Seed demo data'}
        </Button>
        <Button isDisabled={busy !== null} appearance="danger" onClick={run('deleteDemo', 'Delete', (r) => `Deleted ${r.deleted} demo issues.`, 'You need the Delete Issues permission in this project.')}>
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

// R7.1: one switch for the whole site, off until someone turns it on.
const RerankSwitch = () => {
  const [on, setOn] = useState(null);
  const [failed, setFailed] = useState(false);
  const [denied, setDenied] = useState(false);
  useEffect(() => {
    invoke('getRerank').then(setOn, () => setFailed(true));
  }, []);
  const change = () => {
    setFailed(false);
    setDenied(false);
    // Anything but a boolean (null, or undefined once it crosses the bridge): the person is not a project administrator.
    invoke('setRerank', { on: !on }).then((next) => (typeof next === 'boolean' ? setOn(next) : setDenied(true)), () => setFailed(true));
  };
  return (
    <Stack space="space.100" alignInline="start">
      <Inline space="space.100" alignBlock="center">
        <Toggle id="rerank" isChecked={on === true} isDisabled={on === null} onChange={change} />
        <Text>Re-score conflicts with an LLM</Text>
      </Inline>
      <Text>When on, the three best matches of a new or edited issue are sent to a Forge LLM, which may drop one it judges not conflicting. If it fails, the rule matches are kept.</Text>
      {denied && (
        <SectionMessage appearance="warning">
          <Text>Only a project administrator can change this switch.</Text>
        </SectionMessage>
      )}
      {failed && (
        <SectionMessage appearance="error">
          <Text>The switch could not be read or saved. Try again.</Text>
        </SectionMessage>
      )}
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

  const { decisions, conflicts, history, incomplete } = data;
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
      <RerankSwitch />
      <DemoButtons onDone={load} />
      <Section title="Decisions" empty="No decisions yet. Record one on an issue, or start a comment with &quot;Decision:&quot;.">
        {decisions.map((d, i) => (
          <Decision key={`${i}-${d.issue}`} decision={d} />
        ))}
      </Section>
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
      <Section title="Supersede history" empty="No decision has been superseded.">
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
