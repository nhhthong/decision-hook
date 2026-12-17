import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Text } from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const [text, setText] = useState('Loading...');
  useEffect(() => {
    invoke('read')
      .then((r) => setText(r ? `Read from Jira record ${r.issueKey} at ${r.savedAt}` : 'No record yet'))
      .catch((e) => setText(`Error: ${e.message}`));
  }, []);
  return <Text>{text}</Text>;
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
