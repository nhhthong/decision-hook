import React, { useCallback, useEffect, useState } from 'react';
import ForgeReconciler, { Button, Heading, Lozenge, SectionMessage, Spinner, Stack, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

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
    {children.length > 0 ? children : <Text>{empty}</Text>}
  </Stack>
);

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
    if (!failed) return <Spinner label="Loading decisions" />;
    return (
      <SectionMessage appearance="error" title="Decision Hook could not load this project">
        <Stack space="space.100" alignInline="start">
          <Text>Something went wrong while reading the decisions.</Text>
          <Button onClick={load}>Retry</Button>
        </Stack>
      </SectionMessage>
    );
  }

  const { decisions, conflicts, history, incomplete } = data;
  return (
    <Stack space="space.300">
      {failed && (
        <SectionMessage appearance="error" title="Decision Hook could not refresh this page">
          <Stack space="space.100" alignInline="start">
            <Text>The list below may be out of date.</Text>
            <Button onClick={load}>Retry</Button>
          </Stack>
        </SectionMessage>
      )}
      {incomplete && (
        <SectionMessage appearance="warning" title="Not every decision was searched">
          <Text>Some decisions could not be checked, or the project has more than are shown.</Text>
        </SectionMessage>
      )}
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
