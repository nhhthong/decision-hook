import React, { useCallback, useEffect, useState } from 'react';
import ForgeReconciler, {
  Box,
  Button,
  ButtonGroup,
  ErrorMessage,
  Heading,
  Inline,
  Label,
  Link,
  Lozenge,
  SectionMessage,
  Stack,
  Tag,
  Text,
  TextArea,
  Textfield,
  User,
  useProductContext,
  xcss,
} from '@forge/react';
import { events, invoke } from '@forge/bridge';
import { EmptyState, ErrorState, Loading } from './states.jsx';

const panelCardStyle = xcss({
  backgroundColor: 'elevation.surface.raised',
  borderColor: 'color.border',
  borderStyle: 'solid',
  borderWidth: 'border.width',
  borderRadius: 'border.radius.200',
  padding: 'space.150',
});

const panelHistoryCardStyle = xcss({
  backgroundColor: 'elevation.surface.sunken',
  borderColor: 'color.border',
  borderStyle: 'solid',
  borderWidth: 'border.width',
  borderRadius: 'border.radius.200',
  padding: 'space.150',
});

// The triggers that capture a decision or find a conflict run a few seconds after the comment or the edit,
// so the panel asks again a little later instead of waiting for a page reload.
const RELOAD_AFTER_CHANGE_MS = [3000, 8000];
const RELOAD_WHEN_EMPTY_MS = 6000;

const IssueLink = ({ issueKey, siteUrl }) => (
  <Link href={siteUrl ? `${siteUrl}/browse/${issueKey}` : `/browse/${issueKey}`} openNewTab>
    {issueKey}
  </Link>
);

const Decision = ({ decision, siteUrl, supersededByText, onSupersede, onRetire, onReplace, insideBanner = false }) => {
  const [superseding, setSuperseding] = useState(false);
  const content = (
    <Stack space="space.075">
      <Inline spread="space-between" alignBlock="start" space="space.100">
        <Heading size="small">{decision.text}</Heading>
        <Lozenge appearance={decision.status === 'active' ? 'success' : 'default'}>{decision.status}</Lozenge>
      </Inline>
      {decision.status === 'superseded' && decision.supersededBy && (
        <Text size="small" color="color.text.subtle" weight="medium">
          Superseded by: {supersededByText || decision.supersededBy}
        </Text>
      )}
      {decision.reason && <Text color="color.text.subtle">{decision.reason}</Text>}
      <Text size="small" color="color.text.subtlest">
        Decided by <User accountId={decision.authorId} /> on {decision.createdAt.slice(0, 10)} in{' '}
        <IssueLink issueKey={decision.issueKey} siteUrl={siteUrl} />
      </Text>
      {(decision.labels.length > 0 || decision.components.length > 0) && (
        <Inline space="space.050" shouldWrap>
          {decision.labels.map((l) => (
            <Tag key={`l-${l}`} text={l} color="blueLight" />
          ))}
          {decision.components.map((c) => (
            <Tag key={`c-${c}`} text={c} color="tealLight" />
          ))}
        </Inline>
      )}
      {decision.unverified && (
        <Text size="small" color="color.text.subtle">
          Not checked by the AI: matched by keywords only.
        </Text>
      )}
      {decision.stillValid && (
        <Text size="small" weight="medium" color="color.text.warning">
          Still valid? Many tickets say this is not a conflict.
        </Text>
      )}
      {decision.replaces && onReplace && (
        <Stack space="space.050" alignInline="start">
          <Text size="small" weight="medium">
            Replaces &quot;{decision.replaces.text}&quot;?
          </Text>
          <Button onClick={() => onReplace(decision.replaces.commentId, decision.commentId)}>Supersede it</Button>
        </Stack>
      )}
      {decision.status === 'active' && !superseding && (onSupersede || onRetire) && (
        <ButtonGroup>
          {onSupersede && <Button onClick={() => setSuperseding(true)}>Supersede</Button>}
          {onRetire && (
            <Button appearance="subtle" onClick={() => onRetire(decision.commentId)}>
              Retire
            </Button>
          )}
        </ButtonGroup>
      )}
      {superseding && (
        <DecisionForm
          submitLabel="Supersede"
          oldText={decision.text}
          onCancel={() => setSuperseding(false)}
          onSubmit={(payload) =>
            invoke('supersede', { oldDecisionId: decision.commentId, ...payload }).then((res) => {
              if (!res) return false;
              onSupersede(res);
              setSuperseding(false);
              return true;
            })
          }
        />
      )}
    </Stack>
  );
  if (insideBanner) return content;
  return (
    <Box xcss={decision.status === 'active' ? panelCardStyle : panelHistoryCardStyle}>
      {content}
    </Box>
  );
};

const DecisionForm = ({ submitLabel, oldText, onSubmit, onCancel }) => {
  const [text, setText] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const submit = () => {
    const trimmed = text.trim();
    const trimmedReason = reason.trim();
    if (oldText && trimmed === oldText) {
      setError('New decision must differ from the one it replaces.');
      return;
    }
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
    onSubmit({ text, reason }).then(
      (ok) => {
        setSaving(false);
        if (!ok) {
          setError('Could not save decision. Check that you can comment and the issue has no security level.');
        }
      },
      () => {
        setSaving(false);
        setError('Could not save decision. Please try again.');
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
          {submitLabel}
        </Button>
        <Button isDisabled={saving} onClick={onCancel}>
          Cancel
        </Button>
      </ButtonGroup>
    </Stack>
  );
};

// D-49: a comment that sounds like a decision, waiting for a person to approve or reject it.
const Suggestion = ({ suggestion, onApprove, onReject }) => (
  <Stack space="space.050" alignInline="start">
    <Text>{suggestion.text}</Text>
    {suggestion.reason && <Text>{suggestion.reason}</Text>}
    <Text>Suggested for {suggestion.issueKey}</Text>
    {suggestion.replaces && <Text>Replaces "{suggestion.replaces.text}"?</Text>}
    <ButtonGroup>
      <Button appearance="primary" onClick={() => onApprove(suggestion.commentId)}>
        Approve
      </Button>
      {suggestion.replaces && (
        <Button onClick={() => onApprove(suggestion.commentId, suggestion.replaces.commentId)}>Approve and replace</Button>
      )}
      <Button onClick={() => onReject(suggestion.commentId)}>Reject</Button>
    </ButtonGroup>
  </Stack>
);

const App = () => {
  const context = useProductContext();
  const siteUrl = context?.siteUrl || '';
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [actionError, setActionError] = useState(false);
  const [retireError, setRetireError] = useState(false);
  const [suggestionError, setSuggestionError] = useState(false);
  const load = useCallback(() => {
    setFailed(false);
    invoke('list').then(setData, () => setFailed(true));
  }, []);
  useEffect(load, [load]);
  // A refresh keeps what is on screen when it fails.
  const refresh = useCallback(() => invoke('list').then(setData, () => {}), []);
  useEffect(() => {
    const timers = [];
    const subscription = events.on('JIRA_ISSUE_CHANGED', () => {
      timers.push(...RELOAD_AFTER_CHANGE_MS.map((ms) => setTimeout(refresh, ms)));
    });
    return () => {
      timers.forEach(clearTimeout);
      subscription.then((s) => s.unsubscribe(), () => {});
    };
  }, [refresh]);
  // A new issue gets its conflicts a moment after it is created, so a panel opened at once can look empty.
  const empty = Boolean(data) && data.decisions.length === 0 && data.conflicts.length === 0 && data.suggestions.length === 0;
  useEffect(() => {
    if (!empty) return undefined;
    const timer = setTimeout(refresh, RELOAD_WHEN_EMPTY_MS);
    return () => clearTimeout(timer);
  }, [empty, refresh]);
  if (!data) {
    if (!failed) return <Loading label="Loading decisions" />;
    return (
      <ErrorState title="Decision Hook could not load the decisions" onRetry={load}>
        Something went wrong while reading the decisions.
      </ErrorState>
    );
  }
  const { decisions, conflicts, suggestions } = data;
  // Removed here, not reloaded: two clicks must not bring each other's conflict back.
  const dismiss = (decisionId) => {
    setActionError(false);
    return invoke('dismiss', { decisionId }).then(
      () => setData((shown) => ({ ...shown, conflicts: shown.conflicts.filter((d) => d.commentId !== decisionId) })),
      () => setActionError(true),
    );
  };
  // A retired decision stays in the list as history and leaves the conflicts.
  const retire = (decisionId) => {
    setRetireError(false);
    return invoke('retire', { decisionId }).then(
      (retired) =>
        retired
          ? setData((shown) => ({
              ...shown,
              decisions: shown.decisions.map((d) => (d.commentId === decisionId ? retired : d)),
              conflicts: shown.conflicts.filter((d) => d.commentId !== decisionId),
            }))
          : setRetireError(true),
      () => setRetireError(true),
    );
  };
  // Approve adds the decision to the list at once: the list of the issue may lag a moment behind the write. Both need the right to comment.
  const decide = (name) => (suggestionId, replacesId) => {
    setSuggestionError(false);
    return invoke(name, { suggestionId }).then(
      async (result) => {
        if (!result) return setSuggestionError(true);
        // "Approve and replace": the old decision is marked superseded by the new one; when that fails only the approval stands.
        const replaced = replacesId ? await invoke('replaceDecision', { oldDecisionId: replacesId, newDecisionId: result.commentId }).catch(() => null) : null;
        if (replacesId && !replaced) setSuggestionError(true);
        return setData((shown) => ({
          ...shown,
          decisions:
            name === 'approveSuggestion'
              ? [result, ...shown.decisions.filter((d) => d.commentId !== result.commentId).map((d) => (replaced && d.commentId === replaced.commentId ? replaced : d))]
              : shown.decisions,
          suggestions: shown.suggestions.filter((s) => s.commentId !== suggestionId),
          conflicts: replaced ? shown.conflicts.filter((d) => d.commentId !== replaced.commentId) : shown.conflicts,
        }));
      },
      () => setSuggestionError(true),
    );
  };
  // "Replaces X?" on a decision: yes marks X superseded by it.
  const replace = (oldDecisionId, newDecisionId) => {
    setSuggestionError(false);
    return invoke('replaceDecision', { oldDecisionId, newDecisionId }).then(
      (replaced) =>
        replaced
          ? setData((shown) => ({
              ...shown,
              decisions: shown.decisions.map((d) => (d.commentId === oldDecisionId ? replaced : d.commentId === newDecisionId ? { ...d, replaces: undefined } : d)),
              conflicts: shown.conflicts.filter((d) => d.commentId !== oldDecisionId),
            }))
          : setSuggestionError(true),
      () => setSuggestionError(true),
    );
  };
  const onSuperseded = ({ replaced, created }) =>
    setData((shown) => ({
      ...shown,
      decisions: [
        created,
        ...shown.decisions
          .filter((d) => d.commentId !== created.commentId)
          .map((d) => (d.commentId === replaced.commentId ? replaced : d)),
      ],
      conflicts: shown.conflicts.filter((d) => d.commentId !== replaced.commentId),
    }));
  return (
    <Stack space="space.200">
      {actionError && (
        <ErrorState title="Could not dismiss the conflict">Nothing was changed. Try Not a conflict again.</ErrorState>
      )}
      {suggestionError && (
        <ErrorState title="Could not decide on the suggestion">
          Nothing was changed. You may need permission to comment on the issue, or the comment may have changed.
        </ErrorState>
      )}
      {suggestions.length > 0 && (
        <SectionMessage appearance="discovery" title="Suggested decisions">
          <Stack space="space.200">
            {suggestions.map((s) => (
              <Suggestion key={s.commentId} suggestion={s} onApprove={decide('approveSuggestion')} onReject={decide('rejectSuggestion')} />
            ))}
          </Stack>
        </SectionMessage>
      )}
      {retireError && (
        <ErrorState title="Could not retire the decision">
          Nothing was changed. You may need permission to comment on the issue of the decision.
        </ErrorState>
      )}
      {decisions.length === 0 && conflicts.length === 0 && suggestions.length === 0 && (
        <EmptyState>No decisions yet. Start a comment with "Decision:", or say what was decided in a comment.</EmptyState>
      )}
      {conflicts.length > 0 && (
        <SectionMessage appearance="warning" title="Possible conflict">
          <Stack space="space.200">
            {conflicts.map((d) => (
              <Stack key={d.commentId} space="space.100" alignInline="start">
                <Decision decision={d} siteUrl={siteUrl} insideBanner onRetire={d.stillValid ? retire : undefined} />
                <Button onClick={() => dismiss(d.commentId)}>Not a conflict</Button>
              </Stack>
            ))}
          </Stack>
        </SectionMessage>
      )}
      {decisions.map((d) => (
        <Decision
          key={d.commentId}
          decision={d}
          siteUrl={siteUrl}
          supersededByText={decisions.find((x) => x.commentId === d.supersededBy)?.text}
          onSupersede={onSuperseded}
          onRetire={retire}
          onReplace={replace}
        />
      ))}
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
