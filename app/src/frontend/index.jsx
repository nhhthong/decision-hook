import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Button, Heading, Lozenge, SectionMessage, Stack, Text, User } from '@forge/react';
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
  if (failed) return <Text>Decision Hook could not do that. Reload the page to try again.</Text>;
  if (!data) return <Text>Loading...</Text>;
  const { decisions, conflicts } = data;
  // Removed here, not reloaded: two clicks must not bring each other's conflict back.
  const dismiss = (decisionId) =>
    invoke('dismiss', { decisionId }).then(
      () => setData((shown) => ({ ...shown, conflicts: shown.conflicts.filter((d) => d.commentId !== decisionId) })),
      () => setFailed(true),
    );
  if (decisions.length === 0 && conflicts.length === 0) {
    return <Text>No decisions yet. Start a comment with "Decision:" to record one.</Text>;
  }
  return (
    <Stack space="space.200">
      {conflicts.length > 0 && (
        <SectionMessage appearance="warning" title="Possible conflict">
          <Stack space="space.200">
            {conflicts.map((d) => (
              <Stack key={d.commentId} space="space.100" alignInline="start">
                <Decision decision={d} />
                <Button onClick={() => dismiss(d.commentId)}>Not a conflict</Button>
              </Stack>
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
