// Spike for #7. Logs field names and timings only, never account ids or issue content.
import api, { route } from '@forge/api';

const report = (trigger, event) =>
  console.log(JSON.stringify({
    trigger,
    delayMs: Date.now() - Date.parse(event.issue.fields.updated),
    changed: event.changelog?.items?.map((item) => item.field),
    selfGenerated: event.selfGenerated,
    payloadKeys: Object.keys(event),
  }));

// Adding a label that is already there changes nothing, so this cannot loop for ever.
export const onUpdate = async (event) => {
  report('ignoreSelf', event);
  const response = await api.asApp().requestJira(route`/rest/api/3/issue/${event.issue.key}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ update: { labels: [{ add: 'dh-spike' }] } }),
  });
  console.log(JSON.stringify({ update: response.status }));
};

export const observe = async (event) => report('observer', event);
