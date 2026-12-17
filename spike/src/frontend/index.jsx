import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Button, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const [text, setText] = useState('Loading...');
  const [graph, setGraph] = useState('');
  const runGraph = () => {
    setGraph('Running...');
    invoke('graph')
      .then((r) => setGraph(JSON.stringify(r)))
      .catch((e) => setGraph(`Error: ${e.message}`));
  };
  useEffect(() => {
    invoke('save')
      .then((r) => setText(r ? `Saved from ${r.issueKey} at ${r.savedAt}` : 'No record yet'))
      .catch((e) => setText(`Error: ${e.message}`));
  }, []);
  return (
    <>
      <Text>{text}</Text>
      <Button onClick={runGraph}>Run graph query</Button>
      <Text>{graph}</Text>
    </>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
