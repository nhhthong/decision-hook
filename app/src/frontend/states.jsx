import React from 'react';
import { Button, SectionMessage, Spinner, Stack, Text } from '@forge/react';

// R3.2: the loading, empty and error states shared by the issue panel and the project page.
export const Loading = ({ label }) => <Spinner label={label} />;

export const EmptyState = ({ children }) => <Text>{children}</Text>;

// With onRetry it offers a Retry button; without it, it is an inline error.
export const ErrorState = ({ title, children, onRetry }) => (
  <SectionMessage appearance="error" title={title}>
    <Stack space="space.100" alignInline="start">
      <Text>{children}</Text>
      {onRetry && <Button onClick={onRetry}>Retry</Button>}
    </Stack>
  </SectionMessage>
);
