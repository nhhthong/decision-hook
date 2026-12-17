import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Heading, Lozenge, SectionMessage, Stack, Text, User } from '@forge/react';
import { invoke } from '@forge/bridge';

const Decision = ({ decision }) => (
  <Stack space="space.050">
    <Heading size="small">{decision.text}</Heading>
    <Lozenge appearance={decision.status === 'active' ? 'success' : 'neutral'}>{decision.status}</Lozenge>
    {decision.reason && <Text>{decision.reason}</Text>}
    <Text>
      Decided by <User accountId={decision.authorId} /> on {decision.createdAt.slice(0, 10)} in {decision.issueKey}
    </Text>
    {decision.labels.length > 0 && <Text>Labels: {decision.labels.join(', ')}</Text>}
    {decision.components.length > 0 && <Text>Components: {decision.components.join(', ')}</Text>}
  </Stack>
);

const App = () => {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    invoke('list').then(setData, () => setFailed(true));
  }, []);
  if (failed) return <Text>Could not load decisions. Reload the page to try again.</Text>;
  if (!data) return <Text>Loading...</Text>;
  const { decisions, conflicts } = data;
  if (decisions.length === 0 && conflicts.length === 0) {
    return <Text>No decisions yet. Start a comment with "Decision:" to record one.</Text>;
  }
  return (
    <Stack space="space.200">
      {conflicts.length > 0 && (
        <SectionMessage appearance="warning" title="Possible conflict">
          <Stack space="space.200">
            {conflicts.map((d) => (
              <Decision key={d.commentId} decision={d} />
            ))}
          </Stack>
        </SectionMessage>
      )}
      {decisions.map((d) => (
        <Decision key={d.commentId} decision={d} />
      ))}
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
