import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Button, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const [text, setText] = useState('Loading...');
  const [llm, setLlm] = useState('');
  const runLlm = () => {
    setLlm('Running...');
    invoke('llm')
      .then((r) => setLlm(JSON.stringify(r)))
      .catch((e) => setLlm(`Error: ${e.message}`));
  };
  useEffect(() => {
    invoke('read')
      .then((r) => setText(r ? `Read from Jira record ${r.issueKey} at ${r.savedAt}` : 'No record yet'))
      .catch((e) => setText(`Error: ${e.message}`));
  }, []);
  return (
    <>
      <Text>{text}</Text>
      <Button onClick={runLlm}>Run LLM check</Button>
      <Text>{llm}</Text>
    </>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
