import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Button,
  ButtonGroup,
  ErrorMessage,
  Heading,
  Label,
  Lozenge,
  SectionMessage,
  Stack,
  Text,
  TextArea,
  Textfield,
  User,
} from '@forge/react';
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

const RecordForm = ({ onSaved }) => {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  if (!open) {
    return (
      <Stack alignInline="start">
        <Button onClick={() => setOpen(true)}>Record decision</Button>
      </Stack>
    );
  }

  const cancel = () => {
    setOpen(false);
    setText('');
    setReason('');
    setError(null);
  };

  const submit = () => {
    const trimmed = text.trim();
    const trimmedReason = reason.trim();
    if (trimmed.length > 500) {
      setError('Decision must be 500 characters or fewer.');
      return;
    }
    if (trimmedReason.length > 2000) {
      setError('Reason must be 2000 characters or fewer.');
      return;
    }
    setSaving(true);
    setError(null);
    invoke('record', { text, reason }).then(
      (saved) => {
        setSaving(false);
        if (!saved) {
          setError('Could not record decision. Check that you can comment and the issue has no security level.');
          return;
        }
        onSaved(saved);
        cancel();
      },
      () => {
        setSaving(false);
        setError('Could not record decision. Please try again.');
      },
    );
  };

  return (
    <Stack space="space.100">
      <Label labelFor="decision-text">Decision</Label>
      <Textfield
        id="decision-text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="What was decided?"
      />
      <Label labelFor="decision-reason">Reason (optional)</Label>
      <TextArea
        id="decision-reason"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Why?"
      />
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <ButtonGroup>
        <Button appearance="primary" isDisabled={saving || !text.trim()} onClick={submit}>
          Save
        </Button>
        <Button isDisabled={saving} onClick={cancel}>
          Cancel
        </Button>
      </ButtonGroup>
    </Stack>
  );
};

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
  const onSaved = (saved) =>
    setData((shown) => ({
      ...shown,
      decisions: [saved, ...shown.decisions.filter((d) => d.commentId !== saved.commentId)],
    }));
  return (
    <Stack space="space.200">
      <RecordForm onSaved={onSaved} />
      {decisions.length === 0 && conflicts.length === 0 && (
        <Text>No decisions yet. Use Record decision or start a comment with "Decision:".</Text>
      )}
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
