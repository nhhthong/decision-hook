import React, { useCallback, useEffect, useMemo, useState } from 'react';
import ForgeReconciler, {
  Badge,
  Box,
  Button,
  Heading,
  Inline,
  Lozenge,
  SectionMessage,
  Stack,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Tag,
  Text,
  Textfield,
  xcss,
} from '@forge/react';
import { invoke } from '@forge/bridge';
import { EmptyState, ErrorState, Loading } from './states.jsx';

const metricCardStyle = xcss({
  backgroundColor: 'elevation.surface.raised',
  borderColor: 'color.border',
  borderStyle: 'solid',
  borderWidth: 'border.width',
  borderRadius: 'border.radius.200',
  padding: 'space.200',
});

const decisionCardStyle = xcss({
  backgroundColor: 'elevation.surface.raised',
  borderColor: 'color.border',
  borderStyle: 'solid',
  borderWidth: 'border.width',
  borderRadius: 'border.radius.200',
  padding: 'space.200',
});

const suggestionCardStyle = xcss({
  backgroundColor: 'color.background.discovery',
  borderColor: 'color.border.discovery',
  borderStyle: 'solid',
  borderWidth: 'border.width',
  borderRadius: 'border.radius.200',
  padding: 'space.200',
});

const conflictCardStyle = xcss({
  backgroundColor: 'color.background.warning',
  borderColor: 'color.border.warning',
  borderStyle: 'solid',
  borderWidth: 'border.width',
  borderRadius: 'border.radius.200',
  padding: 'space.200',
});

const historyCardStyle = xcss({
  backgroundColor: 'elevation.surface.sunken',
  borderColor: 'color.border',
  borderStyle: 'solid',
  borderWidth: 'border.width',
  borderRadius: 'border.radius.200',
  padding: 'space.200',
});

const emptyCardStyle = xcss({
  backgroundColor: 'elevation.surface.sunken',
  borderColor: 'color.border',
  borderStyle: 'dashed',
  borderWidth: 'border.width',
  borderRadius: 'border.radius.200',
  padding: 'space.300',
});

const replaceCalloutStyle = xcss({
  backgroundColor: 'elevation.surface.raised',
  borderColor: 'color.border.discovery',
  borderStyle: 'solid',
  borderWidth: 'border.width',
  borderRadius: 'border.radius.100',
  paddingBlock: 'space.100',
  paddingInline: 'space.150',
});

const tabPanelWrapStyle = xcss({
  paddingTop: 'space.200',
  width: '100%',
});

const MetricCard = ({ label, count, badgeLabel, appearance }) => (
  <Box xcss={metricCardStyle}>
    <Stack space="space.075">
      <Inline spread="space-between" alignBlock="center" space="space.100">
        <Text size="small" color="color.text.subtle" weight="semibold">
          {label}
        </Text>
        <Lozenge appearance={appearance}>{badgeLabel}</Lozenge>
      </Inline>
      <Heading size="large">{String(count)}</Heading>
    </Stack>
  </Box>
);

const DecisionCard = ({ decision, isHistory = false }) => (
  <Box xcss={isHistory ? historyCardStyle : decisionCardStyle}>
    <Stack space="space.100">
      <Inline spread="space-between" alignBlock="start" space="space.150">
        <Heading size="small">{decision.decision}</Heading>
        <Lozenge appearance={decision.status === 'active' ? 'success' : 'default'}>
          {decision.status}
        </Lozenge>
      </Inline>
      {decision.reason && (
        <Text color="color.text.subtle">{decision.reason}</Text>
      )}
      {decision.supersededBy && (
        <Text size="small" color="color.text.subtle" weight="medium">
          Superseded by: {decision.supersededBy}
        </Text>
      )}
      <Inline space="space.100" alignBlock="center">
        <Tag text={decision.issue} color={isHistory ? 'standard' : 'blueLight'} />
        <Text size="small" color="color.text.subtlest">
          Decided on {decision.date}
        </Text>
      </Inline>
    </Stack>
  </Box>
);

const ConflictCard = ({ conflict }) => (
  <Box xcss={conflictCardStyle}>
    <Stack space="space.100">
      <Inline spread="space-between" alignBlock="center" space="space.150">
        <Inline space="space.100" alignBlock="center">
          <Tag text={conflict.issue} color="redLight" />
          <Lozenge appearance="moved">Possible conflict</Lozenge>
        </Inline>
        <Text size="small" color="color.text.subtlest">
          Decided on {conflict.date}
        </Text>
      </Inline>
      <Heading size="small">
        {conflict.issue} may go against: {conflict.decision}
      </Heading>
      {conflict.reason && (
        <Text color="color.text.subtle">{conflict.reason}</Text>
      )}
      <Inline space="space.100" alignBlock="center">
        <Text size="small" color="color.text.subtlest">
          Source decision:
        </Text>
        <Tag text={conflict.decisionIssue} color="blueLight" />
      </Inline>
    </Stack>
  </Box>
);

const SuggestionCard = ({ suggestion, busy, onApprove, onReject }) => (
  <Box xcss={suggestionCardStyle}>
    <Stack space="space.150">
      <Inline spread="space-between" alignBlock="start" space="space.150">
        <Heading size="small">{suggestion.text}</Heading>
        <Lozenge appearance="new">Pending review</Lozenge>
      </Inline>
      {suggestion.reason && (
        <Text color="color.text.subtle">{suggestion.reason}</Text>
      )}
      {suggestion.replaces && (
        <Box xcss={replaceCalloutStyle}>
          <Text size="small" weight="medium">
            Replaces &quot;{suggestion.replaces.text}&quot;?
          </Text>
        </Box>
      )}
      <Inline spread="space-between" alignBlock="center" space="space.150">
        <Inline space="space.100" alignBlock="center">
          <Tag text={suggestion.issue} color="purpleLight" />
          <Text size="small" color="color.text.subtlest">
            Suggested on {suggestion.date}
          </Text>
        </Inline>
        <Inline space="space.100">
          <Button
            appearance="primary"
            isDisabled={busy}
            onClick={() => onApprove(suggestion.id)}
          >
            Approve
          </Button>
          {suggestion.replaces && (
            <Button
              isDisabled={busy}
              onClick={() => onApprove(suggestion.id, suggestion.replaces.commentId)}
            >
              Approve and replace
            </Button>
          )}
          <Button
            appearance="subtle"
            isDisabled={busy}
            onClick={() => onReject(suggestion.id)}
          >
            Reject
          </Button>
        </Inline>
      </Inline>
    </Stack>
  </Box>
);

const EmptyCard = ({ text }) => (
  <Box xcss={emptyCardStyle}>
    <EmptyState>{text}</EmptyState>
  </Box>
);

// R6.1: demo data for the demo script, made and removed by the app itself.
const DemoToolbar = ({ onDone, onRefresh }) => {
  const [busy, setBusy] = useState(null);
  const [message, setMessage] = useState(null);
  const run = (name, label, done, denied) => async () => {
    setBusy(name);
    setMessage(null);
    try {
      const result = await invoke(name);
      setMessage(
        result
          ? { appearance: 'success', text: done(result) }
          : { appearance: 'warning', text: denied },
      );
    } catch (error) {
      setMessage({ appearance: 'error', text: `${label} failed. Run it again to finish.` });
    }
    setBusy(null);
    onDone();
  };
  return (
    <Stack space="space.150">
      <Inline spread="space-between" alignBlock="center" space="space.200">
        <Stack space="space.050">
          <Inline space="space.100" alignBlock="center">
            <Heading size="medium">Project decisions</Heading>
            <Lozenge appearance="inprogress">Forge LLM</Lozenge>
          </Inline>
          <Text size="small" color="color.text.subtle">
            Decisions captured from Jira comments, pending AI suggestions, and live conflict alerts.
          </Text>
        </Stack>
        <Inline space="space.100">
          <Button appearance="subtle" isDisabled={busy !== null} onClick={onRefresh}>
            Refresh
          </Button>
          <Button
            isDisabled={busy !== null}
            onClick={run(
              'seedDemo',
              'Seed',
              (r) => `Created ${r.issues.length} demo issues: ${r.issues.join(', ')}.`,
              'The app is not allowed to create issues and comments in this project.',
            )}
          >
            {busy === 'seedDemo' ? 'Seeding...' : 'Seed demo data'}
          </Button>
          <Button
            isDisabled={busy !== null}
            appearance="danger"
            onClick={run(
              'deleteDemo',
              'Delete',
              (r) => `Deleted ${r.deleted} demo issues.`,
              'The app is not allowed to delete issues in this project.',
            )}
          >
            {busy === 'deleteDemo' ? 'Deleting...' : 'Delete demo data'}
          </Button>
        </Inline>
      </Inline>
      {message && (
        <SectionMessage appearance={message.appearance}>
          <Text>{message.text}</Text>
        </SectionMessage>
      )}
    </Stack>
  );
};

const matchesQuery = (query, ...fields) => {
  if (!query) return true;
  const needle = query.toLowerCase();
  return fields.some((f) => typeof f === 'string' && f.toLowerCase().includes(needle));
};

const App = () => {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestionBusy, setSuggestionBusy] = useState(false);
  const [suggestionError, setSuggestionError] = useState(false);

  // A failed reload keeps what is already shown.
  const load = useCallback(() => {
    setFailed(false);
    invoke('overview').then(setData, () => setFailed(true));
  }, []);
  useEffect(load, [load]);

  const decideSuggestion = useCallback(
    (name) => (id, replacesId) => {
      setSuggestionError(false);
      setSuggestionBusy(true);
      invoke(name, { suggestionId: id }).then(
        async (result) => {
          if (!result) {
            setSuggestionBusy(false);
            return setSuggestionError(true);
          }
          // "Approve and replace" (R1.3): the old decision is marked superseded by the new one.
          if (
            replacesId &&
            !(await invoke('replaceDecision', {
              oldDecisionId: replacesId,
              newDecisionId: result.commentId,
            }).catch(() => null))
          ) {
            setSuggestionError(true);
          }
          setSuggestionBusy(false);
          return load();
        },
        () => {
          setSuggestionBusy(false);
          setSuggestionError(true);
        },
      );
    },
    [load],
  );

  const trimmedQuery = query.trim();
  const filtered = useMemo(() => {
    if (!data) return null;
    return {
      decisions: data.decisions.filter((d) => matchesQuery(trimmedQuery, d.decision, d.reason, d.issue)),
      suggestions: data.suggestions.filter((s) =>
        matchesQuery(trimmedQuery, s.text, s.reason, s.issue, s.replaces?.text),
      ),
      conflicts: data.conflicts.filter((c) =>
        matchesQuery(trimmedQuery, c.decision, c.reason, c.issue, c.decisionIssue),
      ),
      history: data.history.filter((d) =>
        matchesQuery(trimmedQuery, d.decision, d.reason, d.issue, d.supersededBy),
      ),
    };
  }, [data, trimmedQuery]);

  if (!data || !filtered) {
    if (!failed) return <Loading label="Loading decisions" />;
    return (
      <ErrorState title="Decision Hook could not load this project" onRetry={load}>
        Something went wrong while reading the decisions.
      </ErrorState>
    );
  }

  const { decisions, conflicts, history, suggestions, incomplete } = data;

  return (
    <Stack space="space.250">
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

      <DemoToolbar onDone={load} onRefresh={load} />

      <Inline space="space.200" grow="fill">
        <MetricCard label="Active decisions" count={decisions.length} badgeLabel="Active" appearance="success" />
        <MetricCard label="Suggested decisions" count={suggestions.length} badgeLabel="Review" appearance="new" />
        <MetricCard label="Open conflicts" count={conflicts.length} badgeLabel="Alert" appearance="moved" />
        <MetricCard label="Supersede history" count={history.length} badgeLabel="Archive" appearance="default" />
      </Inline>

      <Textfield
        name="search"
        placeholder="Filter by decision, reason, or issue key (e.g. PostgreSQL, SCRUM-85)..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {suggestionError && (
        <SectionMessage appearance="error">
          <Text>
            Nothing was changed. You may need permission to comment on that issue, or the comment may have changed.
          </Text>
        </SectionMessage>
      )}

      <Tabs id="decision-hook-tabs">
        <TabList>
          <Tab>
            <Inline space="space.100" alignBlock="center">
              <Text>Decisions</Text>
              <Badge appearance="added">{filtered.decisions.length}</Badge>
            </Inline>
          </Tab>
          <Tab>
            <Inline space="space.100" alignBlock="center">
              <Text>Suggested decisions</Text>
              <Badge appearance="primary">{filtered.suggestions.length}</Badge>
            </Inline>
          </Tab>
          <Tab>
            <Inline space="space.100" alignBlock="center">
              <Text>Open conflicts</Text>
              <Badge appearance="important">{filtered.conflicts.length}</Badge>
            </Inline>
          </Tab>
          <Tab>
            <Inline space="space.100" alignBlock="center">
              <Text>Supersede history</Text>
              <Badge>{filtered.history.length}</Badge>
            </Inline>
          </Tab>
        </TabList>

        <TabPanel>
          <Box xcss={tabPanelWrapStyle}>
            <Stack space="space.150">
              {filtered.decisions.length > 0 ? (
                filtered.decisions.map((d, i) => <DecisionCard key={`${i}-${d.issue}`} decision={d} />)
              ) : (
                <EmptyCard
                  text={
                    trimmedQuery
                      ? 'No active decisions match your filter.'
                      : 'No decisions yet. Start a comment with "Decision:", or say what was decided in a comment.'
                  }
                />
              )}
            </Stack>
          </Box>
        </TabPanel>

        <TabPanel>
          <Box xcss={tabPanelWrapStyle}>
            <Stack space="space.150">
              {filtered.suggestions.length > 0 ? (
                filtered.suggestions.map((s) => (
                  <SuggestionCard
                    key={s.id}
                    suggestion={s}
                    busy={suggestionBusy}
                    onApprove={decideSuggestion('approveSuggestion')}
                    onReject={decideSuggestion('rejectSuggestion')}
                  />
                ))
              ) : (
                <EmptyCard
                  text={
                    trimmedQuery
                      ? 'No suggested decisions match your filter.'
                      : 'No comment is waiting to become a decision.'
                  }
                />
              )}
            </Stack>
          </Box>
        </TabPanel>

        <TabPanel>
          <Box xcss={tabPanelWrapStyle}>
            <Stack space="space.150">
              {filtered.conflicts.length > 0 ? (
                filtered.conflicts.map((c, i) => <ConflictCard key={`${i}-${c.issue}`} conflict={c} />)
              ) : (
                <EmptyCard
                  text={trimmedQuery ? 'No open conflicts match your filter.' : 'No open conflicts.'}
                />
              )}
            </Stack>
          </Box>
        </TabPanel>

        <TabPanel>
          <Box xcss={tabPanelWrapStyle}>
            <Stack space="space.150">
              {filtered.history.length > 0 ? (
                filtered.history.map((d, i) => (
                  <DecisionCard key={`${i}-${d.issue}`} decision={d} isHistory />
                ))
              ) : (
                <EmptyCard
                  text={
                    trimmedQuery
                      ? 'No history entries match your filter.'
                      : 'No decision has been superseded or retired.'
                  }
                />
              )}
            </Stack>
          </Box>
        </TabPanel>
      </Tabs>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
